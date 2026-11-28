import React, { useEffect, useRef, useState } from 'react';
import { Image, LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, LinearGradient as SvgGradient, Path, Stop } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { Dots } from '../components/Dots';
import { HalisiLogo } from '../components/HalisiLogo';
import { T } from '../components/Text';
import { useNav } from '../navigation/Router';
import { useApp } from '../state/AppContext';
import { colors, radius, shadow } from '../theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
const FEATURES: { icon: IconName; label: string }[] = [
  { icon: 'stopwatch-outline', label: 'Traitement rapide' },
  { icon: 'shield-checkmark', label: 'Sécurité garantie' },
  { icon: 'people-outline', label: 'Accompagnement personnalisé' },
];

// Réglage du premier écran : la photo occupe le haut de l'écran jusqu'à cette hauteur (0 à 1)
const PHOTO_END = 0.66;

/** Premier écran, positions et courbes mesurées sur la maquette (fractions de la largeur w et de la hauteur h). */
function SplashPage({ w, h }: { w: number; h: number }) {
  const X = (f: number) => (f * w).toFixed(1);
  const Y = (f: number) => (f * h).toFixed(1);
  const photoH = h * PHOTO_END;

  const leftWave = `M0 ${Y(0.53)} C ${X(0.12)} ${Y(0.545)}, ${X(0.28)} ${Y(0.62)}, ${X(0.47)} ${Y(0.705)}`;
  const rightWave = `M${w} ${Y(0.545)} C ${X(0.9)} ${Y(0.55)}, ${X(0.74)} ${Y(0.6)}, ${X(0.62)} ${Y(0.665)} C ${X(0.56)} ${Y(0.69)}, ${X(0.5)} ${Y(0.705)}, ${X(0.47)} ${Y(0.707)}`;
  const band = `M0 ${Y(0.6)} C ${X(0.25)} ${Y(0.64)}, ${X(0.42)} ${Y(0.76)}, ${X(0.7)} ${Y(0.75)} C ${X(0.85)} ${Y(0.745)}, ${X(0.95)} ${Y(0.7)}, ${w} ${Y(0.66)} L${w} ${Y(0.9)} L0 ${Y(0.9)} Z`;
  const ribbon1 = `M0 ${Y(0.863)} C ${X(0.2)} ${Y(0.885)}, ${X(0.4)} ${Y(0.935)}, ${X(0.55)} ${Y(0.937)} C ${X(0.75)} ${Y(0.94)}, ${X(0.9)} ${Y(0.9)}, ${w} ${Y(0.882)} L${w} ${h} L0 ${h} Z`;
  const ribbon2 = `M${X(0.42)} ${h} C ${X(0.58)} ${Y(0.985)}, ${X(0.82)} ${Y(0.968)}, ${w} ${Y(0.935)} L${w} ${h} Z`;
  const white = `M0 ${Y(0.908)} C ${X(0.2)} ${Y(0.935)}, ${X(0.42)} ${Y(0.975)}, ${X(0.62)} ${h} L0 ${h} Z`;

  // Un élément centré à la hauteur yc (fraction de h)
  const At = ({ yc, hh, children }: { yc: number; hh: number; children: React.ReactNode }) => (
    <View style={{ position: 'absolute', left: 0, right: 0, top: yc * h - hh / 2, height: hh, alignItems: 'center', justifyContent: 'center' }}>
      {children}
    </View>
  );

  return (
    <View style={{ width: w, height: h, backgroundColor: '#031A5C' }}>
      <Image source={require('../../assets/images/splash-woman.jpg')} style={{ position: 'absolute', top: 0, left: 0, width: w, height: photoH }} resizeMode="cover" />

      {/* dégradé bleu qui prend le relais de la photo (opaque avant la fin de la photo) */}
      <LinearGradient
        colors={['rgba(14,72,205,0)', 'rgba(14,72,205,0.62)', '#0A3AAE', '#04246F', '#021348']}
        locations={[0, 0.12, 0.27, 0.6, 1]}
        style={{ position: 'absolute', left: 0, right: 0, top: h * 0.52, bottom: 0 }}
      />

      {/* vagues translucides par-dessus la photo + rubans du bas */}
      <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <SvgGradient id="lwG" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#1F6FFF" stopOpacity="0.72" />
            <Stop offset="1" stopColor="#0A3FB5" stopOpacity="0" />
          </SvgGradient>
          <SvgGradient id="rwG" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#1B66F0" stopOpacity="0.62" />
            <Stop offset="1" stopColor="#0A3FB5" stopOpacity="0" />
          </SvgGradient>
          <SvgGradient id="r1G" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#1B86FF" />
            <Stop offset="0.5" stopColor="#0A52EA" />
            <Stop offset="1" stopColor="#2C97FF" />
          </SvgGradient>
          <SvgGradient id="r2G" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#2A8CFF" />
            <Stop offset="1" stopColor="#5CCBFF" />
          </SvgGradient>
        </Defs>
        <Path d={band} fill="rgba(3,26,92,0.35)" />
        <Path d={`${leftWave} L${X(0.47)} ${Y(0.82)} L0 ${Y(0.82)} Z`} fill="url(#lwG)" />
        <Path d={`${rightWave} L${X(0.47)} ${Y(0.82)} L${w} ${Y(0.82)} Z`} fill="url(#rwG)" />
        <Path d={leftWave} stroke="rgba(130,200,255,0.55)" strokeWidth={2} fill="none" />
        <Path d={rightWave} stroke="rgba(130,200,255,0.45)" strokeWidth={2} fill="none" />
        <Path d={ribbon1} fill="url(#r1G)" />
        <Path d={ribbon2} fill="url(#r2G)" />
        <Path d={white} fill="#FFFFFF" />
      </Svg>

      {/* textes, positionnés comme sur la maquette */}
      <At yc={0.57} hh={h * 0.12}><HalisiLogo size={w * 0.36} word={false} /></At>
      <At yc={0.667} hh={w * 0.3}><T w="extrabold" size={Math.round(w * 0.21)} color={colors.white} numberOfLines={1} style={{ letterSpacing: -1 }}>Halisi</T></At>
      <At yc={0.722} hh={40}><T w="medium" size={Math.round(w * 0.056)} color="rgba(255,255,255,0.95)" align="center" numberOfLines={1} adjustsFontSizeToFit>Microcrédit • Simple • Rapide • Sécurisé</T></At>
      <At yc={0.765} hh={10}><View style={{ width: w * 0.22, height: 3, borderRadius: 2, backgroundColor: colors.sky }} /></At>
      <At yc={0.805} hh={w * 0.12}><T w="bold" size={Math.round(w * 0.075)} color={colors.white} align="center" numberOfLines={1} adjustsFontSizeToFit>Réalisez vos projets,</T></At>
      <At yc={0.839} hh={w * 0.12}><T w="bold" size={Math.round(w * 0.075)} color={colors.sky} align="center" numberOfLines={1} adjustsFontSizeToFit>bâtissez un meilleur avenir.</T></At>
      <At yc={0.904} hh={20}><Dots active={0} /></At>
    </View>
  );
}

