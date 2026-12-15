import React from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { colors, layout, radii } from '../theme';
import { useResponsive } from '../hooks/useResponsive';
import type { View as AppView } from '../types';
import { LogoMark, Wordmark } from './Logo';
import { AppText, Pill } from './ui';

interface HeaderProps {
  view: AppView;
  onNavigate: (view: AppView) => void;
}

const webCursor = Platform.OS === 'web' ? ({ cursor: 'pointer' } as const) : null;

export function Header({ view, onNavigate }: HeaderProps) {
  const { isMobile, isTablet, width, gutter, isCompact } = useResponsive();

  return (
    <View style={styles.headerOuter}>
      <View
        style={[
          styles.headerInner,
          { paddingHorizontal: gutter, maxWidth: layout.maxWidth, height: isMobile ? 62 : layout.headerHeight },
        ]}
      >
        <Pressable
          onPress={() => onNavigate('home')}
          accessibilityRole="button"
          accessibilityLabel="PrimerPega, ir al inicio"
          style={({ pressed }) => [styles.brand, webCursor, pressed && { opacity: 0.8 }]}
        >
          <LogoMark size={isMobile ? 34 : 38} />
          {(!isCompact || !isMobile) ? <Wordmark size={isMobile ? 21 : 24} /> : null}
        </Pressable>

        {isMobile ? (
          <View style={styles.mobileSwitch} accessibilityLabel="Elegir rol">
            <RoleButton
              label="Talento"
              icon="user"
              active={view === 'talent'}
              accent="lime"
              onPress={() => onNavigate('talent')}
            />
            <RoleButton
              label="PYME"
              icon="briefcase"
              active={view === 'company'}
              accent="coral"
              onPress={() => onNavigate('company')}
            />
          </View>
        ) : (
          <>
            <View style={styles.navPill} accessibilityLabel="Navegación principal">
              <NavItem label="Inicio" icon="home" active={view === 'home'} onPress={() => onNavigate('home')} />
              <NavItem
                label={isTablet ? 'Talento' : 'Soy talento'}
                icon="user"
                active={view === 'talent'}
                accent="lime"
                onPress={() => onNavigate('talent')}
              />
              <NavItem
                label={isTablet ? 'PYME' : 'Soy PYME'}
                icon="briefcase"
                active={view === 'company'}
                accent="coral"
                onPress={() => onNavigate('company')}
              />
            </View>

            {width >= 1040 ? (
              <View style={styles.headerRight}>
                <Pill label="Prototipo SIC 2026" tone="outline" icon="cpu" size="md" />
              </View>
            ) : (
              <View style={{ width: 38 }} />
            )}
          </>
        )}
      </View>
    </View>
  );
}

function NavItem({
  label,
  icon,
  active,
  onPress,
  accent = 'lime',
}: {
  label: string;
  icon: React.ComponentProps<typeof Feather>['name'];
  active: boolean;
  onPress: () => void;
  accent?: 'lime' | 'coral';
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [styles.navItem, active && styles.navItemActive, webCursor, pressed && { opacity: 0.82 }]}
    >
      <Feather name={icon} size={15} color={active ? (accent === 'coral' ? colors.coral : colors.lime) : colors.muted} />
      <AppText
        style={{
          fontFamily: active ? 'PlusJakartaSans_700Bold' : 'PlusJakartaSans_600SemiBold',
          fontSize: 13,
          lineHeight: 18,
          color: active ? colors.surface : colors.inkSoft,
        }}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

function RoleButton({
  label,
  icon,
  active,
  onPress,
  accent,
}: {
  label: string;
  icon: React.ComponentProps<typeof Feather>['name'];
  active: boolean;
  onPress: () => void;
  accent: 'lime' | 'coral';
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [styles.roleButton, active && styles.roleButtonActive, webCursor, pressed && { opacity: 0.82 }]}
    >
      <Feather name={icon} size={13} color={active ? (accent === 'coral' ? colors.coral : colors.lime) : colors.muted} />
      <AppText
        style={{
          fontFamily: active ? 'PlusJakartaSans_700Bold' : 'PlusJakartaSans_600SemiBold',
          fontSize: 12.5,
          lineHeight: 17,
          color: active ? colors.surface : colors.inkSoft,
        }}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  headerOuter: {
    backgroundColor: colors.bg,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    zIndex: 20,
  },
  headerInner: {
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    flexShrink: 0,
  },
  navPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgAlt,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 4,
    gap: 2,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: radii.pill,
    minHeight: 38,
  },
  navItemActive: {
    backgroundColor: colors.ink,
  },
  headerRight: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    minWidth: 170,
  },
  mobileSwitch: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgAlt,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 3,
    gap: 2,
  },
  roleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 8,
    paddingHorizontal: 11,
    borderRadius: radii.pill,
    minHeight: 38,
  },
  roleButtonActive: {
    backgroundColor: colors.ink,
  },
});
