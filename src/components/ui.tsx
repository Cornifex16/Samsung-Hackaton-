import React, { useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';

import { cardShadow, colors, fontStyles, fonts, radii, softShadow } from '../theme';
import type { MatchBreakdown, MatchTone } from '../types';
import { formatCLP, initialsOf } from '../lib/format';

export type IconName = ComponentProps<typeof Feather>['name'];
type TextVariant = keyof typeof fontStyles;

const webCursor = Platform.OS === 'web' ? ({ cursor: 'pointer' } as unknown as ViewStyle) : null;

export interface AppTextProps extends TextProps {
  variant?: TextVariant;
  color?: string;
  align?: TextStyle['textAlign'];
  children?: ReactNode;
}

export function AppText({ variant = 'body', color, align, style, children, ...rest }: AppTextProps) {
  return (
    <Text
      {...rest}
      style={[
        fontStyles[variant],
        color ? { color } : null,
        align ? { textAlign: align } : null,
        style,
      ]}
    >
      {children}
    </Text>
  );
}

// ---------------------------------------------------------------------------
// Button
// ---------------------------------------------------------------------------

export type ButtonVariant =
  | 'primary'
  | 'dark'
  | 'lime'
  | 'coral'
  | 'outline'
  | 'ghost'
  | 'soft'
  | 'success';

export interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  icon?: IconName;
  iconPosition?: 'left' | 'right';
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
}

const buttonVariantStyles: Record<ButtonVariant, { box: ViewStyle; text: string; icon: string }> = {
  primary: { box: { backgroundColor: colors.green, borderColor: colors.green }, text: colors.surface, icon: colors.lime },
  dark: { box: { backgroundColor: colors.ink, borderColor: colors.ink }, text: colors.white, icon: colors.lime },
  lime: { box: { backgroundColor: colors.lime, borderColor: '#C7E15E' }, text: colors.ink, icon: colors.ink },
  coral: { box: { backgroundColor: colors.coral, borderColor: colors.coral }, text: colors.ink, icon: colors.ink },
  outline: { box: { backgroundColor: 'transparent', borderColor: colors.lineStrong }, text: colors.ink, icon: colors.ink },
  ghost: { box: { backgroundColor: 'transparent', borderColor: 'transparent' }, text: colors.ink, icon: colors.green },
  soft: { box: { backgroundColor: colors.surface, borderColor: colors.line }, text: colors.ink, icon: colors.green },
  success: { box: { backgroundColor: colors.successSoft, borderColor: '#B7DCC6' }, text: colors.success, icon: colors.success },
};

const buttonSizeStyles = {
  sm: { box: { paddingVertical: 8, paddingHorizontal: 13, minHeight: 38, gap: 6 }, font: 12.5, icon: 14 },
  md: { box: { paddingVertical: 11, paddingHorizontal: 18, minHeight: 46, gap: 8 }, font: 13.5, icon: 16 },
  lg: { box: { paddingVertical: 14, paddingHorizontal: 24, minHeight: 52, gap: 9 }, font: 15, icon: 18 },
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'right',
  disabled = false,
  fullWidth = false,
  style,
  textStyle,
  accessibilityLabel,
}: ButtonProps) {
  const palette = buttonVariantStyles[variant];
  const sizing = buttonSizeStyles[size];
  const iconNode = icon ? <Feather name={icon} size={sizing.icon} color={palette.icon} /> : null;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.buttonBase,
        sizing.box,
        palette.box,
        fullWidth && { width: '100%' },
        webCursor,
        pressed && !disabled && { opacity: 0.88, transform: [{ scale: 0.985 }] },
        disabled && { opacity: 0.48 },
        style,
      ]}
    >
      {iconNode && iconPosition === 'left' ? iconNode : null}
      <AppText
        style={[
          fontStyles.button,
          { color: palette.text, fontSize: sizing.font, lineHeight: sizing.font + 5 },
          textStyle,
        ]}
        numberOfLines={1}
      >
        {label}
      </AppText>
      {iconNode && iconPosition === 'right' ? iconNode : null}
    </Pressable>
  );
}

