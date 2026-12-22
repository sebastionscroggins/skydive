import { useColorScheme } from 'react-native';

import { useStore } from './store';

// Navy at altitude, pale sky below, and the orange of a parachute canopy for actions.
const light = {
  bg: '#EAF2F7', surface: '#FFFFFF', sunken: '#D9E6EE', line: '#CFDDE6',
  text: '#10263A', muted: '#4F6678', accent: '#C2410C', onAccent: '#FFFFFF',
  positive: '#11704F', hero: '#12324D', onHero: '#FFFFFF', onHeroMuted: '#B4CDDF',
};
const dark: typeof light = {
  bg: '#0A1622', surface: '#132435', sunken: '#1D3347', line: '#25394C',
  text: '#EDF4F9', muted: '#9DB3C4', accent: '#FF8A4C', onAccent: '#2A1003',
  positive: '#5FD3A6', hero: '#1A4263', onHero: '#FFFFFF', onHeroMuted: '#B4CDDF',
};

export type Colors = typeof light;

export function useTheme(): { c: Colors; isDark: boolean } {
  const system = useColorScheme();
  const { theme } = useStore();
  const isDark = theme === 'system' ? system === 'dark' : theme === 'dark';
  return { c: isDark ? dark : light, isDark };
}
