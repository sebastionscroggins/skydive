import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { StoreProvider, useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function RootLayout() {
  return (
    <StoreProvider>
      <Navigation />
    </StoreProvider>
  );
}

function Navigation() {
  const { unlocked } = useStore();
  const { c, isDark } = useTheme();
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: c.bg },
          headerTintColor: c.text,
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: c.bg },
        }}>
        <Stack.Protected guard={!unlocked}>
          <Stack.Screen name="sign-in" options={{ headerShown: false, animation: 'fade' }} />
        </Stack.Protected>
        <Stack.Protected guard={unlocked}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Home' }} />
          <Stack.Screen name="account/[id]" options={{ title: 'Account' }} />
          <Stack.Screen name="transaction/[id]" options={{ title: 'Transaction' }} />
        </Stack.Protected>
      </Stack>
    </>
  );
}
