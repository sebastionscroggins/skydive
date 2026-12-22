import { Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { SectionList, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DemoBadge, T, TxnRow } from '@/components/ui';
import { formatMoney, groupByDay, searchTxns } from '@/lib/bank';
import { useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function AccountScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { bank } = useStore();
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const account = bank.accounts.find((a) => a.id === id);
  const sections = useMemo(
    () => groupByDay(searchTxns(bank.txns.filter((t) => t.accountId === id), query), new Date()),
    [bank.txns, id, query],
  );
  if (!account) return <T style={{ padding: 24 }}>That account doesn’t exist.</T>;

  return (
    <>
      <Stack.Screen options={{ title: account.name }} />
      <SectionList
        sections={sections}
        keyExtractor={(t) => t.id}
        stickySectionHeadersEnabled={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={[s.list, { paddingBottom: insets.bottom + 32 }]}
        ListHeaderComponent={
          <View style={{ gap: 14 }}>
            <DemoBadge />
            <View>
              <T tone="muted">{account.id === 'credit' ? 'Card balance' : 'Available'}</T>
              <T style={s.balance}>{formatMoney(account.balance)}</T>
            </View>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search transactions"
              placeholderTextColor={c.muted}
              accessibilityLabel="Search transactions"
              autoCorrect={false}
              clearButtonMode="while-editing"
              style={[s.search, { backgroundColor: c.surface, color: c.text, borderColor: c.line }]}
            />
          </View>
        }
        ListEmptyComponent={
          <T tone="muted" style={{ paddingTop: 24 }}>
            {query ? `Nothing matches “${query}”.` : 'No transactions yet.'}
          </T>
        }
        renderSectionHeader={({ section }) => <T v="small" tone="muted" style={s.day}>{section.title}</T>}
        renderItem={({ item, index }) => <TxnRow txn={item} first={index === 0} />}
      />
    </>
  );
}

const s = StyleSheet.create({
  list: { paddingHorizontal: 20, paddingTop: 16, width: '100%', maxWidth: 640, alignSelf: 'center' },
  balance: { fontSize: 36, fontWeight: '800', letterSpacing: -0.8 },
  search: { height: 46, borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, fontSize: 16 },
  day: { marginTop: 22, fontWeight: '700' },
});
