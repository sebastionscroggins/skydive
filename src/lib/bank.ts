// All money is integer cents. Everything here is made up and stays on the device.

export type AccountId = 'checking' | 'savings' | 'credit';
export type Category =
  | 'Groceries' | 'Eating out' | 'Transport' | 'Bills' | 'Shopping' | 'Fun'
  | 'People' | 'Income' | 'Transfer';

export type Account = { id: AccountId; name: string; last4: string; balance: number };
export type Txn = {
  id: string;
  accountId: AccountId;
  date: string;
  title: string;
  category: Category;
  amount: number; // negative = money out
  note?: string;
};
export type Contact = { id: string; name: string };
export type BankState = { accounts: Account[]; txns: Txn[]; cardFrozen: boolean };
export type Destination =
  | { kind: 'account'; id: AccountId }
  | { kind: 'contact'; id: string };
export type Move = { from: AccountId; to: Destination; amount: number; note?: string };

export const CONTACTS: Contact[] = [
  { id: 'ines', name: 'Ines Calloway' },
  { id: 'theo', name: 'Theo Marsh' },
  { id: 'priya', name: 'Priya Venn' },
  { id: 'otto', name: 'Otto Lindqvist' },
];

export function formatMoney(cents: number, opts: { plus?: boolean } = {}): string {
  const abs = Math.abs(cents);
  const whole = String(Math.floor(abs / 100)).replace(/\B(?=(\d{3})+$)/g, ',');
  const sign = cents < 0 ? '−' : opts.plus && cents > 0 ? '+' : '';
  return `${sign}$${whole}.${String(abs % 100).padStart(2, '0')}`;
}

/** Parses typed text into cents, or null if it isn't a valid amount. */
export function parseAmount(text: string): number | null {
  const match = /^(\d{0,7})(?:[.,](\d{0,2}))?$/.exec(text.trim());
  if (!match || (!match[1] && !match[2])) return null;
  return Number(match[1] || 0) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
}

export function getAccount(state: BankState, id: AccountId): Account {
  return state.accounts.find((a) => a.id === id)!;
}

export function destinationName(state: BankState, to: Destination): string {
  return to.kind === 'account'
    ? getAccount(state, to.id).name
    : CONTACTS.find((c) => c.id === to.id)?.name ?? 'Unknown';
}

/** Returns a message for the user, or null when the move is allowed. */
export function validateMove(state: BankState, move: Move): string | null {
  if (!Number.isInteger(move.amount) || move.amount <= 0) return 'Enter an amount above $0.00.';
  if (move.from === 'credit') return 'You can’t move money out of the credit card.';
  if (move.to.kind === 'account' && move.to.id === move.from) return 'Choose two different accounts.';
  if (move.to.kind === 'contact' && !CONTACTS.some((c) => c.id === move.to.id)) return 'Choose who to send to.';
  const from = getAccount(state, move.from);
  if (move.amount > from.balance) return `${from.name} only has ${formatMoney(from.balance)}.`;
  if (move.to.kind === 'account' && move.to.id === 'credit') {
    const owed = Math.max(0, -getAccount(state, 'credit').balance);
    if (move.amount > owed) return `You only owe ${formatMoney(owed)} on the card.`;
  }
  return null;
}

export function applyMove(state: BankState, move: Move, now: Date): BankState {
  const problem = validateMove(state, move);
  if (problem) throw new Error(problem);
  const { from, to, amount } = move;
  const base = { date: now.toISOString(), note: move.note?.trim() || undefined };
  const n = state.txns.length;
  const added: Txn[] = [{
    ...base,
    id: `m${n}`,
    accountId: from,
    title: to.kind === 'account' ? `To ${destinationName(state, to)}` : destinationName(state, to),
    category: to.kind === 'account' ? 'Transfer' : 'People',
    amount: -amount,
  }];
  if (to.kind === 'account') {
    added.push({
      ...base,
      id: `m${n + 1}`,
      accountId: to.id,
      title: `From ${getAccount(state, from).name}`,
      category: 'Transfer',
      amount,
    });
  }
  return {
    ...state,
    txns: [...added, ...state.txns],
    accounts: state.accounts.map((a) => ({
      ...a,
      balance: added.reduce((sum, t) => (t.accountId === a.id ? sum + t.amount : sum), a.balance),
    })),
  };
}

export function dayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

