import React, { useMemo } from 'react';
import { View } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { colors, fonts, layout, radii } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';
import { getCandidatesForCompany, useApp } from '../../state/AppContext';
import { PageHeader } from '../../components/PageHeader';
import { CandidateMatchCard } from './CandidateMatchCard';
import { rankCandidatesForCompany } from '../../lib/matching';
import { skillLabel } from '../../data/catalog';
import { formatCLP, pluralize, timeAgoShort } from '../../lib/format';
import type { CandidateMatch, CompanyProfile, Connection } from '../../types';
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

interface CompanyResultsProps {
  onEdit: () => void;
  onNavigateTalent: () => void;
}

interface CompanyConnectionMeta {
  label: string;
  tone: PillTone;
  icon: IconName;
  color: string;
  bg: string;
}

function companyConnectionMeta(connection: Connection): CompanyConnectionMeta {
  if (connection.initiatedBy === 'talento') {
    if (connection.status === 'postulado') {
      return { label: 'Nueva postulación', tone: 'coral', icon: 'send', color: colors.coralDark, bg: colors.coralSoft };
    }
    if (connection.status === 'match') {
      return { label: 'Conexión activa', tone: 'success', icon: 'check-circle', color: colors.success, bg: colors.successSoft };
    }
    if (connection.status === 'cerrado') {
      return { label: 'Descartada', tone: 'neutral', icon: 'x', color: colors.muted, bg: colors.bgAlt };
    }
  }
  if (connection.status === 'invitado') {
    return { label: 'Invitación enviada', tone: 'warning', icon: 'mail', color: colors.amber, bg: colors.amberSoft };
  }
  if (connection.status === 'match') {
    return { label: 'Aceptó invitación', tone: 'success', icon: 'check-circle', color: colors.success, bg: colors.successSoft };
  }
  if (connection.status === 'cerrado') {
    return { label: 'Rechazada', tone: 'neutral', icon: 'x', color: colors.muted, bg: colors.bgAlt };
  }
  return { label: 'En revisión', tone: 'warning', icon: 'clock', color: colors.amber, bg: colors.amberSoft };
}

