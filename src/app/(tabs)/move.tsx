import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Keyboard, Platform, StyleSheet, TextInput, View } from 'react-native';

import { Button, Choices, Panel, Row, Screen, T } from '@/components/ui';
import {
  CONTACTS, destinationName, formatMoney, getAccount, parseAmount, validateMove,
  type AccountId, type Move,
} from '@/lib/bank';
import { useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';

type Kind = 'account' | 'contact';

export default function MoveScreen() {
  const { bank, move } = useStore();
  const { c } = useTheme();
  const [step, setStep] = useState<'form' | 'review' | 'done'>('form');
  const [kind, setKind] = useState<Kind>('account');
  const [from, setFrom] = useState<AccountId>('checking');
  const [toAccount, setToAccount] = useState<AccountId>('savings');
  const [toContact, setToContact] = useState<string | null>(null);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  const draft: Move = {
    from,
    to: kind === 'account' ? { kind, id: toAccount } : { kind, id: toContact ?? '' },
    amount: parseAmount(amount) ?? 0,
    note,
  };

  const chooseFrom = (id: AccountId) => {
    setFrom(id);
    if (toAccount === id) setToAccount(id === 'checking' ? 'savings' : 'checking');
  };

  const review = () => {
    Keyboard.dismiss();
    const problem = validateMove(bank, draft);
    setError(problem);
    if (!problem) setStep('review');
  };

  const confirm = () => {
    if (step !== 'review') return;
    try {
      move(draft);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'That didn’t work. Try again.');
      setStep('form');
      return;
    }
    if (Platform.OS === 'ios') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setStep('done');
  };

  const startOver = () => {
    setAmount('');
    setNote('');
    setError(null);
    setStep('form');
  };

  if (step !== 'form') {
    const done = step === 'done';
    return (
      <Screen title={done ? 'Demo transfer done' : 'Check the details'}>
        <T style={s.big}>{formatMoney(draft.amount)}</T>
        <Panel>
          <Row first label="From" value={getAccount(bank, from).name} />
          <Row label="To" value={destinationName(bank, draft.to)} />
          {note.trim() ? <Row label="Note" value={note.trim()} /> : null}
          {done ? <Row label={`${getAccount(bank, from).name} now`} value={formatMoney(getAccount(bank, from).balance)} /> : null}
        </Panel>
        <T v="small" tone="muted">
          {done ? 'Pretend money only. Nothing was sent, and this isn’t proof of payment.' : 'This only changes balances inside the demo.'}
        </T>
        {done
          ? <Button label="Make another" onPress={startOver} />
          : <>
              <Button label={kind === 'account' ? 'Transfer' : 'Send'} onPress={confirm} />
              <Button label="Edit" kind="quiet" onPress={() => setStep('form')} />
            </>}
      </Screen>
    );
  }

  const input = [s.input, { backgroundColor: c.surface, color: c.text, borderColor: c.line }];
  const option = (id: AccountId) => {
    const a = getAccount(bank, id);
    return { value: id, label: a.name, detail: formatMoney(a.balance) };
  };
  const sources: AccountId[] = ['checking', 'savings'];
  const targets: AccountId[] = ['checking', 'savings', 'credit'];

  return (
    <Screen title="Move money">
      <Choices<Kind>
        label="Where to"
        value={kind}
        onChange={(k) => { setKind(k); setError(null); }}
        options={[{ value: 'account', label: 'My accounts' }, { value: 'contact', label: 'Someone else' }]}
      />
      <Choices label="From" value={from} onChange={chooseFrom} options={sources.map(option)} />
      {kind === 'account'
        ? <Choices label="To" value={toAccount} onChange={setToAccount} options={targets.filter((id) => id !== from).map(option)} />
        : <Choices label="To (made-up people)" value={toContact} onChange={setToContact} options={CONTACTS.map((p) => ({ value: p.id, label: p.name }))} />}
      <View style={{ gap: 8 }}>
        <T v="small" tone="muted">Amount in dollars</T>
        <TextInput
          value={amount}
          onChangeText={(text) => { setAmount(text); setError(null); }}
          placeholder="0.00"
          placeholderTextColor={c.muted}
          keyboardType="decimal-pad"
          accessibilityLabel="Amount in dollars"
          style={[input, { fontSize: 28, fontWeight: '700', height: 60 }]}
        />
      </View>
      <View style={{ gap: 8 }}>
        <T v="small" tone="muted">Note (optional)</T>
        <TextInput value={note} onChangeText={setNote} maxLength={60} accessibilityLabel="Note" style={input} />
      </View>
      {error ? <T tone="accent" accessibilityRole="alert">{error}</T> : null}
      <Button label="Review" onPress={review} />
    </Screen>
  );
}

const s = StyleSheet.create({
  big: { fontSize: 44, fontWeight: '800', letterSpacing: -1 },
  input: { height: 50, borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, fontSize: 16 },
});