export function dayLabel(date: Date, now: Date): string {
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  if (dayKey(date) === dayKey(now)) return 'Today';
  if (dayKey(date) === dayKey(yesterday)) return 'Yesterday';
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

export function groupByDay(txns: Txn[], now: Date): { title: string; key: string; data: Txn[] }[] {
  const groups: { title: string; key: string; data: Txn[] }[] = [];
  for (const t of txns) {
    const date = new Date(t.date);
    const key = dayKey(date);
    const last = groups[groups.length - 1];
    if (last?.key === key) last.data.push(t);
    else groups.push({ key, title: dayLabel(date, now), data: [t] });
  }
  return groups;
}

export function searchTxns(txns: Txn[], query: string): Txn[] {
  const q = query.trim().toLowerCase();
  if (!q) return txns;
  return txns.filter((t) =>
    [t.title, t.category, t.note ?? '', formatMoney(t.amount)].some((s) => s.toLowerCase().includes(q)));
}

/** Money out per category for one calendar month, biggest first. Transfers aren't spending. */
export function spendingByCategory(txns: Txn[], year: number, month: number) {
  const totals = new Map<Category, number>();
  for (const t of txns) {
    const d = new Date(t.date);
    if (t.amount >= 0 || t.category === 'Transfer') continue;
    if (d.getFullYear() !== year || d.getMonth() !== month) continue;
    totals.set(t.category, (totals.get(t.category) ?? 0) - t.amount);
  }
  return [...totals].map(([category, total]) => ({ category, total })).sort((a, b) => b.total - a.total);
}

type Recurring = [title: string, category: Category, account: AccountId, cents: number, days: number[]];

// Invented merchants, by day of the month.
const RECURRING: Recurring[] = [
  ['Lark & Loom payroll', 'Income', 'checking', 214_500, [1, 15]],
  ['Maple Court rent', 'Bills', 'checking', -138_000, [2]],
  ['Brightwire Electric', 'Bills', 'checking', -7_418, [9]],
  ['Hummingbird Mobile', 'Bills', 'checking', -3_500, [12]],
  ['Green Basket Market', 'Groceries', 'credit', -6_284, [3, 10, 17, 24]],
  ['Corner Pantry', 'Groceries', 'checking', -1_847, [6, 20, 27]],
  ['Paper Crane Noodles', 'Eating out', 'credit', -2_365, [4, 13, 22]],
  ['Second Sip Coffee', 'Eating out', 'credit', -575, [2, 5, 8, 11, 16, 19, 23, 26]],
  ['CityLoop Transit', 'Transport', 'checking', -2_000, [1, 11, 21]],
  ['Pebble Bikes', 'Transport', 'credit', -640, [7, 18, 25]],
  ['Fern & Thread', 'Shopping', 'credit', -5_890, [14]],
  ['Halfmoon Books', 'Shopping', 'credit', -2_412, [21]],
  ['Orbit Cinema', 'Fun', 'credit', -1_650, [8, 28]],
  ['Drop Zone day pass', 'Fun', 'checking', -8_900, [19]],
  ['Savings interest', 'Income', 'savings', 1_126, [1]],
];

/** Two full past months plus this month so far. */
export function createDemoState(now: Date): BankState {
  const txns: Txn[] = [];
  for (let back = 0; back <= 2; back++) {
    for (const [r, [title, category, accountId, cents, days]] of RECURRING.entries()) {
      for (const day of days) {
        const date = new Date(now.getFullYear(), now.getMonth() - back, day, 8 + (r % 12), (day * 7) % 60);
        if (date > now) continue;
        // Vary everyday spending a little so months differ; bills and pay stay fixed.
        const varies = category !== 'Bills' && category !== 'Income';
        const amount = varies ? Math.round(cents * (1 + ((day * 13 + back * 29) % 31 - 15) / 100)) : cents;
        txns.push({ id: `s${back}-${r}-${day}`, accountId, date: date.toISOString(), title, category, amount });
      }
    }
  }
  txns.sort((a, b) => b.date.localeCompare(a.date));
  return {
    accounts: [
      { id: 'checking', name: 'Checking', last4: '0000', balance: 284_316 },
      { id: 'savings', name: 'Savings', last4: '0001', balance: 1_245_090 },
      { id: 'credit', name: 'Credit card', last4: '0002', balance: -41_277 },
    ],
    txns,
    cardFrozen: false,
  };
}
