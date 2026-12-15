import React, { useEffect, useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { colors, fonts, layout, radii, softShadow } from '../theme';
import { useResponsive } from '../hooks/useResponsive';
import type { View as AppView } from '../types';
import { SYNTHETIC_COMPANIES, SYNTHETIC_TALENTS } from '../data/synthetic';
import { computeMatch } from '../lib/matching';
import { formatCLP } from '../lib/format';
import { Footer } from '../components/Footer';
import {
  AppText,
  Button,
  Card,
  Divider,
  MatchBars,
  Monogram,
  Pill,
  ScoreBadge,
  StatCard,
  type IconName,
} from '../components/ui';

interface HomeScreenProps {
  onNavigate: (view: AppView) => void;
}

const heroCompany = SYNTHETIC_COMPANIES[0];
const heroTalent = SYNTHETIC_TALENTS[0];
const heroMatch = computeMatch(heroCompany, heroTalent);

const WEIGHTS = [
  {
    label: 'Habilidades',
    value: 45,
    color: colors.lime,
    description: 'Coincidencia directa, habilidades relacionadas y las detectadas en el texto de la necesidad.',
  },
  {
    label: 'Logros y evidencia',
    value: 20,
    color: colors.coral,
    description: 'Qué tan concreto, medible y relevante es lo que la persona ha hecho, venga de un título, un proyecto propio o un pololo.',
  },
  {
    label: 'Condiciones',
    value: 20,
    color: '#9CCBF5',
    description: 'Modalidad, comuna, jornada, disponibilidad y renta objetivo flexible.',
  },
  {
    label: 'Intereses y cultura',
    value: 15,
    color: '#F2D184',
    description: 'Área de interés y prioridades que se comparten con el sello de la PYME.',
  },
];

const STEPS = [
  {
    number: '01',
    title: 'Cada lado cuenta lo suyo',
    body: 'El talento puede empezar sin habilidades ni logros declarados. La PYME describe su necesidad, condiciones y apertura a principiantes.',
  },
  {
    number: '02',
    title: 'El motor cruza los datos',
    body: 'Analizamos el texto libre, las habilidades, la evidencia y las condiciones. Cada afinidad se pondera y se explica.',
  },
  {
    number: '03',
    title: 'La conversación es directa',
    body: 'Ambos pueden abrir WhatsApp o correo con un mensaje preparado. El envío ocurre en la aplicación externa; aquí se conserva solo el intento local.',
  },
];

const PORTALS: {
  key: 'talent' | 'company';
  eyebrow: string;
  title: string;
  body: string;
  bullets: string[];
  cta: string;
  icon: IconName;
  iconColor: string;
  bg: string;
  border: string;
  checkBg: string;
  checkColor: string;
}[] = [
  {
    key: 'talent',
    eyebrow: 'PARA JÓVENES',
    title: 'Busco mi primera pega',
    body: 'Puedes empezar desde cero, sin título, práctica, habilidades ni logros declarados, y descubrir oportunidades abiertas a principiantes.',
    bullets: [
      'Si quieres, añade habilidades y ejemplos de proyectos, autoaprendizaje, trabajos informales, voluntariado o cuidados.',
      'Explora todas las PYMES por afinidad actual o filtra las abiertas desde cero.',
      'Define tu renta objetivo con el monto que quieras y habla directo por WhatsApp o correo, sin postulaciones.',
    ],
    cta: 'Explorar como talento',
    icon: 'user',
    iconColor: colors.lime,
    bg: '#EEF8CE',
    border: '#D6E6A2',
    checkBg: colors.green,
    checkColor: colors.lime,
  },
  {
    key: 'company',
    eyebrow: 'PARA PYMES',
    title: 'Quiero contratar talento joven',
    body: 'Describe qué necesitas resolver y cómo es tu equipo. Puedes considerar a personas que aún no han añadido evidencia.',
    bullets: [
      'Registra tu necesidad, habilidades requeridas, condiciones y lo que ofrece tu PYME.',
      'Ve perfiles ordenados por afinidad actual, incluso si no declaran habilidades o logros.',
      'Ofrece una renta flexible y habla directo con candidatos por WhatsApp o correo, sin filtrar currículums a ciegas.',
    ],
    cta: 'Explorar como PYME',
    icon: 'briefcase',
    iconColor: colors.coral,
    bg: colors.coralTint,
    border: '#FFD2C4',
    checkBg: colors.coralDark,
    checkColor: colors.white,
  },
];

export function HomeScreen({ onNavigate }: HomeScreenProps) {
  const { isMobile, isTablet, isDesktop, width, gutter } = useResponsive();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, []);

  return (
    <ScrollView
      ref={scrollRef}
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ flexGrow: 1 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={{ width: '100%', maxWidth: layout.maxWidth, alignSelf: 'center', paddingHorizontal: gutter, flex: 1 }}>
        {/* HERO */}
        <View style={[styles.hero, { flexDirection: isDesktop ? 'row' : 'column', paddingTop: isMobile ? 26 : 44, paddingBottom: isMobile ? 30 : 46 }]}>
          <View style={{ flex: 1.06, gap: isMobile ? 18 : 22 }}>
            <View style={styles.heroBadge}>
              <View style={{ width: 7, height: 7, borderRadius: 7, backgroundColor: colors.green }} />
              <AppText variant="tiny" style={{ color: colors.inkSoft }}>
                EMPLEABILIDAD JUVENIL · CHILE 2026
              </AppText>
            </View>

            <AppText
              style={{
                fontFamily: fonts.display,
                fontSize: isMobile ? 40 : isTablet ? 52 : 62,
                lineHeight: isMobile ? 44 : isTablet ? 56 : 66,
                letterSpacing: isMobile ? -1.1 : -1.8,
                color: colors.ink,
              }}
            >
              La primera pega no se adivina.{' '}
              <AppText
                style={{
                  fontFamily: fonts.displayItalic,
                  fontSize: isMobile ? 40 : isTablet ? 52 : 62,
                  lineHeight: isMobile ? 45 : isTablet ? 57 : 67,
                  letterSpacing: isMobile ? -1.1 : -1.8,
                  color: colors.green,
                }}
              >
                Se encuentra con datos.
              </AppText>
            </AppText>

            <AppText style={{ fontFamily: fonts.body, fontSize: isMobile ? 15.5 : 17, lineHeight: isMobile ? 25 : 28, color: colors.inkSoft, maxWidth: 560 }}>
              Puedes empezar desde cero. PrimerPega muestra oportunidades abiertas a principiantes y explica la afinidad actual con cada PYME, sin convertirla en una medida de potencial.
            </AppText>

            <View style={{ flexDirection: isMobile ? 'column' : 'row', gap: 10, alignItems: isMobile ? 'stretch' : 'center', marginTop: 2 }}>
              <Button
                label="Buscar mi primera pega"
                icon="arrow-right"
                variant="primary"
                size="lg"
                fullWidth={isMobile}
                onPress={() => onNavigate('talent')}
              />
              <Button
                label="Soy PYME, quiero contratar"
                icon="briefcase"
                iconPosition="left"
                variant="outline"
                size="lg"
                fullWidth={isMobile}
                onPress={() => onNavigate('company')}
              />
            </View>

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, rowGap: 6, marginTop: 2 }}>
              <TrustNote icon="shield" text="100% local y explicable" />
              <TrustNote icon="cpu" text="Datos sintéticos" />
              <TrustNote icon="clock" text="Listo en 2 minutos" />
            </View>
          </View>

          <HeroPreview isMobile={isMobile} isDesktop={isDesktop} />
        </View>

        {/* STATS */}
        <View style={{ flexDirection: isMobile ? 'column' : 'row', gap: 14 }}>
          <StatCard
            value="24,4%"
            label="tasa de desocupación juvenil (15–24 años)"
            note="INE, trimestre jul–sep 2026. Citado en el Kit del Jurado SIC 2026."
          />
          <StatCard
            value="2,5×"
            label="la tasa de desocupación nacional"
            note="Los jóvenes enfrentan una barrera de entrada más alta que el promedio del país."
            tone="lime"
          />
          <StatCard
            value="48%"
            label="del empleo en Chile lo concentran las mipymes"
            note="Las PYMES son un actor estratégico para abrir oportunidades al primer empleo."
            tone="coral"
          />
        </View>

        {/* PORTALS */}
        <View style={{ marginTop: isMobile ? 46 : 76 }}>
          <SectionHeading
            isMobile={isMobile}
            eyebrow="DOS LADOS, UNA MISMA CONEXIÓN"
            title="Elige tu lado. El match lo hacemos juntos."
            subtitle="Talento y PYME completan cada uno su mitad. Mientras más concretos sean los datos, mejor es la conexión."
          />
          <View style={{ flexDirection: isDesktop ? 'row' : 'column', gap: 18, marginTop: 26 }}>
            {PORTALS.map((portal) => (
              <PortalCard key={portal.key} portal={portal} isMobile={isMobile} onPress={() => onNavigate(portal.key)} />
            ))}
          </View>
        </View>

        {/* HOW IT WORKS */}
        <View style={{ marginTop: isMobile ? 50 : 80 }}>
          <SectionHeading
            isMobile={isMobile}
            eyebrow="CÓMO FUNCIONA"
            title="Tres pasos. Cero letra chica."
            subtitle="Un flujo simple para probar en vivo de punta a punta: perfil, match y contacto directo."
          />
          <View style={{ flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? 18 : 22, marginTop: 28 }}>
            {STEPS.map((step, index) => (
              <View key={step.number} style={{ flex: 1, gap: 10, borderTopWidth: 2, borderTopColor: index === 0 ? colors.green : colors.lineStrong, paddingTop: 16 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <AppText style={{ fontFamily: fonts.display, fontSize: 40, lineHeight: 44, color: index === 0 ? colors.green : colors.ink, letterSpacing: -1 }}>
                    {step.number}
                  </AppText>
                  <Feather
                    name={index === 0 ? 'edit-3' : index === 1 ? 'git-merge' : 'message-circle'}
                    size={20}
                    color={colors.muted}
                  />
                </View>
                <AppText variant="h4">{step.title}</AppText>
                <AppText variant="body" color={colors.muted} style={{ fontSize: 14.5, lineHeight: 23 }}>
                  {step.body}
                </AppText>
              </View>
            ))}
          </View>
        </View>

        {/* EXPLAINABLE ENGINE */}
        <View style={[styles.engineBand, { marginTop: isMobile ? 50 : 80, padding: isMobile ? 22 : isTablet ? 30 : 42, flexDirection: isDesktop ? 'row' : 'column', gap: isMobile ? 24 : 36 }]}>
          <View pointerEvents="none" style={styles.engineCircle} />
          <View style={{ flex: 1.05, gap: 16, zIndex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Feather name="cpu" size={14} color={colors.lime} />
              <AppText variant="tiny" style={{ color: colors.lime }}>
                MOTOR DE AFINIDAD EXPLICABLE
              </AppText>
            </View>
            <AppText
              style={{
                fontFamily: fonts.display,
                fontSize: isMobile ? 31 : 40,
                lineHeight: isMobile ? 35 : 44,
                letterSpacing: isMobile ? -0.7 : -1,
                color: colors.surface,
              }}
            >
              Nada de cajas negras. Cada match tiene una explicación.
            </AppText>
            <AppText style={{ fontFamily: fonts.body, fontSize: 15.5, lineHeight: 25, color: '#C9D8D1', maxWidth: 500 }}>
              Usamos análisis de texto en español y un scoring ponderado para cruzar la necesidad de la PYME con las habilidades y la evidencia del talento, sin importar si viene de un título, un proyecto propio o un trabajo informal. Sin IA generativa, sin APIs externas y sin enviar datos a la nube.
            </AppText>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 2 }}>
              <DarkTag icon="file-text" label="Análisis de texto local" />
              <DarkTag icon="sliders" label="Scoring ponderado" />
              <DarkTag icon="message-square" label="Razones y brechas accionables" />
            </View>
            <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start', marginTop: 6, backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: radii.md, padding: 13, maxWidth: 500 }}>
              <Feather name="eye" size={16} color={colors.lime} style={{ marginTop: 2 }} />
              <AppText variant="small" style={{ color: '#DCE8E2', flex: 1 }}>
                Cada tarjeta muestra el desglose: habilidades, evidencia, condiciones e intereses. La persona y la PYME entienden qué acerca y qué falta.
              </AppText>
            </View>
          </View>

          <View style={{ flex: 0.95, zIndex: 1 }}>
            <Card style={{ padding: isMobile ? 18 : 24, borderRadius: 26 }} elevated>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <View>
                  <AppText variant="tiny">CÓMO SE REPARTE EL 100%</AppText>
                  <AppText variant="h4" style={{ marginTop: 2 }}>
                    Score de afinidad
                  </AppText>
                </View>
                <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: colors.greenSoft, alignItems: 'center', justifyContent: 'center' }}>
                  <Feather name="pie-chart" size={18} color={colors.green} />
                </View>
              </View>
              <View style={{ gap: 16 }}>
                {WEIGHTS.map((weight) => (
                  <WeightRow key={weight.label} {...weight} />
                ))}
              </View>
              <Divider style={{ marginVertical: 16 }} />
              <AppText variant="small" color={colors.muted}>
                Score final = suma ponderada de los cuatro componentes, en una escala de 0 a 100.
              </AppText>
            </Card>
          </View>
        </View>

        {/* VIABILITY & DATA */}
        <View style={{ marginTop: isMobile ? 46 : 74 }}>
          <Card elevated style={{ padding: isMobile ? 20 : 30, borderRadius: 30 }}>
            <View style={{ flexDirection: isDesktop ? 'row' : 'column', gap: isMobile ? 22 : 34 }}>
              <View style={{ flex: 1.05, gap: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Feather name="heart" size={14} color={colors.coralDark} />
                  <AppText variant="tiny" style={{ color: colors.coralDark }}>
                    VIABILIDAD Y CUIDADO DE DATOS
                  </AppText>
                </View>
                <AppText
                  style={{
                    fontFamily: fonts.display,
                    fontSize: isMobile ? 29 : 36,
                    lineHeight: isMobile ? 33 : 41,
                    letterSpacing: -0.8,
                    color: colors.ink,
                  }}
                >
                  Un prototipo honesto: datos ficticios, decisiones explicables.
                </AppText>
                <AppText variant="body" color={colors.inkSoft} style={{ fontSize: 15, lineHeight: 24 }}>
                  No prometemos contrataciones automáticas. Facilitamos el primer filtro: que una PYME vea evidencia concreta y que una persona que busca su primer empleo —con o sin título o práctica— entienda por qué encaja y qué puede reforzar.
                </AppText>
              </View>
              <View style={{ flex: 1, gap: 14 }}>
                <ViabilityItem
                  icon="shield"
                  title="Privacidad por diseño"
                  body="Los perfiles viven solo en este dispositivo con almacenamiento local. Sin cuentas, sin backend y sin datos personales reales."
                />
                <ViabilityItem
                  icon="database"
                  title="Datos sintéticos y documentados"
                  body="10 PYMES y 13 talentos ficticios, incluido un perfil desde cero. El README documenta el modelo y el motor."
                />
                <ViabilityItem
                  icon="trending-up"
                  title="Ruta para llevarlo a la realidad"
                  body="Un piloto con PYMES y programas de empleabilidad permitiría medir entrevistas y contrataciones. Sostenibilidad futura: suscripción PYME o alianzas con programas de empleabilidad."
                />
              </View>
            </View>
          </Card>
        </View>
      </View>

      <Footer onNavigate={onNavigate} />
    </ScrollView>
  );
}