export function CompanyResults({ onEdit, onNavigateTalent }: CompanyResultsProps) {
  const { isMobile, isDesktop, gutter } = useResponsive();
  const {
    talentProfile,
    companyProfile,
    connections,
    inviteCandidate,
    respondToApplication,
  } = useApp();

  const candidates = useMemo(() => getCandidatesForCompany(talentProfile), [talentProfile]);
  const ranked = useMemo(
    () => (companyProfile ? rankCandidatesForCompany(companyProfile, candidates) : []),
    [companyProfile, candidates],
  );

  if (!companyProfile) return null;

  const company: CompanyProfile = companyProfile;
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

  const companyConnections = connections.filter((connection) => connection.companyId === company.id);
  const connectionFor = (candidateId: string) =>
    companyConnections.find((connection) => connection.candidateId === candidateId);
  const pendingApplications = companyConnections.filter(
    (connection) => connection.initiatedBy === 'talento' && connection.status === 'postulado',
  );

  const requiredSkillLabels = [...company.requiredSkills.map((id) => skillLabel(id)), ...company.customSkills];

  const handleInvite = (item: CandidateMatch) => {
    inviteCandidate(company, item.candidate, item.match.score);
  };

  return (
    <View style={{ width: '100%', maxWidth: layout.maxWidth, alignSelf: 'center', paddingHorizontal: gutter }}>
      <PageHeader
        accent="company"
        eyebrow="SOY PYME · CANDIDATOS"
        icon="users"
        title={`Estos son los perfiles que mejor calzan con ${company.name}.`}
        subtitle="Ordenados por afinidad con tu necesidad. Revisa la evidencia, las brechas y el siguiente paso sugerido antes de invitar."
        right={
          <Button
            label="Editar necesidad"
            icon="edit-3"
            iconPosition="left"
            variant="outline"
            size="sm"
            onPress={onEdit}
          />
        }
      />

      {company.isExample ? (
        <Notice tone="coral" title="Estás viendo una PYME de ejemplo" icon="zap" style={{ marginTop: 12 }}>
          La cargamos para que pruebes la demo al instante. Edita la ficha cuando quieras para convertirla en la de tu PYME.
        </Notice>
      ) : null}

      <View style={{ flexDirection: isDesktop ? 'row' : 'column', gap: 20, alignItems: 'flex-start', marginTop: 18 }}>
        {/* Columna principal */}
        <View style={{ flex: 1, width: '100%', gap: 14, minWidth: 0 }}>
          {top ? (
            <View style={styles.insightBanner}>
              <View pointerEvents="none" style={styles.insightCircle} />
              <View style={{ gap: 8 }}>
                <Pill label="TU PANORAMA" tone="dark" icon="trending-up" />
                <AppText style={{ fontFamily: fonts.display, fontSize: isMobile ? 25 : 31, lineHeight: isMobile ? 29 : 36, letterSpacing: -0.6, color: colors.ink }}>
                  Tu mejor candidato hoy es {top.candidate.name}.
                </AppText>
                <AppText style={{ fontFamily: fonts.body, fontSize: 14, lineHeight: 22, color: '#4F2A1F' }}>
                  {top.match.narrative.company.recommendation}
                </AppText>
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>
                <InsightStat value={`${top.match.score}%`} label={`afinidad con ${top.candidate.name.split(' ')[0]}`} />
                <InsightStat
                  value={`${goodMatches.length} de ${ranked.length}`}
                  label="perfiles con 65% o más de afinidad"
                />
                <InsightStat
                  value={topGap}
                  label={topGap === 'Ninguna' ? 'sin brechas frecuentes en tu top 3' : 'habilidad a reforzar en tu top 3'}
                />
              </View>
            </View>
          ) : null}

          {/* Postulaciones recibidas */}
          {pendingApplications.length > 0 ? (
            <Card tone="coral" style={{ padding: isMobile ? 15 : 18, gap: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Feather name="inbox" size={15} color={colors.coralDark} />
                  <AppText variant="tiny" style={{ color: colors.coralDark }}>
                    POSTULACIONES RECIBIDAS
                  </AppText>
                </View>
                <Pill label={`${pendingApplications.length}`} tone="coral" icon="send" />
              </View>
              <AppText style={{ fontFamily: fonts.body, fontSize: 12.5, lineHeight: 19, color: colors.inkSoft }}>
                Estas personas postularon a tu vacante desde el lado del talento. Responde para activar la conexión.
              </AppText>
              <View style={{ gap: 9 }}>
                {pendingApplications.map((connection) => (
                  <View key={connection.id} style={styles.applicationRow}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
                      <Monogram name={connection.candidateName} seed={connection.candidateId} kind="person" size={40} />
                      <View style={{ flex: 1, gap: 2, minWidth: 0 }}>
                        <AppText variant="smallStrong" style={{ fontSize: 13.5 }} numberOfLines={1}>
                          {connection.candidateName}
                        </AppText>
                        <AppText style={{ fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: colors.muted }} numberOfLines={1}>
                          {connection.roleTitle} · {timeAgoShort(connection.createdAt)}
                        </AppText>
                      </View>
                      <Pill label={`${connection.score}%`} tone="coral" icon="target" />
                    </View>
                    <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                      <Button
                        label="Me interesa"
                        icon="check"
                        iconPosition="left"
                        variant="coral"
                        size="sm"
                        onPress={() => respondToApplication(connection.id, true)}
                        style={isMobile ? { flexGrow: 1 } : undefined}
                      />
                      <Button label="Descartar" variant="outline" size="sm" onPress={() => respondToApplication(connection.id, false)} />
                    </View>
                  </View>
                ))}
              </View>
            </Card>
          ) : null}

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginTop: 2 }}>
            <AppText variant="tiny">CANDIDATOS PARA TU NECESIDAD</AppText>
            <AppText style={{ fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: colors.muted }}>
              {ranked.length} {pluralize(ranked.length, 'perfil ordenado', 'perfiles ordenados')} por afinidad
            </AppText>
          </View>

          {ranked.map((item, index) => (
            <CandidateMatchCard
              key={item.candidate.id}
              item={item}
              isLocalTalent={talentProfile?.id === item.candidate.id}
              connection={connectionFor(item.candidate.id)}
              defaultExpanded={index === 0}
              onInvite={handleInvite}
              onAcceptApplication={(connectionId) => respondToApplication(connectionId, true)}
              onDeclineApplication={(connectionId) => respondToApplication(connectionId, false)}
            />
          ))}
        </View>

        {/* Sidebar */}
        <View style={{ width: isDesktop ? 320 : '100%', gap: 14 }}>
          {/* Búsqueda */}
          <Card style={{ padding: 18, gap: 13 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <AppText variant="tiny">TU BÚSQUEDA</AppText>
              <TextLink label="Editar" icon="edit-3" iconPosition="left" color={colors.coralDark} onPress={onEdit} />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11 }}>
              <Monogram name={company.name} seed={company.id} size={46} />
              <View style={{ flex: 1, gap: 2 }}>
                <AppText variant="h4" style={{ fontSize: 16 }}>
                  {company.name}
                </AppText>
                <AppText style={{ fontFamily: fonts.body, fontSize: 12.5, lineHeight: 18, color: colors.muted }}>
                  {company.sector} · {company.size}
                </AppText>
              </View>
            </View>
            <View style={{ gap: 3 }}>
              <AppText variant="smallStrong" style={{ fontSize: 14, lineHeight: 20 }}>
                {company.roleTitle}
              </AppText>
              <AppText style={{ fontFamily: fonts.body, fontSize: 12.5, lineHeight: 19, color: colors.inkSoft }}>
                {company.area} · {company.experience.toLowerCase()}
              </AppText>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              <Pill label={company.comuna} icon="map-pin" />
              <Pill label={company.modality} icon="wifi" />
              <Pill label={company.journey} icon="clock" />
              <Pill label={formatCLP(company.salary)} icon="dollar-sign" />
              <Pill label={`${company.vacancies} ${pluralize(company.vacancies, 'vacante', 'vacantes')}`} icon="users" />
            </View>
            <Divider />
            <View style={{ gap: 6 }}>
              <AppText variant="tiny">HABILIDADES REQUERIDAS</AppText>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {requiredSkillLabels.map((skill) => (
                  <View key={skill} style={styles.requiredSkill}>
                    <AppText style={{ fontFamily: fonts.medium, fontSize: 11.5, lineHeight: 16, color: colors.inkSoft }}>{skill}</AppText>
                  </View>
                ))}
              </View>
            </View>
            <View style={{ gap: 6 }}>
              <AppText variant="tiny">SELLO DE LA PYME</AppText>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {company.offers.map((offer) => (
                  <Pill key={offer} label={offer} tone="coral" />
                ))}
              </View>
            </View>
            {company.isExample ? <Pill label="PYME de ejemplo" tone="coral" icon="zap" /> : null}
          </Card>

          {/* Actividad */}
          <Card style={{ padding: 18, gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <AppText variant="tiny">ACTIVIDAD DE TU PYME</AppText>
              <Pill label={`${companyConnections.length}`} tone={companyConnections.length > 0 ? 'coral' : 'neutral'} icon="activity" />
            </View>
            {companyConnections.length === 0 ? (
              <View style={{ gap: 6 }}>
                <AppText style={{ fontFamily: fonts.medium, fontSize: 13, lineHeight: 20, color: colors.inkSoft }}>
                  Todavía no hay movimiento.
                </AppText>
                <AppText style={{ fontFamily: fonts.body, fontSize: 12.5, lineHeight: 19, color: colors.muted }}>
                  Invita a un perfil o espera una postulación. Cada invitación y respuesta queda registrada acá.
                </AppText>
              </View>
            ) : (
              <View style={{ gap: 13 }}>
                {companyConnections.map((connection) => (
                  <CompanyConnectionRow key={connection.id} connection={connection} />
                ))}
              </View>
            )}
          </Card>

          {/* Cambio de rol */}
          <Card tone="lime" style={{ padding: 18, gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
              <View style={{ width: 32, height: 32, borderRadius: 11, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' }}>
                <Feather name="user" size={15} color={colors.lime} />
              </View>
              <AppText variant="smallStrong" style={{ fontSize: 13.5, flex: 1 }}>
                ¿Quieres ver el otro lado?
              </AppText>
            </View>
            <AppText style={{ fontFamily: fonts.body, fontSize: 12.5, lineHeight: 19, color: '#3F5216' }}>
              Si el talento postula a tu vacante o acepta tu invitación, la conexión aparece en ambos lados. Prueba el flujo completo.
            </AppText>
            <Button label="Probar lado talento" icon="arrow-right" variant="dark" size="sm" onPress={onNavigateTalent} style={{ alignSelf: 'flex-start' }} />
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
        backgroundColor: 'rgba(255,253,248,0.58)',
        borderWidth: 1,
        borderColor: 'rgba(19,37,31,0.08)',
        borderRadius: 16,
        paddingVertical: 11,
        paddingHorizontal: 12,
        gap: 3,
      }}
    >
      <AppText style={{ fontFamily: fonts.extrabold, fontSize: 20, lineHeight: 25, letterSpacing: -0.4, color: colors.ink }}>{value}</AppText>
      <AppText style={{ fontFamily: fonts.body, fontSize: 11.5, lineHeight: 16, color: '#583327' }}>{label}</AppText>
    </View>
  );
}

function CompanyConnectionRow({ connection }: { connection: Connection }) {
  const meta = companyConnectionMeta(connection);
  const invited = connection.initiatedBy === 'empresa';
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 9 }}>
      <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: meta.bg, alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
        <Feather name={meta.icon} size={14} color={meta.color} />
      </View>
      <View style={{ flex: 1, gap: 2, minWidth: 0 }}>
        <AppText variant="smallStrong" style={{ fontSize: 13 }} numberOfLines={1}>
          {connection.candidateName}
        </AppText>
        <AppText style={{ fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: colors.muted }} numberOfLines={1}>
          {invited ? 'Invitación a conversar' : `Postulación · ${connection.roleTitle}`}
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 3 }}>
          <Pill label={meta.label} tone={meta.tone} icon={meta.icon} />
          <AppText style={{ fontFamily: fonts.body, fontSize: 11, lineHeight: 15, color: colors.muted }}>{timeAgoShort(connection.createdAt)}</AppText>
        </View>
      </View>
    </View>
  );
}

const styles = {
  insightBanner: {
    backgroundColor: colors.coral,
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
    backgroundColor: 'rgba(255, 253, 248, 0.2)',
    top: -130,
    right: -70,
  },
  requiredSkill: {
    backgroundColor: colors.bgAlt,
    borderRadius: radii.pill,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  applicationRow: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    gap: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#FFD2C4',
    borderRadius: 16,
    padding: 12,
  },
};
