import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Panel, Screen, T, TxnRow } from '@/components/ui';
import { formatMoney } from '@/lib/bank';
import { useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function Home() {
  const { bank } = useStore();
  const { c } = useTheme();
  const total = bank.accounts.reduce((sum, a) => sum + a.balance, 0);
  return (
    <Screen title="Skydive Bank">
      <View style={[s.hero, { backgroundColor: c.hero }]}>
        <T tone="onHeroMuted">Total balance</T>
        <T tone="onHero" style={s.total} adjustsFontSizeToFit numberOfLines={1}>{formatMoney(total)}</T>
        <T v="small" tone="onHeroMuted">Checking and savings, minus what you owe</T>
      </View>

      <T v="heading" accessibilityRole="header">Accounts</T>
      <Panel>
        {bank.accounts.map((a, i) => (
          <Link key={a.id} href={{ pathname: '/account/[id]', params: { id: a.id } }} asChild>
            <Pressable
              accessibilityRole="button"
              style={StyleSheet.flatten([s.account, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: c.line }])}>
              <View style={{ flex: 1 }}>
                <T v="strong">{a.name}</T>
                <T v="small" tone="muted">Ending {a.last4}</T>
              </View>
              <T v="heading">{formatMoney(a.balance)}</T>
              <Ionicons name="chevron-forward" size={18} color={c.muted} />
            </Pressable>
          </Link>
        ))}
      </Panel>

      <T v="heading" accessibilityRole="header">Recent activity</T>
      <Panel>
        {bank.txns.slice(0, 6).map((t, i) => <TxnRow key={t.id} txn={t} first={i === 0} />)}
      </Panel>
    </Screen>
  );
}

const s = StyleSheet.create({
  hero: { borderRadius: 20, padding: 22, gap: 6 },
  total: { fontSize: 42, fontWeight: '800', letterSpacing: -1 },
  account: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 14 },
});
