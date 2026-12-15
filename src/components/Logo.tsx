import React from 'react';
import { View, StyleSheet } from 'react-native';

import { colors, fonts } from '../theme';
import { AppText } from './ui';

/** Marca de PegaPyme: maletín de trabajo en lima con punto coral sobre verde. */
export function LogoMark({ size = 38 }: { size?: number }) {
  const handleWidth = Math.round(size * 0.218);
  const handleHeight = Math.round(size * 0.156);
  const handleTop = Math.round(size * 0.319);
  const handleLeft = Math.round(size * 0.341);
  const handleBorder = Math.max(1.5, size * 0.048);

  const bodyLeft = Math.round(size * 0.2024);
  const bodyTop = Math.round(size * 0.438);
  const bodyWidth = Math.round(size * 0.496);
  const bodyHeight = Math.round(size * 0.372);
  const dividerTop = Math.round(bodyHeight * 0.34);
  const dividerHeight = Math.max(1, bodyHeight * 0.075);

  const dotSize = Math.round(size * 0.186);
  const dotLeft = Math.round(size * 0.624);
  const dotTop = Math.round(size * 0.19);

  return (
    <View
      style={[
        styles.mark,
        { width: size, height: size, borderRadius: Math.round(size * 0.3) },
      ]}
    >
      <View
        style={{
          position: 'absolute',
          left: handleLeft,
          top: handleTop,
          width: handleWidth,
          height: handleHeight,
          borderWidth: handleBorder,
          borderColor: colors.lime,
          borderRadius: Math.round(size * 0.065),
        }}
      />
      <View
        style={{
          position: 'absolute',
          left: bodyLeft,
          top: bodyTop,
          width: bodyWidth,
          height: bodyHeight,
          borderRadius: Math.round(size * 0.074),
          backgroundColor: colors.lime,
          overflow: 'hidden',
        }}
      >
        <View
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: dividerTop,
            height: dividerHeight,
            backgroundColor: colors.green,
          }}
        />
      </View>
      <View
        style={{
          position: 'absolute',
          left: dotLeft,
          top: dotTop,
          width: dotSize,
          height: dotSize,
          borderRadius: dotSize,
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
        Pega
      </AppText>
      <AppText style={{ fontFamily: fonts.display, fontSize: size, lineHeight: size * 1.15, letterSpacing: -0.6, color: light ? colors.lime : colors.green }}>
        Pyme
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