export interface TextLinkProps {
  label: string;
  onPress: () => void;
  icon?: IconName;
  iconPosition?: 'left' | 'right';
  color?: string;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export function TextLink({ label, onPress, icon, iconPosition = 'right', color = colors.green, style, textStyle }: TextLinkProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start' }, webCursor, pressed && { opacity: 0.65 }, style]}
    >
      {icon && iconPosition === 'left' ? <Feather name={icon} size={14} color={color} /> : null}
      <AppText style={[{ fontFamily: fonts.bold, fontSize: 13, lineHeight: 18, color }, textStyle]}>{label}</AppText>
      {icon && iconPosition === 'right' ? <Feather name={icon} size={14} color={color} /> : null}
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Pill
// ---------------------------------------------------------------------------

export type PillTone =
  | 'neutral'
  | 'lime'
  | 'coral'
  | 'green'
  | 'sky'
  | 'dark'
  | 'warning'
  | 'success'
  | 'danger'
  | 'outline';

const pillTones: Record<PillTone, { bg: string; fg: string; border: string }> = {
  neutral: { bg: colors.bgAlt, fg: colors.inkSoft, border: colors.bgAlt },
  lime: { bg: colors.limeSoft, fg: '#3D560B', border: '#DDEBB4' },
  coral: { bg: colors.coralSoft, fg: '#8A321E', border: '#FFD2C4' },
  green: { bg: colors.greenSoft, fg: colors.greenDark, border: '#CFE3D9' },
  sky: { bg: colors.skySoft, fg: colors.skyDark, border: '#CFE3F7' },
  dark: { bg: colors.ink, fg: colors.surface, border: colors.ink },
  warning: { bg: colors.amberSoft, fg: '#7A4A08', border: '#F2DDB8' },
  success: { bg: colors.successSoft, fg: colors.success, border: '#C5E3D3' },
  danger: { bg: colors.dangerSoft, fg: colors.danger, border: '#F5C9C3' },
  outline: { bg: 'transparent', fg: colors.inkSoft, border: colors.lineStrong },
};

export interface PillProps {
  label: string;
  tone?: PillTone;
  icon?: IconName;
  size?: 'sm' | 'md';
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export function Pill({ label, tone = 'neutral', icon, size = 'sm', style, textStyle }: PillProps) {
  const palette = pillTones[tone];
  return (
    <View
      style={[
        styles.pillBase,
        size === 'sm' ? { paddingVertical: 4, paddingHorizontal: 9, gap: 4 } : { paddingVertical: 6, paddingHorizontal: 12, gap: 5 },
        { backgroundColor: palette.bg, borderColor: palette.border },
        style,
      ]}
    >
      {icon ? <Feather name={icon} size={size === 'sm' ? 11 : 13} color={palette.fg} /> : null}
      <AppText
        style={[
          {
            fontFamily: fonts.semibold,
            fontSize: size === 'sm' ? 11.5 : 12.5,
            lineHeight: size === 'sm' ? 16 : 18,
            color: palette.fg,
          },
          textStyle,
        ]}
        numberOfLines={1}
      >
        {label}
      </AppText>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Chip (selección)
// ---------------------------------------------------------------------------

export interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: IconName;
  accent?: 'lime' | 'coral' | 'green';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
}

export function Chip({ label, selected = false, onPress, icon, accent = 'green', disabled = false, style, compact = false }: ChipProps) {
  const accentCheck = accent === 'coral' ? colors.coral : accent === 'lime' ? colors.lime : '#9BE3BE';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || !onPress}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled: disabled || !onPress }}
      style={({ pressed }) => [
        styles.chipBase,
        compact && { paddingVertical: 7, paddingHorizontal: 11 },
        selected ? { backgroundColor: colors.ink, borderColor: colors.ink } : { backgroundColor: colors.surface, borderColor: colors.line },
        webCursor,
        pressed && !disabled && { opacity: 0.85 },
        disabled && { opacity: 0.45 },
        style,
      ]}
    >
      {selected ? (
        <Feather name="check" size={compact ? 12 : 13} color={accentCheck} />
      ) : icon ? (
        <Feather name={icon} size={compact ? 12 : 13} color={colors.muted} />
      ) : null}
      <AppText
        style={{
          fontFamily: selected ? fonts.bold : fonts.medium,
          fontSize: compact ? 12.5 : 13.5,
          lineHeight: compact ? 17 : 19,
          color: selected ? colors.white : colors.inkSoft,
        }}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

export interface OptionCardProps {
  label: string;
  description?: string;
  selected?: boolean;
  onPress?: () => void;
  accent?: 'lime' | 'coral' | 'green';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Tarjeta seleccionable con título y descripción, usada para prioridades y sellos de la PYME. */
export function OptionCard({ label, description, selected = false, onPress, accent = 'green', disabled = false, style }: OptionCardProps) {
  const accentColor = accent === 'coral' ? colors.coral : colors.green;
  const accentSoft = accent === 'coral' ? colors.coralTint : colors.greenSoft;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || !onPress}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled: disabled || !onPress }}
      style={({ pressed }) => [
        {
          flexGrow: 1,
          flexBasis: '45%',
          minWidth: 185,
          flexDirection: 'row',
          alignItems: 'flex-start',
          gap: 9,
          paddingVertical: 10,
          paddingHorizontal: 12,
          borderRadius: 14,
          borderWidth: 1.5,
          borderColor: selected ? accentColor : colors.line,
          backgroundColor: selected ? accentSoft : colors.surface,
        },
        webCursor,
        pressed && !disabled && { opacity: 0.85 },
        disabled && { opacity: 0.45 },
        style,
      ]}
    >
      <View
        style={{
          width: 18,
          height: 18,
          borderRadius: 9,
          borderWidth: 1.5,
          borderColor: selected ? accentColor : colors.lineStrong,
          backgroundColor: selected ? accentColor : 'transparent',
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: 1,
        }}
      >
        {selected ? <Feather name="check" size={11} color={colors.white} /> : null}
      </View>
      <View style={{ flex: 1, gap: 1 }}>
        <AppText style={{ fontFamily: fonts.semibold, fontSize: 13, lineHeight: 18, color: colors.ink }}>{label}</AppText>
        {description ? (
          <AppText style={{ fontFamily: fonts.body, fontSize: 11.5, lineHeight: 16, color: colors.muted }}>{description}</AppText>
        ) : null}
      </View>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Form fields
// ---------------------------------------------------------------------------

export interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function Field({ label, hint, error, required = false, children, style }: FieldProps) {
  return (
    <View style={[{ gap: 7 }, style]}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4, flexWrap: 'wrap' }}>
        <AppText variant="label">{label}</AppText>
        {required ? <AppText style={{ fontFamily: fonts.bold, fontSize: 13, color: colors.coralDark }}>*</AppText> : null}
        {hint ? (
          <AppText variant="small" color={colors.muted} style={{ flexShrink: 1 }}>
            {hint}
          </AppText>
        ) : null}
      </View>
      {children}
      {error ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
          <Feather name="alert-circle" size={13} color={colors.danger} />
          <AppText variant="small" color={colors.danger} style={{ flex: 1 }}>
            {error}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

export interface InputProps extends TextInputProps {
  invalid?: boolean;
  multiline?: boolean;
}

export function Input({ invalid = false, multiline = false, style, onFocus, onBlur, ...rest }: InputProps) {
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      {...rest}
      multiline={multiline}
      placeholderTextColor="#938F84"
      selectionColor={colors.green}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
      style={[
        styles.input,
        multiline && styles.inputMultiline,
        focused && { borderColor: colors.green, backgroundColor: colors.white },
        invalid && { borderColor: colors.danger, backgroundColor: '#FFF9F8' },
        Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null,
        style,
      ]}
    />
  );
}

export interface SalaryInputProps {
  value: number;
  onChange: (value: number) => void;
  accent?: 'green' | 'coral';
  min?: number;
  max?: number;
  step?: number;
  invalid?: boolean;
  accessibilityLabel?: string;
}

/**
 * Entrada flexible de renta en pesos chilenos.
 * Permite escribir cualquier monto líquido mensual y ajustarlo con ±paso,
 * sin rangos ni tiers predefinidos.
 */
export function SalaryInput({
  value,
  onChange,
  accent = 'green',
  min = 100000,
  max = 10000000,
  step = 10000,
  invalid = false,
  accessibilityLabel = 'Monto de renta en pesos chilenos',
}: SalaryInputProps) {
  const [focused, setFocused] = useState(false);
  const accentColor = accent === 'coral' ? colors.coralDark : colors.green;
  const accentSoft = accent === 'coral' ? colors.coralTint : colors.limeSoft;
  const shown = value > 0 ? formatCLP(value).replace('$', '') : '';
  const clamp = (next: number) => Math.max(min, Math.min(max, Math.round(next)));
  const handleText = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 9);
    if (!digits) {
      onChange(0);
      return;
    }
    onChange(clamp(Number(digits)));
  };
  const adjust = (direction: 1 | -1) => {
    const base = value > 0 ? value : min;
    onChange(clamp(base + direction * step));
  };

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Pressable
        onPress={() => adjust(-1)}
        accessibilityRole="button"
        accessibilityLabel={`Bajar renta en ${formatCLP(step)}`}
        style={({ pressed }) => [
          { width: 44, height: 48, borderRadius: radii.sm, borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
          webCursor,
          pressed && { opacity: 0.65 },
        ]}
      >
        <Feather name="minus" size={16} color={colors.ink} />
      </Pressable>
      <View
        style={{
          flex: 1,
          minWidth: 0,
          minHeight: 48,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 4,
          paddingHorizontal: 13,
          borderRadius: radii.sm,
          borderWidth: 1.5,
          borderColor: invalid ? colors.danger : focused ? accentColor : colors.line,
          backgroundColor: invalid ? '#FFF9F8' : focused ? (accent === 'coral' ? colors.white : '#FBFEF0') : colors.surface,
        }}
      >
        <AppText style={{ fontFamily: fonts.bold, fontSize: 16, lineHeight: 20, color: colors.ink }}>$</AppText>
        <TextInput
          value={shown}
          onChangeText={handleText}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            if (value > 0) onChange(clamp(value));
          }}
          placeholder="700.000"
          placeholderTextColor="#938F84"
          keyboardType="number-pad"
          selectionColor={accentColor}
          maxLength={11}
          accessibilityLabel={accessibilityLabel}
          style={[
            {
              flex: 1,
              minWidth: 0,
              fontFamily: fonts.semibold,
              fontSize: 16,
              lineHeight: 21,
              color: colors.ink,
              paddingVertical: 10,
              paddingHorizontal: 0,
              backgroundColor: 'transparent',
              borderWidth: 0,
            },
            Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null,
          ]}
        />
        <AppText style={{ fontFamily: fonts.medium, fontSize: 11, lineHeight: 15, color: colors.muted }}>CLP/mes</AppText>
      </View>
      <Pressable
        onPress={() => adjust(1)}
        accessibilityRole="button"
        accessibilityLabel={`Subir renta en ${formatCLP(step)}`}
        style={({ pressed }) => [
          { width: 44, height: 48, borderRadius: radii.sm, borderWidth: 1.5, borderColor: accent === 'coral' ? colors.coral : colors.line, backgroundColor: accent === 'coral' ? accentSoft : accentSoft, alignItems: 'center', justifyContent: 'center' },
          webCursor,
          pressed && { opacity: 0.65 },
        ]}
      >
        <Feather name="plus" size={16} color={accent === 'coral' ? accentColor : colors.ink} />
      </Pressable>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Card & structural bits
