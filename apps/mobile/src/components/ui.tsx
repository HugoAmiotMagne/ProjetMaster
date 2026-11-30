import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export const colors = {
  brand: '#059669',
  brandDark: '#047857',
  brandLight: '#d1fae5',
  text: '#0f172a',
  muted: '#64748b',
  border: '#cbd5e1',
  background: '#f8fafc',
  card: '#ffffff',
  danger: '#dc2626',
  dangerLight: '#fee2e2',
  warn: '#b45309',
  warnLight: '#fef3c7',
};

// 48 px : taille tactile minimale recommandée.
const TOUCH = 48;

export function Screen({ children, scroll = true }: { children: ReactNode; scroll?: boolean }) {
  return (
    <SafeAreaView style={styles.screen} edges={['left', 'right']}>
      {scroll ? (
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.content, { flex: 1 }]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

export function Card({ title, children, style }: { title?: string; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.card, style]}>
      {title && (
        <Text style={styles.cardTitle} accessibilityRole="header">
          {title}
        </Text>
      )}
      {children}
    </View>
  );
}

type Variant = 'primary' | 'secondary' | 'danger';

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'primary' && { backgroundColor: colors.brand },
        variant === 'secondary' && { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
        variant === 'danger' && { backgroundColor: colors.danger },
        (pressed || inactive) && { opacity: 0.6 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'secondary' ? colors.text : '#fff'} />
      ) : (
        <Text style={[styles.buttonText, variant === 'secondary' && { color: colors.text }]}>{label}</Text>
      )}
    </Pressable>
  );
}

export function Field({ label, error, ...props }: TextInputProps & { label: string; error?: string }) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        style={[styles.input, error ? { borderColor: colors.danger } : null]}
        {...props}
      />
      {error ? (
        <Text accessibilityRole="alert" style={styles.fieldError}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, selected && { backgroundColor: colors.brand, borderColor: colors.brand }]}
    >
      <Text style={[styles.chipText, selected && { color: '#fff' }]}>{label}</Text>
    </Pressable>
  );
}

export function ChipGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Record<T, string>;
  value: T | null;
  onChange: (value: T) => void;
}) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        {(Object.keys(options) as T[]).map((key) => (
          <Chip key={key} label={options[key]} selected={value === key} onPress={() => onChange(key)} />
        ))}
      </View>
    </View>
  );
}

type Tone = 'neutral' | 'good' | 'warn' | 'bad';

const TONES: Record<Tone, { bg: string; fg: string }> = {
  neutral: { bg: '#e2e8f0', fg: colors.text },
  good: { bg: colors.brandLight, fg: colors.brandDark },
  warn: { bg: colors.warnLight, fg: colors.warn },
  bad: { bg: colors.dangerLight, fg: colors.danger },
};

export function Badge({ label, tone = 'neutral' }: { label: string; tone?: Tone }) {
  return (
    <View style={[styles.badge, { backgroundColor: TONES[tone].bg }]}>
      <Text style={[styles.badgeText, { color: TONES[tone].fg }]}>{label}</Text>
    </View>
  );
}

export function Bar({ label, value, target, unit }: { label: string; value: number; target: number | null; unit: string }) {
  const ratio = target && target > 0 ? Math.min(1, value / target) : 0;
  return (
    <View
      style={{ marginBottom: 12 }}
      accessible
      accessibilityLabel={`${label} : ${Math.round(value)}${target !== null ? ` sur ${target}` : ''} ${unit}`}
    >
      <View style={styles.between}>
        <Text style={styles.body}>{label}</Text>
        <Text style={styles.mutedText}>
          {Math.round(value)}
          {target !== null ? ` / ${target}` : ''} {unit}
        </Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${ratio * 100}%` }]} />
      </View>
    </View>
  );
}

export function Macros({ kcal, protein, carbs, fat }: { kcal: number; protein: number; carbs: number; fat: number }) {
  return (
    <Text style={styles.mutedText}>
      <Text style={{ fontWeight: '700', color: colors.text }}>{Math.round(kcal)} kcal</Text> · P {Math.round(protein)} g · G{' '}
      {Math.round(carbs)} g · L {Math.round(fat)} g
    </Text>
  );
}

export function ErrorText({ message }: { message: string | null | false | undefined }) {
  if (!message) {
    return null;
  }
  return (
    <Text accessibilityRole="alert" style={styles.error}>
      {message}
    </Text>
  );
}

export function Loading({ label = 'Chargement…' }: { label?: string }) {
  return (
    <View style={{ padding: 24, alignItems: 'center' }} accessibilityRole="progressbar" accessibilityLabel={label}>
      <ActivityIndicator color={colors.brand} />
      <Text style={[styles.mutedText, { marginTop: 8 }]}>{label}</Text>
    </View>
  );
}

export function Empty({ label }: { label: string }) {
  return <Text style={[styles.mutedText, { textAlign: 'center', paddingVertical: 16 }]}>{label}</Text>;
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 16 },
  card: { backgroundColor: colors.card, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#e2e8f0' },
  cardTitle: { fontSize: 17, fontWeight: '700', color: colors.text, marginBottom: 12 },
  button: { minHeight: TOUCH, borderRadius: 10, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  label: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 6 },
  input: {
    minHeight: TOUCH,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.card,
  },
  fieldError: { color: colors.danger, fontSize: 13, marginTop: 4 },
  chip: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    justifyContent: 'center',
  },
  chipText: { fontSize: 14, color: colors.text, fontWeight: '600' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  badge: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start' },
  badgeText: { fontSize: 12, fontWeight: '700' },
  track: { height: 10, borderRadius: 5, backgroundColor: '#e2e8f0', overflow: 'hidden', marginTop: 4 },
  fill: { height: '100%', borderRadius: 5, backgroundColor: colors.brand },
  title: { fontSize: 20, fontWeight: '800', color: colors.text },
  body: { fontSize: 15, color: colors.text },
  mutedText: { fontSize: 14, color: colors.muted },
  error: { color: colors.danger, backgroundColor: colors.dangerLight, padding: 10, borderRadius: 8, fontSize: 14 },
  listRow: {
    minHeight: TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  link: { color: colors.brandDark, fontWeight: '700', fontSize: 15 },
});
