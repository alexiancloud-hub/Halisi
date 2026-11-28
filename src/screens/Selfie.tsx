import React, { useRef, useState } from 'react';
import { Linking, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImageManipulator from 'expo-image-manipulator';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api, ApiError } from '../api/client';
import { Button } from '../components/Button';
import { ErrorBanner, LoadingOverlay } from '../components/Common';
import { T } from '../components/Text';
import { useNav } from '../navigation/Router';
import { useApp } from '../state/AppContext';
import { colors, radius } from '../theme';

type Props = { mode: 'register'; draft: { full_name: string; birth_date: string; phone: string; address: string } } | { mode: 'login'; phone: string };

/** Réduit la photo (640 px, JPEG) : envoi rapide même avec une connexion lente. */
async function toBase64(uri: string, fallback?: string | null): Promise<string> {
  try {
    const out = await ImageManipulator.manipulateAsync(uri, [{ resize: { width: 640 } }], {
      compress: 0.6,
      format: ImageManipulator.SaveFormat.JPEG,
      base64: true,
    });
    if (out.base64) return out.base64;
  } catch {
    /* on retombe sur la photo brute */
  }
  if (fallback) return fallback;
  throw new ApiError('client', 'Impossible de préparer la photo. Reprenez un selfie.');
}

export function Selfie(props: Props) {
  const nav = useNav();
  const { setSession } = useApp();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [permission, requestPermission] = useCameraPermissions();
  const camRef = useRef<CameraView>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ message: string; canFixInfo: boolean } | null>(null);
  const size = Math.min(width * 0.74, 320);

  const capture = async () => {
    if (!camRef.current || !cameraReady || busy) return;
    setError(null);
    setBusy(true);
    try {
      const photo = await camRef.current.takePictureAsync({ quality: 0.6, base64: true });
      if (!photo?.uri) throw new ApiError('client', 'La photo n’a pas pu être prise. Réessayez.');
      const selfie_base64 = await toBase64(photo.uri, photo.base64);
      const res =
        props.mode === 'register'
          ? await api.register({ ...props.draft, selfie_base64 })
          : await api.loginFace({ phone: props.phone, selfie_base64 });
      await setSession(res.user, res.token);
      nav.reset({ name: 'verified' });
    } catch (e) {
      const err = e instanceof ApiError ? e : new ApiError('client', 'Une erreur est survenue. Réessayez.');
      const infoCodes = ['phone_exists', 'invalid_phone', 'invalid_name', 'invalid_birth_date', 'underage', 'invalid_address'];
      setError({ message: err.message, canFixInfo: props.mode === 'register' && !!err.code && infoCodes.includes(err.code) });
    } finally {
      setBusy(false);
    }
  };

  if (!permission) return <View style={styles.screen} />;

  if (!permission.granted) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top }]}>
        <DarkHeader onBack={nav.pop} />
        <View style={styles.center}>
          <View style={styles.permIcon}><Ionicons name="camera-outline" size={44} color={colors.sky} /></View>
          <T w="extrabold" size={22} color={colors.white} align="center">Autorisez la caméra</T>
          <T size={14.5} color="rgba(255,255,255,0.75)" align="center" style={{ marginTop: 8, marginBottom: 26 }}>
            La caméra sert uniquement à prendre votre selfie de vérification.
          </T>
          {permission.canAskAgain ? (
            <Button label="Autoriser la caméra" variant="light" onPress={requestPermission} />
          ) : (
            <Button label="Ouvrir les réglages" variant="light" onPress={() => Linking.openSettings()} />
          )}
        </View>
      </View>
    );
  }
  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <DarkHeader onBack={nav.pop} />
      <T w="extrabold" size={22} color={colors.white} align="center" style={{ marginTop: 6 }}>Vérification d’identité</T>
      <T size={14.5} color="rgba(255,255,255,0.78)" align="center" style={{ marginTop: 6 }}>Prenez un selfie clair pour confirmer votre identité</T>

      <View style={styles.center}>
        <View style={{ width: size + 70, height: size + 70, alignItems: 'center', justifyContent: 'center' }}>
          <Corners size={size + 70} />
          <View style={{ width: size + 24, height: size + 24, borderRadius: (size + 24) / 2, borderWidth: 5, borderColor: colors.sky, alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', backgroundColor: '#000' }}>
              <CameraView ref={camRef} style={{ flex: 1 }} facing="front" onCameraReady={() => setCameraReady(true)} />
            </View>
          </View>
        </View>
      </View>

      <View style={{ paddingHorizontal: 26 }}>
        <ErrorBanner message={error?.message ?? null} />
        {error?.canFixInfo ? <Button label="Modifier mes informations" variant="light" small onPress={nav.pop} style={{ marginBottom: 12 }} /> : null}
        <View style={styles.hint}>
          <View style={styles.hintIcon}><Ionicons name="shield-checkmark-outline" size={22} color="#4FC3FF" /></View>
          <T size={14} color="rgba(255,255,255,0.9)" style={{ flex: 1, marginLeft: 12 }}>Regardez bien la caméra et restez immobile</T>
        </View>
      </View>

      <View style={{ alignItems: 'center', paddingTop: 22, paddingBottom: Math.max(insets.bottom, 18) + 6 }}>
        <Pressable
          onPress={capture}
          disabled={!cameraReady || busy}
          accessibilityRole="button"
          accessibilityLabel="Prendre le selfie"
          style={({ pressed }) => [styles.shutter, { opacity: !cameraReady || busy ? 0.4 : pressed ? 0.8 : 1 }]}
        >
          <View style={styles.shutterInner} />
        </Pressable>
      </View>

      <LoadingOverlay
        visible={busy}
        title={props.mode === 'register' ? 'Création de votre profil…' : 'Vérification en cours…'}
        subtitle="Ne bougez pas, cela ne prend que quelques secondes."
      />
    </View>
  );
}

function DarkHeader({ onBack }: { onBack: () => void }) {
  return (
    <View style={{ paddingHorizontal: 20, paddingTop: 10 }}>
      <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Retour" style={styles.back}>
        <Ionicons name="chevron-back" size={22} color={colors.white} />
      </Pressable>
    </View>
  );
}

function Corners({ size }: { size: number }) {
  const c = { position: 'absolute' as const, width: 34, height: 34, borderColor: 'rgba(255,255,255,0.75)' };
  return (
    <View style={{ position: 'absolute', width: size, height: size }} pointerEvents="none">
      <View style={[c, { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 16 }]} />
      <View style={[c, { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 16 }]} />
      <View style={[c, { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 16 }]} />
      <View style={[c, { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 16 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#050B1F' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30 },
  back: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  hint: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: radius.lg, padding: 14 },
  hintIcon: { width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(79,195,255,0.16)', alignItems: 'center', justifyContent: 'center' },
  permIcon: { width: 96, height: 96, borderRadius: 48, backgroundColor: 'rgba(79,195,255,0.14)', alignItems: 'center', justifyContent: 'center', marginBottom: 22 },
  shutter: { width: 78, height: 78, borderRadius: 39, borderWidth: 4, borderColor: 'rgba(255,255,255,0.8)', alignItems: 'center', justifyContent: 'center' },
  shutterInner: { width: 58, height: 58, borderRadius: 29, backgroundColor: colors.white },
});