// ---------------------------------------------------------------------------
// Hero preview
// ---------------------------------------------------------------------------

function TrustNote({ icon, text }: { icon: IconName; text: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Feather name={icon} size={14} color={colors.green} />
      <AppText style={{ fontFamily: fonts.semibold, fontSize: 12.5, lineHeight: 18, color: colors.inkSoft }}>{text}</AppText>
    </View>
  );
}

function HeroPreview({ isMobile, isDesktop }: { isMobile: boolean; isDesktop: boolean }) {
  const matched = heroMatch.matchedSkills.slice(0, 4);
  return (
    <View style={[styles.heroVisual, { flex: 0.94, marginTop: isMobile ? 4 : 0, minHeight: isDesktop ? 500 : isMobile ? 0 : 470 }]}>
      {isDesktop ? (
        <>
          <View pointerEvents="none" style={styles.heroLimeBlob} />
          <View pointerEvents="none" style={styles.heroCoralBlob} />
          <View pointerEvents="none" style={styles.heroRing} />
        </>
      ) : null}

      <View style={[styles.heroCard, { padding: isMobile ? 16 : 22, maxWidth: isDesktop ? 430 : 460 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.bgAlt, borderRadius: radii.pill, paddingVertical: 5, paddingHorizontal: 10 }}>
            <Feather name="zap" size={12} color={colors.green} />
            <AppText style={{ fontFamily: fonts.bold, fontSize: 10.5, lineHeight: 14, letterSpacing: 0.5, color: colors.green }}>MATCH EXPLICABLE</AppText>
          </View>
          <AppText style={{ fontFamily: fonts.medium, fontSize: 11.5, lineHeight: 16, color: colors.muted }}>Datos de ejemplo</AppText>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16 }}>
          <Monogram name={heroCompany.name} seed={heroCompany.id} size={46} />
          <View style={{ flex: 1, gap: 2 }}>
            <AppText variant="smallStrong" style={{ fontSize: 14 }} numberOfLines={1}>
              {heroCompany.name}
            </AppText>
            <AppText style={{ fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: colors.muted }} numberOfLines={1}>
              {heroCompany.sector} · {heroCompany.size}
            </AppText>
          </View>
          <ScoreBadge score={heroMatch.score} tone={heroMatch.tone} size={70} />
        </View>

        <View style={{ marginTop: 14, gap: 8 }}>
          <AppText style={{ fontFamily: fonts.displaySemi, fontSize: isMobile ? 23 : 26, lineHeight: isMobile ? 28 : 32, letterSpacing: -0.4, color: colors.ink }}>
            {heroCompany.roleTitle}
          </AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            <Pill label={heroCompany.modality} icon="map-pin" />
            <Pill label={heroCompany.journey} icon="clock" />
            <Pill label={formatCLP(heroCompany.salary)} icon="dollar-sign" />
          </View>
        </View>

        <Divider style={{ marginVertical: 15 }} />

        <AppText variant="tiny" style={{ marginBottom: 10 }}>
          ASÍ SE COMPONE LA AFINIDAD
        </AppText>
        <MatchBars breakdown={heroMatch.breakdown} accent="talent" />

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 15 }}>
          {matched.map((skill) => (
            <View
              key={skill}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.greenSoft, borderRadius: radii.pill, paddingVertical: 4, paddingHorizontal: 8 }}
            >
              <Feather name="check" size={10} color={colors.green} />
              <AppText style={{ fontFamily: fonts.semibold, fontSize: 11, lineHeight: 15, color: colors.greenDark }}>{skill}</AppText>
            </View>
          ))}
          {heroMatch.inferredSkills.length > 0 ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.skySoft, borderRadius: radii.pill, paddingVertical: 4, paddingHorizontal: 8 }}>
              <Feather name="search" size={10} color={colors.skyDark} />
              <AppText style={{ fontFamily: fonts.semibold, fontSize: 11, lineHeight: 15, color: colors.skyDark }}>
                +{heroMatch.inferredSkills.length} detectada{heroMatch.inferredSkills.length > 1 ? 's' : ''} en el texto
              </AppText>
            </View>
          ) : null}
        </View>

        {heroMatch.topAchievement ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9, backgroundColor: colors.limeSoft, borderRadius: 14, paddingVertical: 10, paddingHorizontal: 11, marginTop: 14 }}>
            <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: colors.lime, alignItems: 'center', justifyContent: 'center' }}>
              <Feather name="award" size={15} color={colors.ink} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText style={{ fontFamily: fonts.bold, fontSize: 10, lineHeight: 13, letterSpacing: 0.5, color: '#586D15' }}>EVIDENCIA DESTACADA</AppText>
              <AppText variant="smallStrong" style={{ fontSize: 12.5, lineHeight: 17 }} numberOfLines={2}>
                {heroMatch.topAchievement.title}
              </AppText>
            </View>
          </View>
        ) : null}

        <AppText style={{ fontFamily: fonts.body, fontSize: 11.5, lineHeight: 16, color: colors.muted, marginTop: 12 }}>
          Perfil de ejemplo: Camila R. → {heroCompany.name}
        </AppText>
      </View>

      {isDesktop ? (
        <>
          <View style={[styles.floatingBadge, { top: -12, right: -8, transform: [{ rotate: '3deg' }], backgroundColor: colors.ink, borderColor: colors.ink }]}>
            <Feather name="check-circle" size={14} color={colors.lime} />
            <AppText style={{ fontFamily: fonts.bold, fontSize: 12, lineHeight: 16, color: colors.surface }}>Sin título ni práctica</AppText>
          </View>
          <View style={[styles.floatingBadge, { bottom: -14, left: -18, transform: [{ rotate: '-2deg' }], backgroundColor: colors.surface, borderColor: colors.line }]}>
            <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: colors.coralSoft, alignItems: 'center', justifyContent: 'center' }}>
              <Feather name="arrow-up-right" size={12} color={colors.coralDark} />
            </View>
            <AppText style={{ fontFamily: fonts.bold, fontSize: 12, lineHeight: 16, color: colors.ink }}>Razones, brechas y siguiente paso</AppText>
          </View>
        </>
      ) : null}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Home sub-components
