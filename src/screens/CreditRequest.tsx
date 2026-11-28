import React, { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ApiError } from '../api/client';
import { Button } from '../components/Button';
import { BackHeader, ErrorBanner, LoadingOverlay } from '../components/Common';
import { Field } from '../components/Field';
import { Slider } from '../components/Slider';
import { T } from '../components/Text';
import { useNav } from '../navigation/Router';
import { useApp } from '../state/AppContext';
import { colors, radius, shadow } from '../theme';
import { fc, parseNumber } from '../utils/format';
import { DURATIONS, MAX_AMOUNT, MIN_AMOUNT, monthlyPayment, PURPOSES, STEP } from '../utils/loan';

export function CreditRequest() {
  const nav = useNav();
  const insets = useSafeAreaInsets();
  const { submitCredit } = useApp();
  const [amount, setAmount] = useState(250_000);
  const [months, setMonths] = useState<number>(3);
  const [purpose, setPurpose] = useState<string>(PURPOSES[0]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [income, setIncome] = useState('');
  const [expenses, setExpenses] = useState('');
  const [debts, setDebts] = useState('');
  const [years, setYears] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const bump = (d: number) => setAmount((a) => Math.min(MAX_AMOUNT, Math.max(MIN_AMOUNT, a + d)));

  const submit = async () => {
    const e: Record<string, string> = {};
    const inc = parseNumber(income);
    const exp = parseNumber(expenses);
    const deb = debts.trim() === '' ? 0 : parseNumber(debts);
    const yrs = parseNumber(years);
    if (inc === null || inc <= 0) e.income = 'Indiquez votre revenu mensuel moyen';
    if (exp === null || exp < 0) e.expenses = 'Indiquez vos dépenses mensuelles (0 si aucune)';
    if (deb === null || deb < 0) e.debts = 'Valeur invalide';
    if (yrs === null || yrs < 0 || yrs > 80) e.years = 'Indiquez le nombre d’années (0 si vous démarrez)';
    setErrors(e);
    setApiError(null);
    if (Object.keys(e).length) return;

    setBusy(true);
    try {
      const credit = await submitCredit({
        amount, duration_months: months, purpose,
        monthly_income: inc!, monthly_expenses: exp!, existing_debts: deb!, activity_years: yrs!,
      });
      nav.replace({ name: 'creditResult', id: credit.id });
    } catch (err) {
      setApiError(err instanceof ApiError ? err.message : 'Une erreur est survenue. Réessayez.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <BackHeader title="Demande de microcrédit" subtitle="Indiquez le montant et la durée souhaités" onBack={nav.pop} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 30 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <T w="bold" size={15.5} style={{ marginBottom: 10 }}>Montant du crédit</T>
        <View style={styles.amountCard}>
          <T w="extrabold" size={28} style={{ flex: 1 }}>{fc(amount)}</T>
          <Round icon="remove" label="Diminuer le montant" onPress={() => bump(-STEP)} />
          <View style={{ width: 10 }} />
          <Round icon="add" label="Augmenter le montant" onPress={() => bump(STEP)} />
        </View>
        <View style={{ marginTop: 14 }}>
          <Slider min={MIN_AMOUNT} max={MAX_AMOUNT} step={STEP} value={amount} onChange={setAmount} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <T size={12.5} color={colors.faint}>{fc(MIN_AMOUNT)}</T>
            <T size={12.5} color={colors.faint}>{fc(MAX_AMOUNT)}</T>
          </View>
        </View>

        <T w="bold" size={15.5} style={{ marginTop: 24, marginBottom: 10 }}>Durée de remboursement</T>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {DURATIONS.map((d) => {
            const on = months === d;
            return (
              <Pressable key={d} onPress={() => setMonths(d)} accessibilityRole="button" accessibilityState={{ selected: on }}
                style={[styles.chip, on && { backgroundColor: colors.blue500, ...shadow }]}>
                <T w="bold" size={15.5} color={on ? colors.white : colors.ink}>{d} mois</T>
              </Pressable>
            );
          })}
        </View>

        <T w="bold" size={15.5} style={{ marginTop: 24, marginBottom: 10 }}>Motif de la demande</T>
        <Pressable onPress={() => setPickerOpen(true)} style={styles.select} accessibilityRole="button" accessibilityLabel="Choisir le motif">
          <Ionicons name="leaf-outline" size={22} color={colors.blue500} />
          <T w="semibold" size={15.5} style={{ flex: 1, marginLeft: 14 }}>{purpose}</T>
          <Ionicons name="chevron-down" size={20} color={colors.muted} />
        </Pressable>

        <T w="bold" size={15.5} style={{ marginTop: 24, marginBottom: 4 }}>Votre situation</T>
        <T size={13} color={colors.muted} style={{ marginBottom: 12 }}>Des chiffres approximatifs suffisent. Ils servent à évaluer le risque.</T>
        <Field icon="trending-up-outline" placeholder="Revenu mensuel moyen" suffix="FC" value={income} onChangeText={setIncome} keyboardType="numeric" error={errors.income} />
        <Field icon="trending-down-outline" placeholder="Dépenses mensuelles" suffix="FC" value={expenses} onChangeText={setExpenses} keyboardType="numeric" error={errors.expenses} />
        <Field icon="swap-horizontal-outline" placeholder="Remboursements en cours (optionnel)" suffix="FC" value={debts} onChangeText={setDebts} keyboardType="numeric" error={errors.debts} />
        <Field icon="time-outline" placeholder="Années d’activité" suffix="ans" value={years} onChangeText={setYears} keyboardType="numeric" error={errors.years} />

        <View style={styles.estimate}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <T w="bold" size={15.5}>Estimation mensuelle</T>
            <T w="bold" size={16} color={colors.muted}>≈</T>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
            <T size={14.5} color={colors.muted}>Remboursement mensuel</T>
            <T w="extrabold" size={24}>{fc(monthlyPayment(amount, months))}</T>
          </View>
        </View>

        <ErrorBanner message={apiError} onRetry={submit} />
      </ScrollView>

      <View style={{ paddingHorizontal: 20, paddingBottom: Math.max(insets.bottom, 16), paddingTop: 8 }}>
        <Button label="Soumettre la demande" onPress={submit} loading={busy} />
      </View>

      <Modal visible={pickerOpen} transparent animationType="slide" onRequestClose={() => setPickerOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setPickerOpen(false)}>
          <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) }]}>
            <T w="extrabold" size={18} style={{ marginBottom: 8 }}>Motif de la demande</T>
            {PURPOSES.map((p) => (
              <Pressable key={p} onPress={() => { setPurpose(p); setPickerOpen(false); }} style={styles.option} accessibilityRole="button">
                <T w={p === purpose ? 'bold' : 'medium'} size={15.5} color={p === purpose ? colors.navy800 : colors.ink} style={{ flex: 1 }}>{p}</T>
                {p === purpose ? <Ionicons name="checkmark-circle" size={22} color={colors.blue500} /> : null}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      <LoadingOverlay visible={busy} title="Évaluation en cours…" subtitle="Nous analysons votre demande." />
    </KeyboardAvoidingView>
  );
}

function Round({ icon, label, onPress }: { icon: 'add' | 'remove'; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [styles.round, pressed && { opacity: 0.6 }]}>
      <Ionicons name={icon} size={22} color={colors.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  amountCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, borderRadius: radius.lg, padding: 18, ...shadow },
  round: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#EEF2F8', alignItems: 'center', justifyContent: 'center' },
  chip: { flex: 1, height: 52, borderRadius: radius.pill, backgroundColor: '#EDF1F6', alignItems: 'center', justifyContent: 'center' },
  select: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, borderRadius: radius.pill, height: 60, paddingHorizontal: 20, borderWidth: 1, borderColor: colors.border },
  estimate: { backgroundColor: '#EAF1FF', borderRadius: radius.lg, padding: 20, borderWidth: 1.2, borderColor: '#C3D9FF', marginTop: 8, marginBottom: 14 },
  backdrop: { flex: 1, backgroundColor: 'rgba(3,26,92,0.5)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: colors.white, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 22 },
  option: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15, borderTopWidth: 1, borderTopColor: colors.border },
});
