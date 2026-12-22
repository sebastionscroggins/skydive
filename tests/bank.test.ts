import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  applyMove, createDemoState, formatMoney, getAccount, groupByDay, parseAmount,
  searchTxns, spendingByCategory, validateMove,
} from '../src/lib/bank.ts';

const now = new Date(2026, 4, 20, 22);
const state = createDemoState(now);
const total = (s: typeof state) => s.accounts.reduce((n, a) => n + a.balance, 0);

test('formats money', () => {
  assert.equal(formatMoney(123456789), '$1,234,567.89');
  assert.equal(formatMoney(-5), '−$0.05');
  assert.equal(formatMoney(100, { plus: true }), '+$1.00');
});

test('parses typed amounts exactly', () => {
  assert.equal(parseAmount('12.3'), 1230);
  assert.equal(parseAmount('12,34'), 1234);
  assert.equal(parseAmount('.5'), 50);
  assert.equal(parseAmount('0.29'), 29);
  for (const bad of ['', '.', '1.234', '-5', 'abc', '1.2.3']) assert.equal(parseAmount(bad), null, bad);
});

test('a transfer between accounts keeps the total and records both sides', () => {
  const next = applyMove(state, { from: 'checking', to: { kind: 'account', id: 'savings' }, amount: 5000 }, now);
  assert.equal(total(next), total(state));
  assert.equal(getAccount(next, 'savings').balance, getAccount(state, 'savings').balance + 5000);
  assert.equal(next.txns.length, state.txns.length + 2);
});

test('sending to a contact lowers the balance; ids stay unique', () => {
  let next = state;
  for (let i = 0; i < 3; i++) next = applyMove(next, { from: 'checking', to: { kind: 'contact', id: 'theo' }, amount: 100 }, now);
  next = applyMove(next, { from: 'savings', to: { kind: 'account', id: 'checking' }, amount: 100 }, now);
  assert.equal(total(next), total(state) - 300);
  assert.equal(new Set(next.txns.map((t) => t.id)).size, next.txns.length);
});

test('rejects moves that are not allowed', () => {
  const savings = { kind: 'account', id: 'savings' } as const;
  const balance = getAccount(state, 'checking').balance;
  assert.equal(validateMove(state, { from: 'checking', to: savings, amount: balance }), null);
  assert.match(validateMove(state, { from: 'checking', to: savings, amount: balance + 1 })!, /only has/);
  assert.match(validateMove(state, { from: 'savings', to: savings, amount: 1 })!, /different/);
  assert.match(validateMove(state, { from: 'checking', to: savings, amount: 0 })!, /above/);
  assert.match(validateMove(state, { from: 'credit', to: savings, amount: 1 })!, /credit card/);
  assert.match(validateMove(state, { from: 'savings', to: { kind: 'account', id: 'credit' }, amount: 41278 })!, /only owe/);
  assert.throws(() => applyMove(state, { from: 'checking', to: savings, amount: balance + 1 }, now));
});

test('demo history is never in the future and groups newest first', () => {
  assert.ok(state.txns.every((t) => new Date(t.date) <= now));
  const groups = groupByDay(state.txns, now);
  assert.equal(groups[0].title, 'Today');
  assert.equal(new Set(groups.map((g) => g.key)).size, groups.length);
});

test('spending ignores income and transfers', () => {
  const before = spendingByCategory(state.txns, 2026, 4);
  const next = applyMove(state, { from: 'checking', to: { kind: 'account', id: 'savings' }, amount: 5000 }, now);
  assert.deepEqual(spendingByCategory(next.txns, 2026, 4), before);
  assert.ok(before.length > 0 && !before.some((c) => c.category === 'Income'));
});

test('search matches title and category', () => {
  assert.ok(searchTxns(state.txns, 'COFFEE').every((t) => t.title === 'Second Sip Coffee'));
  assert.ok(searchTxns(state.txns, 'groceries').length > 0);
  assert.equal(searchTxns(state.txns, 'zzz').length, 0);
});
