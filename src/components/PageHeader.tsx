import React, { type ReactNode } from 'react';
import { View } from 'react-native';

import { colors, fonts } from '../theme';
import { useResponsive } from '../hooks/useResponsive';
import { AppText, Pill, type IconName } from './ui';

export function PageHeader({
  accent,
  eyebrow,
  icon,
  title,
  subtitle,
  right,
}: {
  accent: 'talent' | 'company';
  eyebrow: string;
  icon: IconName;
  title: string;
  subtitle?: string;
  right?: ReactNode;
}) {
  const { isMobile } = useResponsive();
  const isCompany = accent === 'company';
  return (
    <View style={{ paddingTop: isMobile ? 22 : 34, gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <Pill label={eyebrow} tone={isCompany ? 'coral' : 'lime'} icon={icon} size="md" />
        {right ? <View>{right}</View> : null}
      </View>
      <AppText
        style={{
          fontFamily: fonts.display,
          fontSize: isMobile ? 31 : 42,
          lineHeight: isMobile ? 35 : 46,
          letterSpacing: isMobile ? -0.7 : -1,
          color: colors.ink,
          maxWidth: 860,
        }}
      >
        {title}
      </AppText>
      {subtitle ? (
        <AppText style={{ fontFamily: fonts.body, fontSize: isMobile ? 14.5 : 15.5, lineHeight: 24, color: colors.inkSoft, maxWidth: 680 }}>
          {subtitle}
        </AppText>
      ) : null}
    </View>
  );
}
