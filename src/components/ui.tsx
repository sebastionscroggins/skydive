import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type TextProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatMoney, type Category, type Txn } from '@/lib/bank';
import { useTheme } from '@/lib/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export const CATEGORY_ICONS: Record<Category, IconName> = {
  Groceries: 'basket-outline', 'Eating out': 'restaurant-outline', Transport: 'bus-outline',
  Bills: 'receipt-outline', Shopping: 'bag-handle-outline', Fun: 'ticket-outline',
  People: 'person-outline', Income: 'arrow-down-outline', Transfer: 'swap-horizontal-outline',
};

const variants = StyleSheet.create({
  title: { fontSize: 30, fontWeight: '800', letterSpacing: -0.6 },
  heading: { fontSize: 18, fontWeight: '700' },
  body: { fontSize: 16 },
  strong: { fontSize: 16, fontWeight: '600' },
  small: { fontSize: 14 },
});

export function T({ v = 'body', tone = 'text', style, ...rest }: TextProps & {
  v?: keyof typeof variants;
  tone?: 'text' | 'muted' | 'accent' | 'positive' | 'onAccent' | 'onHero' | 'onHeroMuted';
}) {
  const { c } = useTheme();
  return <Text {...rest} style={[variants[v], { color: c[tone], fontVariant: ['tabular-nums'] }, style]} />;
}

export function DemoBadge() {
  const { c } = useTheme();
  return (
    <View style={[s.badge, { borderColor: c.accent }]}>
      <T v="small" tone="accent" style={{ fontWeight: '700' }}>Demo · not real money</T>
    </View>
  );
}

/** Scrolling page. Tab pages pass a title; pushed pages use the native header. */
export function Screen({ title, children }: { title?: string; children: ReactNode }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ backgroundColor: c.bg }}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      contentContainerStyle={[s.screen, { paddingTop: title ? insets.top + 12 : 16, paddingBottom: insets.bottom + 32 }]}>
      <DemoBadge />
      {title ? <T v="title" accessibilityRole="header">{title}</T> : null}
      {children}
    </ScrollView>
  );
}

export function Panel({ children }: { children: ReactNode }) {
  const { c } = useTheme();
  return <View style={[s.panel, { backgroundColor: c.surface }]}>{children}</View>;
}

export function Row({ label, value, first }: { label: string; value: string; first?: boolean }) {
  const { c } = useTheme();
  return (
    <View style={[s.row, !first && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: c.line }]}>
      <T tone="muted">{label}</T>
      <T v="strong" style={s.rowValue}>{value}</T>
    </View>
  );
}

export function Button({ label, onPress, kind = 'primary' }: {
  label: string; onPress: () => void; kind?: 'primary' | 'quiet';
}) {
  const { c } = useTheme();
  const primary = kind === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [s.button, { backgroundColor: primary ? c.accent : c.sunken, opacity: pressed ? 0.75 : 1 }]}>
      <T v="strong" tone={primary ? 'onAccent' : 'text'}>{label}</T>
    </Pressable>
  );
}

export function Choices<V extends string>({ label, options, value, onChange }: {
  label: string; options: { value: V; label: string; detail?: string }[]; value: V | null; onChange: (v: V) => void;
}) {
  const { c } = useTheme();
  return (
    <View style={{ gap: 8 }} accessibilityRole="radiogroup" accessibilityLabel={label}>
      <T v="small" tone="muted">{label}</T>
      <View style={s.choices}>
        {options.map((o) => {
          const on = o.value === value;
          return (
            <Pressable
              key={o.value}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              onPress={() => onChange(o.value)}
              style={[s.choice, { backgroundColor: on ? c.hero : c.surface, borderColor: on ? c.hero : c.line }]}>
              <T v="strong" tone={on ? 'onHero' : 'text'}>{o.label}</T>
              {o.detail ? <T v="small" tone={on ? 'onHeroMuted' : 'muted'}>{o.detail}</T> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function TxnRow({ txn, first }: { txn: Txn; first?: boolean }) {
  const { c } = useTheme();
  return (
    <Link href={{ pathname: '/transaction/[id]', params: { id: txn.id } }} asChild>
      <Pressable
        accessibilityRole="button"
        style={StyleSheet.flatten([s.txn, !first && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: c.line }])}>
        <View style={[s.icon, { backgroundColor: c.sunken }]}>
          <Ionicons name={CATEGORY_ICONS[txn.category]} size={19} color={c.text} />
        </View>
        <View style={{ flex: 1 }}>
          <T v="strong" numberOfLines={1}>{txn.title}</T>
          <T v="small" tone="muted" numberOfLines={1}>{txn.note ?? txn.category}</T>
        </View>
        <T v="strong" tone={txn.amount > 0 ? 'positive' : 'text'}>{formatMoney(txn.amount, { plus: true })}</T>
      </Pressable>
    </Link>
  );
}

const s = StyleSheet.create({
  screen: { paddingHorizontal: 20, gap: 18, width: '100%', maxWidth: 640, alignSelf: 'center' },
  badge: { alignSelf: 'flex-start', borderWidth: 1, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 },
  panel: { borderRadius: 16, paddingHorizontal: 16, paddingVertical: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 16, paddingVertical: 14 },
  rowValue: { flexShrink: 1, textAlign: 'right' },
  button: { minHeight: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: { minHeight: 44, justifyContent: 'center', borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 8 },
  txn: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  icon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
});
