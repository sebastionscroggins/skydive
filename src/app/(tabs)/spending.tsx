import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Choices, Panel, Screen, T } from '@/components/ui';
import { formatMoney, spendingByCategory } from '@/lib/bank';
import { useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function SpendingScreen() {
  const { bank } = useStore();
  const { c } = useTheme();
  const [back, setBack] = useState('0');
  const now = new Date();
  const month = (n: number) => new Date(now.getFullYear(), now.getMonth() - n, 1);
  const chosen = month(Number(back));
  const rows = spendingByCategory(bank.txns, chosen.getFullYear(), chosen.getMonth());
  const total = rows.reduce((sum, r) => sum + r.total, 0);
  return (
    <Screen title="Spending">
      <Choices
        label="Month"
        value={back}
        onChange={setBack}
        options={[2, 1, 0].map((n) => ({ value: String(n), label: month(n).toLocaleDateString('en-US', { month: 'long' }) }))}
      />
      <View>
        <T tone="muted">Money out</T>
        <T style={{ fontSize: 40, fontWeight: '800', letterSpacing: -1 }}>{formatMoney(total)}</T>
      </View>
      {rows.length === 0 ? <T tone="muted">Nothing spent this month yet.</T> : (
        <Panel>
          {rows.map((r) => (
            <View key={r.category} style={s.bar} accessible accessibilityLabel={`${r.category}, ${formatMoney(r.total)}`}>
              <View style={s.labels}>
                <T v="strong">{r.category}</T>
                <T>{formatMoney(r.total)}</T>
              </View>
              <View style={[s.track, { backgroundColor: c.sunken }]}>
                <View style={[s.fill, { backgroundColor: c.accent, width: `${(r.total / rows[0].total) * 100}%` }]} />
              </View>
            </View>
          ))}
        </Panel>
      )}
      <T v="small" tone="muted">Transfers between your own accounts aren’t counted.</T>
    </Screen>
  );
}

const s = StyleSheet.create({
  bar: { paddingVertical: 12, gap: 8 },
  labels: { flexDirection: 'row', justifyContent: 'space-between' },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
});
