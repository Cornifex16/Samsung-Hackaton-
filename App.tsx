import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import {
  Fraunces_600SemiBold,
  Fraunces_700Bold,
  Fraunces_700Bold_Italic,
} from '@expo-google-fonts/fraunces';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';

import { colors, fonts } from './src/theme';
import { AppProvider, useApp } from './src/state/AppContext';
import { Header } from './src/components/Header';
import { LogoMark, Wordmark } from './src/components/Logo';
import { HomeScreen } from './src/screens/HomeScreen';
import { TalentScreen } from './src/screens/TalentScreen';
import { CompanyScreen } from './src/screens/CompanyScreen';
import type { View as AppView } from './src/types';

const WEB_CSS = `
  html, body, #root { height: 100%; margin: 0; }
  body {
    overflow: hidden;
    background-color: ${colors.bg};
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    -webkit-tap-highlight-color: transparent;
  }
  * { box-sizing: border-box; }
  ::selection { background: ${colors.lime}; color: ${colors.ink}; }
  [role="button"] { -webkit-tap-highlight-color: transparent; }
  :focus-visible { outline: 2px solid ${colors.green} !important; outline-offset: 2px; }
  textarea { resize: none; }
  ::-webkit-scrollbar { width: 10px; height: 10px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: #CFC7B6; border-radius: 999px; border: 3px solid ${colors.bg}; }
  ::-webkit-scrollbar-thumb:hover { background: #B4AA96; }
`;

function injectWebStyles() {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return;
  if (document.getElementById('primerpega-web-styles')) return;
  const style = document.createElement('style');
  style.id = 'primerpega-web-styles';
  style.textContent = WEB_CSS;
  document.head.appendChild(style);
}

function LoadingSplash() {
  return (
    <View style={styles.splash}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <LogoMark size={48} />
        <Wordmark size={30} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
        <ActivityIndicator size="small" color={colors.green} />
        <Text style={{ color: colors.inkSoft, fontSize: 13 }}>Preparando tu primer match…</Text>
      </View>
    </View>
  );
}

function AppShell() {
  const [fontsLoaded, fontError] = useFonts({
    Fraunces_600SemiBold,
    Fraunces_700Bold,
    Fraunces_700Bold_Italic,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });
  const { hydrated } = useApp();
  const [view, setView] = useState<AppView>('home');

  useEffect(() => {
    injectWebStyles();
  }, []);

  const ready = (fontsLoaded || Boolean(fontError)) && hydrated;
  if (!ready) return <LoadingSplash />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StatusBar style="dark" />
      <Header view={view} onNavigate={setView} />
      <View style={{ flex: 1, minHeight: 0 }}>
        {view === 'home' ? <HomeScreen onNavigate={setView} /> : null}
        {view === 'talent' ? <TalentScreen onNavigate={setView} /> : null}
        {view === 'company' ? <CompanyScreen onNavigate={setView} /> : null}
      </View>
    </View>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
});