export function Onboarding() {
  const nav = useNav();
  const insets = useSafeAreaInsets();
  const { completeOnboarding } = useApp();
  const scroller = useRef<ScrollView>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [page, setPage] = useState(0);
  const touched = useRef(false);
  const { width, height } = size;

  const onLayout = (e: LayoutChangeEvent) =>
    setSize({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height });

  // Le premier écran défile tout seul vers la présentation, sauf si la personne touche l'écran.
  useEffect(() => {
    if (!width) return;
    const t = setTimeout(() => {
      if (!touched.current) scroller.current?.scrollTo({ x: width, animated: true });
    }, 3200);
    return () => clearTimeout(t);
  }, [width]);

  const onEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (width) setPage(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  const start = () => {
    completeOnboarding();
    nav.reset({ name: 'tabs' });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.navy900 }} onLayout={onLayout}>
      {width > 0 && (
        <ScrollView
          ref={scroller}
          horizontal
          pagingEnabled
          bounces={false}
          overScrollMode="never"
          showsHorizontalScrollIndicator={false}
          onScrollBeginDrag={() => { touched.current = true; }}
          onMomentumScrollEnd={onEnd}
          onScrollEndDrag={onEnd}
          scrollEventThrottle={16}
        >
          {/* ---------- Interface 1 : splash ---------- */}
          <SplashPage w={width} h={height} />

          {/* ---------- Interface 2 : bienvenue ---------- */}
          <View style={{ width, height, backgroundColor: colors.white }}>
            <Image source={require('../../assets/images/welcome-banner.jpg')} style={{ width, height: height * 0.46 }} resizeMode="cover" />
            <Svg style={{ position: 'absolute', top: height * 0.46 - 104, left: 0, width, height: 136 }} viewBox="0 0 400 136" preserveAspectRatio="none">
              <Defs>
                <SvgGradient id="wc1" x1="0" y1="0" x2="1" y2="1">
                  <Stop offset="0" stopColor="#0A3FB0" />
                  <Stop offset="1" stopColor="#1E6FF0" />
                </SvgGradient>
              </Defs>
              <Path d="M0 24 C 70 -4, 150 36, 236 72 C 304 100, 362 78, 400 34 L400 136 L0 136 Z" fill="url(#wc1)" />
              <Path d="M0 54 C 92 30, 196 100, 286 100 C 346 100, 382 80, 400 58 L400 136 L0 136 Z" fill="#19B5FE" opacity={0.5} />
              <Path d="M0 84 C 120 58, 270 124, 400 66 L400 136 L0 136 Z" fill="#FFFFFF" />
            </Svg>
            <View style={{ flex: 1, paddingHorizontal: 26, paddingTop: 22, paddingBottom: Math.max(insets.bottom, 16) + 6, justifyContent: 'space-between' }}>
              <View>
                <T w="extrabold" size={37} color="#0B2A7A" style={{ lineHeight: 44 }}>Bienvenue sur{'\n'}Halisi !</T>
                <T size={17} color="#1B2A4A" style={{ marginTop: 12, lineHeight: 25 }}>
                  Obtenez un microcrédit facilement pour développer votre activité ou réaliser vos projets.
                </T>
              </View>

              <View style={styles.features}>
                {FEATURES.map((f) => (
                  <View key={f.label} style={styles.feature}>
                    <Ionicons name={f.icon} size={34} color={colors.blue500} />
                    <T w="semibold" size={12.5} align="center" style={{ marginTop: 8, lineHeight: 17, color: '#0B2A7A' }}>{f.label}</T>
                  </View>
                ))}
              </View>

              <View>
                <Button label="Commencer" arrow onPress={start} />
                <T
                  w="bold" size={16.5} color={colors.blue600} align="center"
                  style={{ marginTop: 16, paddingVertical: 6 }}
                  onPress={() => { completeOnboarding(); nav.push({ name: 'login' }); }}
                  accessibilityRole="link"
                >
                  Se connecter
                </T>
                <View style={{ marginTop: 8 }}>
                  <Dots active={Math.max(page, 1)} inactive="#D3DDF0" />
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  features: { flexDirection: 'row', gap: 10 },
  feature: {
    flex: 1, minHeight: 128, backgroundColor: colors.white, borderRadius: radius.md, alignItems: 'center',
    justifyContent: 'center', paddingHorizontal: 6, paddingVertical: 14, ...shadow,
  },
});
