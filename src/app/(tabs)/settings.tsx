import { useState } from 'react';
import { View } from 'react-native';

import { Button, Choices, Screen, T } from '@/components/ui';
import { useStore, type ThemeChoice } from '@/lib/store';

export default function SettingsScreen() {
  const { theme, setTheme, reset, lock } = useStore();
  const [resetStep, setResetStep] = useState<'idle' | 'asking' | 'done'>('idle');
  return (
    <Screen title="Settings">
      <Choices<ThemeChoice>
        label="Appearance"
        value={theme}
        onChange={setTheme}
        options={[{ value: 'system', label: 'Match iPhone' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]}
      />
      <View style={{ gap: 10 }}>
        <T v="heading">Demo data</T>
        <T tone="muted">
          {resetStep === 'done' ? 'Demo data reset.' : 'Put balances and transactions back to how they started.'}
        </T>
        {resetStep === 'asking'
          ? <>
              <Button label="Yes, erase my changes" onPress={() => { reset(); setResetStep('done'); }} />
              <Button label="Keep my changes" kind="quiet" onPress={() => setResetStep('idle')} />
            </>
          : <Button label="Reset demo data" kind="quiet" onPress={() => setResetStep('asking')} />}
      </View>
      <Button label="Lock app" kind="quiet" onPress={lock} />
      <T v="small" tone="muted">
        Skydive Bank is a made-up brand. The app has no bank behind it, makes no network requests of its own, and keeps its data on this device.
      </T>
    </Screen>
  );
}
