import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';

import type { IconName } from '@/components/ui';
import { useTheme } from '@/lib/theme';

const TABS: [name: string, title: string, icon: IconName][] = [
  ['index', 'Home', 'home'],
  ['move', 'Move', 'swap-horizontal'],
  ['card', 'Card', 'card'],
  ['spending', 'Spending', 'bar-chart'],
  ['settings', 'Settings', 'settings'],
];

export default function TabLayout() {
  const { c } = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.accent,
        tabBarInactiveTintColor: c.muted,
        tabBarStyle: { backgroundColor: c.surface, borderTopColor: c.line },
      }}>
      {TABS.map(([name, title, icon]) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{ title, tabBarIcon: ({ focused, size }) => <Ionicons name={icon} color={focused ? c.accent : c.muted} size={size} /> }}
        />
      ))}
    </Tabs>
  );
}