// ---------------------------------------------------------------------------

export interface CardProps {
  children: ReactNode;
  tone?: 'surface' | 'paper' | 'green' | 'lime' | 'coral' | 'dark';
  elevated?: boolean;
  padding?: number;
  style?: StyleProp<ViewStyle>;
}

const cardTones: Record<NonNullable<CardProps['tone']>, { bg: string; border: string }> = {
  surface: { bg: colors.surface, border: colors.line },
  paper: { bg: colors.bgAlt, border: colors.bgAlt },
  green: { bg: colors.green, border: colors.green },
  lime: { bg: colors.limeSoft, border: '#DDEBB4' },
  coral: { bg: colors.coralTint, border: '#FFD9CD' },
  dark: { bg: colors.ink, border: colors.ink },
};

export function Card({ children, tone = 'surface', elevated = false, padding = 24, style }: CardProps) {
  const palette = cardTones[tone];
  return (
    <View
      style={[
        { backgroundColor: palette.bg, borderColor: palette.border, borderRadius: radii.lg, borderWidth: 1, padding },
        elevated && cardShadow,
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[{ height: 1, backgroundColor: colors.line }, style]} />;
}

export function StepProgress({ current, total, accent = 'green' }: { current: number; total: number; accent?: 'green' | 'coral' | 'lime' }) {
  const activeColor = accent === 'coral' ? colors.coral : accent === 'lime' ? colors.lime : colors.green;
  return (
    <View style={{ flexDirection: 'row', gap: 6 }} accessibilityLabel={`Paso ${current + 1} de ${total}`}>
      {Array.from({ length: total }).map((_, index) => (
        <View
          key={index}
          style={{
            flex: 1,
            height: 5,
            borderRadius: radii.pill,
            backgroundColor: index <= current ? activeColor : colors.bgDeep,
          }}
        />
      ))}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Monogram
// ---------------------------------------------------------------------------

const MONOGRAM_PALETTES: [string, string][] = [
  ['#E1EFE8', '#0F4C3A'],
  ['#FFE6DD', '#9A361F'],
  ['#E7F2FC', '#24527A'],
  ['#FBF0D8', '#84520B'],
  ['#ECE7F8', '#523287'],
  ['#E0F0F1', '#175D67'],
  ['#F6E6EC', '#8B2F59'],
];

export function Monogram({
  name,
  seed,
  size = 48,
  kind = 'company',
}: {
  name: string;
  seed?: string;
  size?: number;
  kind?: 'company' | 'person';
}) {
  const source = seed ?? name;
  let hash = 0;
  for (let i = 0; i < source.length; i += 1) hash = (hash * 31 + source.charCodeAt(i)) % 9973;
  const [bg, fg] = MONOGRAM_PALETTES[hash % MONOGRAM_PALETTES.length];
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: kind === 'person' ? size / 2 : Math.round(size * 0.3),
        backgroundColor: bg,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: 'rgba(19,37,31,0.06)',
        flexShrink: 0,
      }}
    >
      <AppText style={{ fontFamily: fonts.extrabold, fontSize: Math.round(size * 0.32), lineHeight: Math.round(size * 0.4), color: fg, letterSpacing: -0.4 }}>
        {initialsOf(name)}
      </AppText>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Score & match bars
// ---------------------------------------------------------------------------

const scoreTones: Record<MatchTone, { ring: string; bg: string; text: string }> = {
  strong: { ring: colors.green, bg: colors.greenSoft, text: colors.greenDark },
  good: { ring: '#86A31E', bg: colors.limeSoft, text: '#3B520B' },
  partial: { ring: '#C48222', bg: colors.amberSoft, text: '#7A4A08' },
  low: { ring: colors.lineStrong, bg: colors.bgAlt, text: colors.inkSoft },
};

export function toneColors(tone: MatchTone) {
  return scoreTones[tone];
}

export function ScoreBadge({ score, tone, size = 74 }: { score: number; tone: MatchTone; size?: number }) {
  const palette = scoreTones[tone];
  return (
    <View
      accessibilityLabel={`${score} por ciento de afinidad`}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: Math.max(4, Math.round(size * 0.065)),
        borderColor: palette.ring,
        backgroundColor: palette.bg,
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
        <AppText style={{ fontFamily: fonts.extrabold, fontSize: Math.round(size * 0.3), lineHeight: Math.round(size * 0.34), color: palette.text, letterSpacing: -0.8 }}>
          {score}
        </AppText>
        <AppText style={{ fontFamily: fonts.bold, fontSize: Math.round(size * 0.16), lineHeight: Math.round(size * 0.24), color: palette.text, marginBottom: Math.round(size * 0.025) }}>
          %
        </AppText>
      </View>
    </View>
  );
}

const BREAKDOWN_META: { key: keyof MatchBreakdown; label: string }[] = [
  { key: 'skills', label: 'Habilidades' },
  { key: 'evidence', label: 'Logros y evidencia' },
  { key: 'conditions', label: 'Condiciones' },
  { key: 'interests', label: 'Intereses y cultura' },
];

export function MatchBars({
  breakdown,
  accent = 'talent',
  style,
}: {
  breakdown: MatchBreakdown;
  accent?: 'talent' | 'company';
  style?: StyleProp<ViewStyle>;
}) {
  const fill = accent === 'company' ? '#D96143' : colors.green;
  return (
    <View style={[{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 18, rowGap: 12 }, style]}>
      {BREAKDOWN_META.map((item) => {
        const value = breakdown[item.key];
        return (
          <View key={item.key} style={{ flexGrow: 1, flexBasis: '42%', minWidth: 112, gap: 5 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <AppText style={{ fontFamily: fonts.medium, fontSize: 11.5, lineHeight: 15, color: colors.muted }} numberOfLines={1}>
                {item.label}
              </AppText>
              <AppText style={{ fontFamily: fonts.bold, fontSize: 11.5, lineHeight: 15, color: colors.ink }}>{value}%</AppText>
            </View>
            <View style={{ height: 6, borderRadius: radii.pill, backgroundColor: '#ECE6D9', overflow: 'hidden' }}>
              <View style={{ width: `${Math.max(3, value)}%`, height: '100%', borderRadius: radii.pill, backgroundColor: fill }} />
            </View>
          </View>
        );
      })}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Notice / Empty / Loading
// ---------------------------------------------------------------------------

export type NoticeTone = 'info' | 'success' | 'warning' | 'danger' | 'lime' | 'coral';

const noticeTones: Record<NoticeTone, { bg: string; border: string; fg: string; icon: IconName }> = {
  info: { bg: colors.skySoft, border: '#CFE3F7', fg: colors.skyDark, icon: 'info' },
  success: { bg: colors.successSoft, border: '#C5E3D3', fg: colors.success, icon: 'check-circle' },
  warning: { bg: colors.amberSoft, border: '#F2DDB8', fg: '#7A4A08', icon: 'alert-triangle' },
  danger: { bg: colors.dangerSoft, border: '#F5C9C3', fg: colors.danger, icon: 'alert-circle' },
  lime: { bg: colors.limeSoft, border: '#DDEBB4', fg: '#3D560B', icon: 'zap' },
  coral: { bg: colors.coralSoft, border: '#FFD2C4', fg: '#8A321E', icon: 'heart' },
};

export function Notice({
  tone = 'info',
  title,
  children,
  icon,
  style,
}: {
  tone?: NoticeTone;
  title?: string;
  children?: ReactNode;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
}) {
  const palette = noticeTones[tone];
  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'flex-start',
          gap: 10,
          backgroundColor: palette.bg,
          borderColor: palette.border,
          borderWidth: 1,
          borderRadius: radii.md,
          paddingVertical: 12,
          paddingHorizontal: 14,
        },
        style,
      ]}
    >
      <Feather name={icon ?? palette.icon} size={17} color={palette.fg} style={{ marginTop: 2 }} />
      <View style={{ flex: 1, gap: 2 }}>
        {title ? (
          <AppText style={{ fontFamily: fonts.bold, fontSize: 13, lineHeight: 19, color: palette.fg }}>{title}</AppText>
        ) : null}
        {typeof children === 'string' ? (
          <AppText variant="small" style={{ color: palette.fg }}>
            {children}
          </AppText>
        ) : (
          children
        )}
      </View>
    </View>
  );
}

export function EmptyState({
  icon = 'inbox',
  title,
  body,
  actionLabel,
  onAction,
  accent = 'green',
}: {
  icon?: IconName;
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
  accent?: 'green' | 'coral';
}) {
  return (
    <View style={{ alignItems: 'center', paddingVertical: 28, paddingHorizontal: 16, gap: 10 }}>
      <View
        style={{
          width: 52,
          height: 52,
          borderRadius: 26,
          backgroundColor: accent === 'coral' ? colors.coralSoft : colors.greenSoft,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Feather name={icon} size={23} color={accent === 'coral' ? colors.coralDark : colors.green} />
      </View>
      <AppText variant="h4" align="center">
        {title}
      </AppText>
      <AppText variant="small" align="center" color={colors.muted} style={{ maxWidth: 380 }}>
        {body}
      </AppText>
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} variant={accent === 'coral' ? 'coral' : 'primary'} size="sm" style={{ marginTop: 4 }} />
      ) : null}
    </View>
  );
}

export function LoadingBlock({ label = 'Cargando…' }: { label?: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 32 }}>
      <ActivityIndicator size="small" color={colors.green} />
      <AppText variant="small" color={colors.muted}>
        {label}
      </AppText>
    </View>
  );
}

