import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Switch, View } from 'react-native';

import { Panel, Row, Screen, T } from '@/components/ui';
import { formatMoney, getAccount } from '@/lib/bank';
import { useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function CardScreen() {
  const { bank, setFrozen } = useStore();
  const { c } = useTheme();
  const frozen = bank.cardFrozen;
  const card = getAccount(bank, 'credit');
  return (
    <Screen title="Card">
      <View style={[s.card, { backgroundColor: c.hero, opacity: frozen ? 0.55 : 1 }]}>
        <View style={s.line}>
          <T v="heading" tone="onHero">Skydive Bank</T>
          <Ionicons name={frozen ? 'snow' : 'umbrella'} size={26} color="#FF8A4C" />
        </View>
        <T tone="onHero" style={s.number}>0000 0000 0000 {card.last4}</T>
        <View style={s.line}>
          <T v="small" tone="onHeroMuted">Demo Cardholder</T>
          <T v="small" tone="onHeroMuted">Expires 00/00</T>
        </View>
      </View>
      <Panel>
        <View style={[s.line, { paddingVertical: 12 }]}>
          <View style={{ flex: 1 }}>
            <T v="strong">Freeze card</T>
            <T v="small" tone="muted">{frozen ? 'Frozen. Turn off to use it again.' : 'Pause the card if you misplace it.'}</T>
          </View>
          <Switch
            value={frozen}
            onValueChange={setFrozen}
            accessibilityLabel="Freeze card"
            trackColor={{ true: c.accent, false: c.sunken }}
          />
        </View>
      </Panel>
      <Panel>
        <Row first label="You owe" value={formatMoney(Math.max(0, -card.balance))} />
        <Row label="Status" value={frozen ? 'Frozen' : 'Active'} />
      </Panel>
      <T v="small" tone="muted">The number is all zeros on purpose. It can’t be used to pay for anything.</T>
    </Screen>
  );
}

const s = StyleSheet.create({
  card: { borderRadius: 20, padding: 22, aspectRatio: 1.586, justifyContent: 'space-between' },
  line: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  number: { fontSize: 21, fontWeight: '600', letterSpacing: 1.5 },
});
