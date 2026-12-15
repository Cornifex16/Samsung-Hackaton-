import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { colors, layout, radii } from '../theme';
import { useResponsive } from '../hooks/useResponsive';
import { useApp } from '../state/AppContext';
import type { View as AppView } from '../types';
import { Wordmark } from './Logo';
import { AppText } from './ui';

export function Footer({ onNavigate }: { onNavigate: (view: AppView) => void }) {
  const { isMobile, gutter } = useResponsive();
  const { resetAll } = useApp();
  const [confirming, setConfirming] = useState(false);

  const handleReset = async () => {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    setConfirming(false);
    await resetAll();
    onNavigate('home');
  };

  return (
    <View style={styles.outer}>
      <View style={[styles.inner, { paddingHorizontal: gutter, maxWidth: layout.maxWidth }]}>
        <View style={[styles.topRow, isMobile && { flexDirection: 'column', alignItems: 'flex-start', gap: 24 }]}>
          <View style={{ flex: 1.25, gap: 10, maxWidth: 430 }}>
            <Wordmark size={25} light />
            <AppText variant="small" style={{ color: '#C4D2CB', maxWidth: 380 }}>
              Talento joven y PYMES conectados con datos, no con corazonadas. Un prototipo para acercar el primer empleo en Chile.
            </AppText>
          </View>

          <View style={{ flex: 0.8, gap: 10, minWidth: 170 }}>
            <AppText variant="tiny" style={{ color: colors.lime }}>
              EXPLORAR
            </AppText>
            <FooterLink label="Inicio" onPress={() => onNavigate('home')} />
            <FooterLink label="Busco mi primera pega" onPress={() => onNavigate('talent')} />
            <FooterLink label="Quiero contratar talento" onPress={() => onNavigate('company')} />
          </View>

          <View style={{ flex: 1, gap: 10, maxWidth: 360 }}>
            <AppText variant="tiny" style={{ color: colors.lime }}>
              DATOS Y PRIVACIDAD
            </AppText>
            <View style={{ flexDirection: 'row', gap: 9, alignItems: 'flex-start' }}>
              <Feather name="shield" size={15} color={colors.lime} style={{ marginTop: 2 }} />
              <AppText variant="small" style={{ color: '#C4D2CB', flex: 1 }}>
                Perfiles, PYMES y contactos son ficticios. Lo que escribes se guarda solo en este dispositivo: sin cuentas, sin servidores y sin datos personales reales.
              </AppText>
            </View>
            <Pressable
              onPress={handleReset}
              accessibilityRole="button"
              style={({ pressed }) => [styles.resetButton, pressed && { opacity: 0.75 }]}
            >
              <Feather name="rotate-ccw" size={13} color={confirming ? colors.coral : '#C4D2CB'} />
              <AppText style={{ fontFamily: 'PlusJakartaSans_600SemiBold', fontSize: 12, lineHeight: 17, color: confirming ? colors.coral : '#C4D2CB' }}>
                {confirming ? '¿Borrar todo? Toca de nuevo para confirmar' : 'Borrar mis datos locales'}
              </AppText>
            </Pressable>
          </View>
        </View>

        <View style={styles.bottomRow}>
          <AppText style={styles.legalText}>© 2026 PrimerPega · Prototipo Hackathon Samsung Innovation Campus</AppText>
          <AppText style={styles.legalText}>Cifras de contexto: Kit del Jurado SIC 2026 (INE, jul–sep 2026)</AppText>
        </View>
      </View>
    </View>
  );
}

function FooterLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [{ alignSelf: 'flex-start' }, pressed && { opacity: 0.7 }]}>
      <AppText style={{ fontFamily: 'PlusJakartaSans_600SemiBold', fontSize: 13.5, lineHeight: 21, color: colors.surface }}>{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  outer: {
    backgroundColor: colors.ink,
    marginTop: 48,
  },
  inner: {
    width: '100%',
    alignSelf: 'center',
    paddingTop: 40,
    paddingBottom: 26,
    gap: 28,
  },
  topRow: {
    flexDirection: 'row',
    gap: 32,
    justifyContent: 'space-between',
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    marginTop: 2,
    paddingVertical: 4,
  },
  bottomRow: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.12)',
    paddingTop: 18,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
  },
  legalText: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 11.5,
    lineHeight: 17,
    color: '#93A69D',
  },
});
