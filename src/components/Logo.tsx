import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { colors, fonts } from '../theme';
import { AppText } from './ui';

export function LogoMark({ size = 38 }: { size?: number }) {
  return (
    <View
      style={[
        styles.mark,
        { width: size, height: size, borderRadius: Math.round(size * 0.3) },
      ]}
    >
      <Feather name="trending-up" size={Math.round(size * 0.52)} color={colors.lime} />
      <View
        style={{
          position: 'absolute',
          top: Math.round(size * 0.13),
          right: Math.round(size * 0.13),
          width: Math.round(size * 0.16),
          height: Math.round(size * 0.16),
          borderRadius: size,
          backgroundColor: colors.coral,
        }}
      />
    </View>
  );
}

export function Wordmark({ size = 24, light = false }: { size?: number; light?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
      <AppText style={{ fontFamily: fonts.display, fontSize: size, lineHeight: size * 1.15, letterSpacing: -0.6, color: light ? colors.surface : colors.ink }}>
        Primer
      </AppText>
      <AppText style={{ fontFamily: fonts.display, fontSize: size, lineHeight: size * 1.15, letterSpacing: -0.6, color: light ? colors.lime : colors.green }}>
        Pega
      </AppText>
      <View style={{ width: 5, height: 5, borderRadius: 5, backgroundColor: colors.coral, marginLeft: 2, marginBottom: 4 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  mark: {
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
});
