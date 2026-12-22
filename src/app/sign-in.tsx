import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import * as LocalAuthentication from 'expo-local-authentication';
import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DemoBadge, T } from '@/components/ui';
import { useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';

const LENGTH = 4;

export default function SignIn() {
  const { unlock } = useStore();
  const { c } = useTheme();
  // Only the number of digits is kept: any code works, so there's no reason to hold a real one.
  const [count, setCount] = useState(0);
  const [canUseBiometrics, setCanUseBiometrics] = useState(false);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    Promise.all([LocalAuthentication.hasHardwareAsync(), LocalAuthentication.isEnrolledAsync()])
      .then(([hardware, enrolled]) => setCanUseBiometrics(hardware && enrolled))
      .catch(() => setCanUseBiometrics(false));
  }, []);

  useEffect(() => {
    if (count < LENGTH) return;
    const timer = setTimeout(unlock, 150);
    return () => clearTimeout(timer);
  }, [count, unlock]);

  const press = () => {
    if (Platform.OS === 'ios') Haptics.selectionAsync().catch(() => {});
    setCount((n) => Math.min(LENGTH, n + 1));
  };

  const useBiometrics = async () => {
    try {
      const result = await LocalAuthentication.authenticateAsync({ promptMessage: 'Unlock Skydive Bank' });
      if (result.success) unlock();
    } catch {
      // The keypad is always there as a fallback.
    }
  };

  return (
    <SafeAreaView style={[s.page, { backgroundColor: c.bg }]}>
      <View style={s.top}>
        <View><DemoBadge /></View>
        <T v="title">Skydive Bank</T>
        <T tone="muted" style={{ textAlign: 'center' }}>Tap any 4 digits to open the demo.{'\n'}Don’t use a real passcode.</T>
        <View style={s.dots} accessible accessibilityLabel={`${count} of ${LENGTH} digits entered`}>
          {Array.from({ length: LENGTH }, (_, i) => (
            <View key={i} style={[s.dot, { borderColor: c.text }, i < count && { backgroundColor: c.text }]} />
          ))}
        </View>
      </View>
      <View style={s.pad}>
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => <Key key={d} label={d} onPress={press} />)}
        {canUseBiometrics
          ? <Key label="Unlock with Face ID or Touch ID" icon="scan-outline" onPress={useBiometrics} />
          : <View style={s.key} />}
        <Key label="0" onPress={press} />
        <Key label="Delete" icon="backspace-outline" onPress={() => setCount((n) => Math.max(0, n - 1))} />
      </View>
    </SafeAreaView>
  );
}

function Key({ label, icon, onPress }: {
  label: string; icon?: 'scan-outline' | 'backspace-outline'; onPress: () => void;
}) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [s.key, { backgroundColor: pressed ? c.sunken : icon ? 'transparent' : c.surface }]}>
      {icon ? <Ionicons name={icon} size={28} color={c.text} /> : <T style={{ fontSize: 28 }}>{label}</T>}
    </Pressable>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, alignItems: 'center', justifyContent: 'space-evenly' },
  top: { alignItems: 'center', gap: 14, paddingHorizontal: 24 },
  dots: { flexDirection: 'row', gap: 18, marginTop: 16 },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 1.5 },
  pad: { flexDirection: 'row', flexWrap: 'wrap', width: 276, gap: 18 },
  key: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center' },
});
