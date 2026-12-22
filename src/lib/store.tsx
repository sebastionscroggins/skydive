import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { applyMove, createDemoState, type BankState, type Move } from './bank';

export type ThemeChoice = 'system' | 'light' | 'dark';
type Saved = { bank: BankState; theme: ThemeChoice };

type Store = Saved & {
  unlocked: boolean;
  unlock: () => void;
  lock: () => void;
  move: (move: Move) => void;
  setFrozen: (frozen: boolean) => void;
  setTheme: (theme: ThemeChoice) => void;
  reset: () => void;
};

const KEY = 'skydive-bank/v1';
const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<Saved | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  // Always the latest state, so two quick taps can't both spend the same balance.
  const latest = useRef<Saved | null>(null);

  const update = (next: Saved) => {
    latest.current = next;
    setSaved(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch((e) => console.warn('Could not save', e));
  };

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => (raw ? (JSON.parse(raw) as Saved) : null))
      .catch(() => null)
      .then((stored) => update(stored ?? { bank: createDemoState(new Date()), theme: 'system' }));
  }, []);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'background') setUnlocked(false);
    });
    return () => sub.remove();
  }, []);

  if (!saved) return null;
  const current = () => latest.current ?? saved;

  return (
    <StoreContext
      value={{
        ...saved,
        unlocked,
        unlock: () => setUnlocked(true),
        lock: () => setUnlocked(false),
        move: (m) => update({ ...current(), bank: applyMove(current().bank, m, new Date()) }),
        setFrozen: (cardFrozen) => update({ ...current(), bank: { ...current().bank, cardFrozen } }),
        setTheme: (theme) => update({ ...current(), theme }),
        reset: () => update({ ...current(), bank: createDemoState(new Date()) }),
      }}>
      {children}
    </StoreContext>
  );
}

export function useStore(): Store {
  const store = use(StoreContext);
  if (!store) throw new Error('useStore must be used inside StoreProvider');
  return store;
}