// ---------------------------------------------------------------------------

function SectionHeading({
  isMobile,
  eyebrow,
  title,
  subtitle,
  light = false,
}: {
  isMobile: boolean;
  eyebrow: string;
  title: string;
  subtitle?: string;
  light?: boolean;
}) {
  return (
    <View style={{ gap: 10, maxWidth: 720 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ width: 18, height: 2, backgroundColor: light ? colors.lime : colors.green }} />
        <AppText variant="tiny" style={{ color: light ? colors.lime : colors.green }}>
          {eyebrow}
        </AppText>
      </View>
      <AppText
        style={{
          fontFamily: fonts.display,
          fontSize: isMobile ? 31 : 41,
          lineHeight: isMobile ? 35 : 45,
          letterSpacing: isMobile ? -0.7 : -1,
          color: light ? colors.surface : colors.ink,
        }}
      >
        {title}
      </AppText>
      {subtitle ? (
        <AppText variant="body" color={light ? '#C9D8D1' : colors.muted} style={{ fontSize: isMobile ? 14.5 : 15.5, lineHeight: 24, maxWidth: 620 }}>
          {subtitle}
        </AppText>
      ) : null}
    </View>
  );
}

function PortalCard({
  portal,
  isMobile,
  onPress,
}: {
  portal: (typeof PORTALS)[number];
  isMobile: boolean;
  onPress: () => void;
}) {
  return (
    <View style={[styles.portalCard, { backgroundColor: portal.bg, borderColor: portal.border, padding: isMobile ? 22 : 30 }]}>
      <View style={{ gap: 18 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <View style={{ width: 50, height: 50, borderRadius: 17, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' }}>
            <Feather name={portal.icon} size={22} color={portal.iconColor} />
          </View>
          <Pill label={portal.eyebrow} tone="dark" />
        </View>

        <View style={{ gap: 9 }}>
          <AppText style={{ fontFamily: fonts.display, fontSize: isMobile ? 30 : 35, lineHeight: isMobile ? 34 : 40, letterSpacing: -0.8, color: colors.ink }}>
            {portal.title}
          </AppText>
          <AppText variant="body" color={colors.inkSoft} style={{ fontSize: 15, lineHeight: 24, maxWidth: 480 }}>
            {portal.body}
          </AppText>
        </View>

        <View style={{ gap: 10 }}>
          {portal.bullets.map((bullet) => (
            <View key={bullet} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 9 }}>
              <View style={{ width: 19, height: 19, borderRadius: 10, backgroundColor: portal.checkBg, alignItems: 'center', justifyContent: 'center', marginTop: 2 }}>
                <Feather name="check" size={11} color={portal.checkColor} />
              </View>
              <AppText style={{ flex: 1, fontFamily: fonts.body, fontSize: 13.5, lineHeight: 21, color: colors.inkSoft }}>{bullet}</AppText>
            </View>
          ))}
        </View>
      </View>

      <Button
        label={portal.cta}
        icon="arrow-right"
        variant="dark"
        size="lg"
        onPress={onPress}
        fullWidth={isMobile}
        style={{ marginTop: 24, alignSelf: isMobile ? 'stretch' : 'flex-start' }}
      />
    </View>
  );
}

function WeightRow({ label, value, color, description }: { label: string; value: number; color: string; description: string }) {
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <AppText variant="bodyStrong" style={{ fontSize: 14 }}>
          {label}
        </AppText>
        <AppText style={{ fontFamily: fonts.extrabold, fontSize: 15, lineHeight: 20, color: colors.ink }}>{value}%</AppText>
      </View>
      <View style={{ height: 8, borderRadius: radii.pill, backgroundColor: colors.bgAlt, overflow: 'hidden' }}>
        <View style={{ width: `${value}%`, height: '100%', borderRadius: radii.pill, backgroundColor: color }} />
      </View>
      <AppText style={{ fontFamily: fonts.body, fontSize: 12.5, lineHeight: 19, color: colors.muted }}>{description}</AppText>
    </View>
  );
}

function DarkTag({ icon, label }: { icon: IconName; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.09)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)', borderRadius: radii.pill, paddingVertical: 6, paddingHorizontal: 10 }}>
      <Feather name={icon} size={12} color={colors.lime} />
      <AppText style={{ fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16, color: '#E7F0EB' }}>{label}</AppText>
    </View>
  );
}