/** Tarjeta de dato numérico para el hero y el home. */
export function StatCard({
  value,
  label,
  note,
  tone = 'surface',
}: {
  value: string;
  label: string;
  note?: string;
  tone?: 'surface' | 'lime' | 'coral' | 'green';
}) {
  const isDark = tone === 'green';
  const bg = tone === 'lime' ? colors.lime : tone === 'coral' ? colors.coral : tone === 'green' ? colors.green : colors.surface;
  const fg = isDark ? colors.surface : colors.ink;
  const sub = isDark ? '#CFE3D9' : tone === 'surface' ? colors.muted : colors.ink;
  return (
    <View
      style={{
        flex: 1,
        minWidth: 150,
        backgroundColor: bg,
        borderColor: tone === 'surface' ? colors.line : 'transparent',
        borderWidth: 1,
        borderRadius: radii.lg,
        padding: 18,
        gap: 4,
        ...(tone === 'surface' ? softShadow : {}),
      }}
    >
      <AppText style={{ fontFamily: fonts.display, fontSize: 34, lineHeight: 38, letterSpacing: -0.8, color: fg }}>{value}</AppText>
      <AppText style={{ fontFamily: fonts.semibold, fontSize: 13, lineHeight: 18, color: fg }}>{label}</AppText>
      {note ? (
        <AppText style={{ fontFamily: fonts.body, fontSize: 11.5, lineHeight: 16, color: sub }}>{note}</AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  buttonBase: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  pillBase: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  chipBase: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 9,
    paddingHorizontal: 13,
    borderRadius: radii.pill,
    borderWidth: 1.5,
  },
  input: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radii.sm,
    paddingHorizontal: 15,
    paddingVertical: 12,
    minHeight: 48,
  },
  inputMultiline: {
    minHeight: 118,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
});
