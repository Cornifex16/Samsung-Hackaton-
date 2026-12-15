import React, { useMemo } from 'react';
import { View } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { colors, fonts, layout, radii } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';
import { getCompaniesForTalent, useApp } from '../../state/AppContext';
import { PageHeader } from '../../components/PageHeader';
import { CompanyMatchCard } from './CompanyMatchCard';
import { rankCompaniesForTalent } from '../../lib/matching';
import { skillLabel } from '../../data/catalog';
import { formatCLP, pluralize, timeAgoShort } from '../../lib/format';
import type { CompanyMatch, Connection, TalentProfile } from '../../types';
import {
  AppText,
  Button,
  Card,
  Divider,
  Monogram,
  Notice,
  Pill,
  TextLink,
  type IconName,
  type PillTone,
} from '../../components/ui';

interface TalentResultsProps {
  onEdit: () => void;
  onNavigateCompany: () => void;
}

interface ConnectionMeta {
  label: string;
  tone: PillTone;
  icon: IconName;
  color: string;
  bg: string;
}

function connectionMeta(connection: Connection): ConnectionMeta {
  if (connection.initiatedBy === 'talento') {
    if (connection.status === 'postulado') {
      return { label: 'En revisión', tone: 'warning', icon: 'clock', color: colors.amber, bg: colors.amberSoft };
    }
    if (connection.status === 'match') {
      return { label: '¡Quieren conversar!', tone: 'success', icon: 'message-circle', color: colors.success, bg: colors.successSoft };
    }
    if (connection.status === 'cerrado') {
      return { label: 'Sin interés', tone: 'neutral', icon: 'x', color: colors.muted, bg: colors.bgAlt };
    }
  }
  if (connection.status === 'invitado') {
    return { label: 'Invitación recibida', tone: 'coral', icon: 'mail', color: colors.coralDark, bg: colors.coralSoft };
  }
  if (connection.status === 'match') {
    return { label: 'Conexión activa', tone: 'success', icon: 'check-circle', color: colors.success, bg: colors.successSoft };
  }
  if (connection.status === 'cerrado') {
    return { label: 'Sin interés', tone: 'neutral', icon: 'x', color: colors.muted, bg: colors.bgAlt };
  }
  return { label: 'En revisión', tone: 'warning', icon: 'clock', color: colors.amber, bg: colors.amberSoft };
}

