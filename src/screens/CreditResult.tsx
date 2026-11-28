import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { BackHeader } from '../components/Common';
import { T } from '../components/Text';
import { useNav } from '../navigation/Router';
import { useApp } from '../state/AppContext';
import { colors, radius, shadow } from '../theme';
import { formatDateFr, fc } from '../utils/format';
import { RISK_META } from './Credits';

export function CreditResult({ id }: { id: string }) {
  const nav = useNav();
  const insets = useSafeAreaInsets();
  const { credits } = useApp();
  const credit = credits.find((c) => c.id === id);

  const backToCredits = () => {
    nav.reset({ name: 'tabs' });
    nav.setTab('credits');
  };

  if (!credit) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <BackHeader title="Résultat" onBack={backToCredits} />
        <T align="center" color={colors.muted} style={{ marginTop: 40 }}>Cette demande est introuvable.</T>
      </View>
    );
  }

  const risk = RISK_META[credit.risk_level];
  const ratio = Math.max(0, Math.min(1, credit.score / 100));
  const angle = Math.PI * ratio;
  const ex = 100 - 80 * Math.cos(angle);
  const ey = 100 - 80 * Math.sin(angle);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <BackHeader title="Résultat de l’évaluation" subtitle={formatDateFr(credit.created_at)} onBack={backToCredits} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: Math.max(insets.bottom, 16) + 90 }} showsVerticalScrollIndicator={false}>
        <View style={styles.gaugeCard}>
          <View style={{ width: 240, height: 130, alignItems: 'center' }}>
            <Svg width={240} height={130} viewBox="0 0 200 110">
              <Path d="M20 100 A80 80 0 0 1 180 100" stroke="#E4EAEE" strokeWidth={16} strokeLinecap="round" fill="none" />
              {ratio > 0.01 ? <Path d={`M20 100 A80 80 0 0 1 ${ex.toFixed(2)} ${ey.toFixed(2)}`} stroke={risk.color} strokeWidth={16} strokeLinecap="round" fill="none" /> : null}
            </Svg>
            <View style={styles.gaugeText}>
              <T w="extrabold" size={42}>{credit.score}</T>
              <T w="medium" size={13} color={colors.muted} style={{ marginTop: -4 }}>sur 100</T>
            </View>
          </View>
          <View style={[styles.badge, { backgroundColor: risk.bg }]}>
            <T w="bold" size={14} color={risk.color}>{risk.label}</T>
          </View>
          <T size={14.5} color={colors.ink} align="center" style={{ marginTop: 12 }}>{credit.recommendation}</T>
        </View>

        <View style={styles.summary}>
          <Item label="Montant" value={fc(credit.amount)} />
          <Item label="Durée" value={`${credit.duration_months} mois`} />
          <Item label="Mensualité" value={fc(credit.monthly_payment)} />
          <Item label="Total à rembourser" value={fc(credit.total_to_repay)} last />
        </View>

        {credit.max_recommended_amount > 0 && credit.max_recommended_amount < credit.amount ? (
          <View style={styles.note}>
            <Ionicons name="information-circle" size={22} color={colors.amber} />
            <T size={13.5} color="#78350F" style={{ flex: 1, marginLeft: 10 }}>
              Montant conseillé pour votre budget : <T w="bold" size={13.5} color="#78350F">{fc(credit.max_recommended_amount)}</T>
            </T>
          </View>
        ) : null}

        <T w="extrabold" size={18} style={{ marginTop: 22, marginBottom: 12 }}>Pourquoi ce résultat</T>
        {credit.factors.map((f) => {
          const icon = f.impact === 'positive' ? 'checkmark-circle' : f.impact === 'negative' ? 'alert-circle' : 'remove-circle';
          const col = f.impact === 'positive' ? colors.success : f.impact === 'negative' ? colors.red : colors.amber;
          return (
            <View key={f.label} style={styles.factor}>
              <Ionicons name={icon} size={24} color={col} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <T w="bold" size={14.5}>{f.label}</T>
                <T size={13} color={colors.muted}>{f.detail}</T>
              </View>
            </View>
          );
        })}

        <T w="extrabold" size={18} style={{ marginTop: 22, marginBottom: 12 }}>Nos conseils pour la suite</T>
        {credit.advice.map((a, i) => (
          <View key={i} style={styles.advice}>
            <View style={styles.bulb}><Ionicons name="bulb-outline" size={18} color={colors.blue700} /></View>
            <T size={14} style={{ flex: 1, marginLeft: 12 }}>{a}</T>
          </View>
        ))}
        <T size={12} color={colors.faint} align="center" style={{ marginTop: 16 }}>Évaluation indicative, dans le cadre d’un service fictif de démonstration.</T>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Button label="Voir mes crédits" onPress={backToCredits} />
      </View>
    </View>
  );
}

function Item({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <View style={[styles.item, !last && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
      <T size={14} color={colors.muted}>{label}</T>
      <T w="bold" size={15}>{value}</T>
    </View>
  );
}

const styles = StyleSheet.create({
  gaugeCard: { backgroundColor: colors.white, borderRadius: radius.xl, padding: 22, alignItems: 'center', ...shadow },
  gaugeText: { position: 'absolute', top: 44, alignItems: 'center' },
  badge: { paddingHorizontal: 16, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', marginTop: 6 },
  summary: { backgroundColor: colors.white, borderRadius: radius.lg, paddingHorizontal: 18, marginTop: 16, ...shadow },
  item: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14 },
  note: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FEF3C7', borderRadius: radius.md, padding: 14, marginTop: 14 },
  factor: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, borderRadius: radius.md, padding: 14, marginBottom: 10, ...shadow },
  advice: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.tint, borderRadius: radius.md, padding: 14, marginBottom: 10 },
  bulb: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 10, backgroundColor: 'rgba(250,250,248,0.96)' },
});
