import { useLocalSearchParams } from 'expo-router';

import { Panel, Row, Screen, T } from '@/components/ui';
import { formatMoney, getAccount } from '@/lib/bank';
import { useStore } from '@/lib/store';

export default function TransactionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { bank } = useStore();
  const txn = bank.txns.find((t) => t.id === id);
  if (!txn) return <Screen><T>That transaction doesn’t exist.</T></Screen>;
  const date = new Date(txn.date);
  return (
    <Screen>
      <T tone="muted">{txn.title}</T>
      <T style={{ fontSize: 40, fontWeight: '800', letterSpacing: -1 }} tone={txn.amount > 0 ? 'positive' : 'text'}>
        {formatMoney(txn.amount, { plus: true })}
      </T>
      <Panel>
        <Row first label="Date" value={date.toLocaleDateString('en-US', { dateStyle: 'long' })} />
        <Row label="Time" value={date.toLocaleTimeString('en-US', { timeStyle: 'short' })} />
        <Row label="Account" value={getAccount(bank, txn.accountId).name} />
        <Row label="Category" value={txn.category} />
        {txn.note ? <Row label="Note" value={txn.note} /> : null}
      </Panel>
      <T v="small" tone="muted">Made-up transaction in a demo app. This isn’t proof of payment.</T>
    </Screen>
  );
}