export function TalentResults({ onEdit, onNavigateCompany }: TalentResultsProps) {
  const { isMobile, isDesktop, gutter } = useResponsive();
  const {
    talentProfile,
    companyProfile,
    connections,
    applyToCompany,
    respondToInvitation,
  } = useApp();

  const companies = useMemo(() => getCompaniesForTalent(companyProfile), [companyProfile]);
  const ranked = useMemo(
    () => (talentProfile ? rankCompaniesForTalent(talentProfile, companies) : []),
    [talentProfile, companies],
  );

  if (!talentProfile) return null;

  const profile: TalentProfile = talentProfile;
  const firstName = profile.name.trim().split(/\s+/)[0] || profile.name;
  const top = ranked[0];
  const goodMatches = ranked.filter((item) => item.match.score >= 65);
  const gapCounter: Record<string, number> = {};
  ranked.slice(0, 3).forEach((item) => {
    item.match.missingSkills.forEach((skill) => {
      gapCounter[skill] = (gapCounter[skill] ?? 0) + 1;
    });
  });
  const topGapEntry = Object.entries(gapCounter).sort((a, b) => b[1] - a[1])[0];
  const topGap = topGapEntry ? topGapEntry[0] : 'Ninguna';

  const myConnections = connections.filter((connection) => connection.candidateId === profile.id);
  const connectionFor = (companyId: string) => myConnections.find((connection) => connection.companyId === companyId);

  const allSkills = [...profile.skills.map((id) => skillLabel(id)), ...profile.customSkills];

  const handleApply = (item: CompanyMatch) => {
    applyToCompany(item.company, item.match.score);
  };

  return (
    <View style={{ width: '100%', maxWidth: layout.maxWidth, alignSelf: 'center', paddingHorizontal: gutter }}>
      <PageHeader
        accent="talent"
        eyebrow="SOY TALENTO · MIS MATCHES"
        icon="target"
        title={`Hola, ${firstName}. Estos son tus matches.`}
        subtitle="Ordenados por afinidad real con tu perfil. Cada tarjeta te cuenta por qué encajas y qué puedes reforzar."
        right={
          <Button
            label="Editar mi perfil"
            icon="edit-3"
            iconPosition="left"
            variant="outline"
            size="sm"
            onPress={onEdit}
          />
        }
      />

      {profile.isExample ? (
        <Notice tone="lime" title="Estás viendo un perfil de ejemplo" icon="zap" style={{ marginTop: 12 }}>
          Lo cargamos para que pruebes la demo al instante. Edítalo cuando quieras para convertirlo en tu propio perfil.
        </Notice>
      ) : null}

      <View style={{ flexDirection: isDesktop ? 'row' : 'column', gap: 20, alignItems: 'flex-start', marginTop: 18 }}>
        {/* Columna principal */}
        <View style={{ flex: 1, width: '100%', gap: 14, minWidth: 0 }}>
          {top ? (
            <View style={styles.insightBanner}>
              <View pointerEvents="none" style={styles.insightCircle} />
              <View style={{ gap: 8 }}>
                <Pill label="TU PANORAMA" tone="lime" icon="trending-up" />
                <AppText style={{ fontFamily: fonts.display, fontSize: isMobile ? 25 : 31, lineHeight: isMobile ? 29 : 36, letterSpacing: -0.6, color: colors.surface }}>
                  Tu mejor encaje hoy es {top.company.name}.
                </AppText>
                <AppText style={{ fontFamily: fonts.body, fontSize: 14, lineHeight: 22, color: '#C9D8D1' }}>
                  {top.match.narrative.talent.recommendation}
                </AppText>
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>
                <InsightStat value={`${top.match.score}%`} label={`afinidad con ${top.company.name}`} />
                <InsightStat
                  value={`${goodMatches.length} de ${ranked.length}`}
                  label="PYMES con 65% o más de afinidad"
                />
                <InsightStat
                  value={topGap}
                  label={topGap === 'Ninguna' ? 'sin brechas frecuentes en tu top 3' : 'habilidad a reforzar en tu top 3'}
                />
              </View>
            </View>
          ) : null}

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginTop: 2 }}>
            <AppText variant="tiny">PYMES PARA TI</AppText>
            <AppText style={{ fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: colors.muted }}>
              {ranked.length} {pluralize(ranked.length, 'PYME ordenada', 'PYMES ordenadas')} por afinidad
            </AppText>
          </View>

          {ranked.map((item, index) => (
            <CompanyMatchCard
              key={item.company.id}
              item={item}
              talent={profile}
              isOwnCompany={companyProfile?.id === item.company.id}
              connection={connectionFor(item.company.id)}
              defaultExpanded={index === 0}
              onApply={handleApply}
              onAcceptInvitation={(connectionId) => respondToInvitation(connectionId, true)}
              onDeclineInvitation={(connectionId) => respondToInvitation(connectionId, false)}
            />
          ))}
        </View>

        {/* Sidebar */}
        <View style={{ width: isDesktop ? 320 : '100%', gap: 14 }}>
          {/* Perfil */}
          <Card style={{ padding: 18, gap: 13 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <AppText variant="tiny">TU PERFIL</AppText>
              <TextLink label="Editar" icon="edit-3" iconPosition="left" onPress={onEdit} />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11 }}>
              <Monogram name={profile.name} kind="person" size={46} />
              <View style={{ flex: 1, gap: 2 }}>
                <AppText variant="h4" style={{ fontSize: 16 }}>
                  {profile.name}
                </AppText>
                <AppText style={{ fontFamily: fonts.body, fontSize: 12.5, lineHeight: 18, color: colors.muted }}>{profile.headline}</AppText>
              </View>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              <Pill label={profile.comuna} icon="map-pin" />
              <Pill label={profile.modality} icon="wifi" />
              <Pill label={profile.journey} icon="clock" />
              <Pill label={formatCLP(profile.expectedSalary)} icon="dollar-sign" />
            </View>
            <Divider />
            <View style={{ gap: 6 }}>
              <AppText variant="tiny">HABILIDADES</AppText>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {allSkills.slice(0, 8).map((skill) => (
                  <View key={skill} style={styles.profileSkill}>
                    <AppText style={{ fontFamily: fonts.medium, fontSize: 11.5, lineHeight: 16, color: colors.inkSoft }}>{skill}</AppText>
                  </View>
                ))}
                {allSkills.length > 8 ? (
                  <View style={styles.profileSkill}>
                    <AppText style={{ fontFamily: fonts.bold, fontSize: 11.5, lineHeight: 16, color: colors.green }}>+{allSkills.length - 8}</AppText>
                  </View>
                ) : null}
              </View>
            </View>
            <View style={{ gap: 3 }}>
              <AppText variant="tiny">LOGROS</AppText>
              <AppText style={{ fontFamily: fonts.body, fontSize: 12.5, lineHeight: 19, color: colors.inkSoft }}>
                {profile.achievements.length} {pluralize(profile.achievements.length, 'logro con evidencia', 'logros con evidencia')} · Intereses: {profile.interests.join(', ')}
              </AppText>
            </View>
            {profile.isExample ? <Pill label="Perfil de ejemplo" tone="lime" icon="zap" /> : null}
          </Card>

          {/* Conexiones */}
          <Card style={{ padding: 18, gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <AppText variant="tiny">TUS CONEXIONES</AppText>
              <Pill label={`${myConnections.length}`} tone={myConnections.length > 0 ? 'green' : 'neutral'} icon="link" />
            </View>
            {myConnections.length === 0 ? (
              <View style={{ gap: 6 }}>
                <AppText style={{ fontFamily: fonts.medium, fontSize: 13, lineHeight: 20, color: colors.inkSoft }}>
                  Todavía no tienes conexiones.
                </AppText>
                <AppText style={{ fontFamily: fonts.body, fontSize: 12.5, lineHeight: 19, color: colors.muted }}>
                  Postula a una PYME con «Me interesa» o acepta una invitación. Acá verás cómo avanza cada conversación.
                </AppText>
              </View>
            ) : (
              <View style={{ gap: 13 }}>
                {myConnections.map((connection) => (
                  <ConnectionRow key={connection.id} connection={connection} />
                ))}
              </View>
            )}
          </Card>

          {/* Cambio de rol */}
          <Card tone="coral" style={{ padding: 18, gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
              <View style={{ width: 32, height: 32, borderRadius: 11, backgroundColor: colors.coral, alignItems: 'center', justifyContent: 'center' }}>
                <Feather name="briefcase" size={15} color={colors.ink} />
              </View>
              <AppText variant="smallStrong" style={{ fontSize: 13.5, flex: 1 }}>
                ¿Quieres ver el otro lado?
              </AppText>
            </View>
            <AppText style={{ fontFamily: fonts.body, fontSize: 12.5, lineHeight: 19, color: colors.inkSoft }}>
              Cuando una PYME revisa tu postulación o te invita, la conexión aparece en ambos lados. Prueba el flujo completo.
            </AppText>
            <Button label="Probar lado PYME" icon="arrow-right" variant="dark" size="sm" onPress={onNavigateCompany} style={{ alignSelf: 'flex-start' }} />
          </Card>
        </View>
      </View>
    </View>
  );
}

function InsightStat({ value, label }: { value: string; label: string }) {
  return (
    <View
      style={{
        flexGrow: 1,
        flexBasis: 130,
        minWidth: 120,
        backgroundColor: 'rgba(255,255,255,0.08)',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.13)',
        borderRadius: 16,
        paddingVertical: 11,
        paddingHorizontal: 12,
        gap: 3,
      }}
    >
      <AppText style={{ fontFamily: fonts.extrabold, fontSize: 20, lineHeight: 25, letterSpacing: -0.4, color: colors.surface }}>{value}</AppText>
      <AppText style={{ fontFamily: fonts.body, fontSize: 11.5, lineHeight: 16, color: '#C4D5CD' }}>{label}</AppText>
    </View>
  );
}

function ConnectionRow({ connection }: { connection: Connection }) {
  const meta = connectionMeta(connection);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 9 }}>
      <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: meta.bg, alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
        <Feather name={meta.icon} size={14} color={meta.color} />
      </View>
      <View style={{ flex: 1, gap: 2, minWidth: 0 }}>
        <AppText variant="smallStrong" style={{ fontSize: 13 }} numberOfLines={1}>
          {connection.companyName}
        </AppText>
        <AppText style={{ fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: colors.muted }} numberOfLines={1}>
          {connection.roleTitle}
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 3 }}>
          <Pill label={meta.label} tone={meta.tone} icon={meta.icon} />
          <AppText style={{ fontFamily: fonts.body, fontSize: 11, lineHeight: 15, color: colors.muted }}>{timeAgoShort(connection.createdAt)}</AppText>
        </View>
        {connection.initiatedBy === 'empresa' && connection.status === 'invitado' ? (
          <AppText style={{ fontFamily: fonts.body, fontSize: 11.5, lineHeight: 17, color: colors.coralDark, marginTop: 2 }}>
            Acéptala o recházala desde la tarjeta de la PYME.
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const styles = {
  insightBanner: {
    backgroundColor: colors.green,
    borderRadius: 26,
    padding: 20,
    gap: 16,
    overflow: 'hidden' as const,
    position: 'relative' as const,
  },
  insightCircle: {
    position: 'absolute' as const,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(217, 242, 122, 0.09)',
    top: -130,
    right: -70,
  },
  profileSkill: {
    backgroundColor: colors.bgAlt,
    borderRadius: radii.pill,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
};