function ViabilityItem({ icon, title, body }: { icon: IconName; title: string; body: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 11 }}>
      <View style={{ width: 34, height: 34, borderRadius: 12, backgroundColor: colors.greenSoft, alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
        <Feather name={icon} size={16} color={colors.green} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <AppText variant="smallStrong" style={{ fontSize: 14, lineHeight: 20 }}>
          {title}
        </AppText>
        <AppText variant="small" color={colors.muted} style={{ lineHeight: 20 }}>
          {body}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 30,
    position: 'relative',
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    alignSelf: 'flex-start',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.pill,
    paddingVertical: 7,
    paddingHorizontal: 12,
  },
  heroVisual: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    alignSelf: 'center',
  },
  heroLimeBlob: {
    position: 'absolute',
    width: 330,
    height: 330,
    borderRadius: 165,
    backgroundColor: '#E6F2B6',
    top: -36,
    right: -26,
  },
  heroCoralBlob: {
    position: 'absolute',
    width: 118,
    height: 118,
    borderRadius: 59,
    backgroundColor: colors.coralSoft,
    bottom: -26,
    left: -6,
  },
  heroRing: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 2,
    borderColor: colors.green,
    opacity: 0.16,
    left: 0,
    top: 12,
  },
  heroCard: {
    width: '100%',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#E3DCCE',
    borderRadius: 28,
    ...softShadow,
    shadowOpacity: 0.1,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 14 },
    zIndex: 1,
  },
  floatingBadge: {
    position: 'absolute',
    zIndex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 9,
    paddingHorizontal: 12,
    ...softShadow,
  },
  engineBand: {
    backgroundColor: colors.green,
    borderRadius: 34,
    overflow: 'hidden',
    position: 'relative',
  },
  engineCircle: {
    position: 'absolute',
    width: 430,
    height: 430,
    borderRadius: 215,
    backgroundColor: 'rgba(217, 242, 122, 0.08)',
    top: -190,
    right: -150,
  },
  portalCard: {
    flex: 1,
    borderRadius: 30,
    borderWidth: 1,
    justifyContent: 'space-between',
  },
});
