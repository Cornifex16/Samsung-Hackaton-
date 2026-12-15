import React, { useState } from 'react';
import { View } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { colors, fonts, radii } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';
import { formatCLP } from '../../lib/format';
import type { CandidateMatch, Connection } from '../../types';
import {
  AppText,
  Button,
  Card,
  MatchBars,
  Monogram,
  Notice,
  Pill,
  ScoreBadge,
  TextLink,
  toneColors,
} from '../../components/ui';

interface CandidateMatchCardProps {
  item: CandidateMatch;
  isLocalTalent: boolean;
  connection?: Connection;
  defaultExpanded?: boolean;
  onInvite: (item: CandidateMatch) => void;
  onAcceptApplication: (connectionId: string) => void;
  onDeclineApplication: (connectionId: string) => void;
}

export function CandidateMatchCard({
  item,
  isLocalTalent,
  connection,
  defaultExpanded = false,
  onInvite,
  onAcceptApplication,
  onDeclineApplication,
}: CandidateMatchCardProps) {
  const { isMobile } = useResponsive();
  const [expanded, setExpanded] = useState(defaultExpanded);
  const { candidate, match } = item;
  const palette = toneColors(match.tone);
  const narrative = match.narrative.company;
  const noCriticalGaps = narrative.gaps.length === 1 && narrative.gaps[0].startsWith('Sin brechas');
  const extraReasons = narrative.reasons.slice(2);
  const applied = connection?.initiatedBy === 'talento' && connection.status === 'postulado';

  const renderActions = () => {
    if (connection) {
      if (connection.status === 'postulado' && connection.initiatedBy === 'talento') {
        return (
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', width: isMobile ? '100%' : undefined }}>
            <Button
              label="Me interesa"
              icon="check"
              iconPosition="left"
              variant="coral"
              size="md"
              onPress={() => onAcceptApplication(connection.id)}
              style={isMobile ? { flexGrow: 1 } : undefined}
            />
            <Button label="Descartar" variant="outline" size="md" onPress={() => onDeclineApplication(connection.id)} />
          </View>
        );
      }
      if (connection.status === 'invitado') {
        return <Button label="Invitación enviada" icon="check" iconPosition="left" variant="success" size="md" disabled />;
      }
      if (connection.status === 'match') {
        return <Button label="¡Conexión activa!" icon="check-circle" iconPosition="left" variant="success" size="md" disabled />;
      }
      if (connection.status === 'cerrado') {
        return <Button label="Descartado" variant="outline" size="md" disabled />;
      }
    }
    return (
      <Button
        label="Invitar a conversar"
        icon="mail"
        iconPosition="left"
        variant="coral"
        size="md"
        onPress={() => onInvite(item)}
        style={isMobile ? { flexGrow: 1 } : undefined}
      />
    );
  };

  return (
    <Card
      style={{
        padding: isMobile ? 16 : 22,
        gap: 15,
        ...(connection ? { borderColor: connection.status === 'cerrado' ? colors.line : colors.coral, borderWidth: 1.5 } : {}),
      }}
    >
      {/* Encabezado */}
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 11 }}>
        <Monogram name={candidate.name} seed={candidate.id} kind="person" size={isMobile ? 44 : 50} />
        <View style={{ flex: 1, gap: 2, minWidth: 0 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
            <AppText style={{ fontFamily: fonts.displaySemi, fontSize: isMobile ? 21 : 24, lineHeight: isMobile ? 25 : 29, letterSpacing: -0.3, color: colors.ink }}>
              {candidate.name}
            </AppText>
            {isLocalTalent ? <Pill label="Perfil local" tone="lime" icon="user" /> : null}
            {!isLocalTalent && candidate.isExample ? <Pill label="Ejemplo" tone="neutral" /> : null}
          </View>
          <AppText style={{ fontFamily: fonts.body, fontSize: 12.5, lineHeight: 18, color: colors.inkSoft }}>{candidate.headline}</AppText>
          {applied ? (
            <View style={{ marginTop: 4, flexDirection: 'row' }}>
              <Pill label="Postuló a tu vacante" tone="coral" icon="send" />
            </View>
          ) : null}
        </View>
        <View style={{ alignItems: 'center', gap: 3, width: 72 }}>
          <ScoreBadge score={match.score} tone={match.tone} size={isMobile ? 62 : 68} />
          <AppText align="center" style={{ fontFamily: fonts.bold, fontSize: 10.5, lineHeight: 14, color: palette.text }}>
            {match.label}
          </AppText>
        </View>
      </View>

      {/* Condiciones del candidato */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        <Pill label={candidate.comuna} icon="map-pin" />
        <Pill label={candidate.modality} icon="wifi" />
        <Pill label={candidate.journey} icon="clock" />
        <Pill label={`Disponible: ${candidate.availability.toLowerCase()}`} icon="calendar" />
        <Pill label={`Pretensión ${formatCLP(candidate.expectedSalary)}`} icon="dollar-sign" />
      </View>

      {/* Por qué encaja */}
      <View style={{ backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.line, borderRadius: radii.md, padding: 14, gap: 9 }}>
        <AppText variant="tiny" style={{ color: colors.coralDark }}>
          POR QUÉ ENCAJA
        </AppText>
        {narrative.reasons.slice(0, 2).map((reason, index) => (
          <View key={reason} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
            <Feather name={index === 0 ? 'check-circle' : 'plus-circle'} size={14} color={colors.coralDark} style={{ marginTop: 3 }} />
            <AppText style={{ flex: 1, fontFamily: index === 0 ? fonts.medium : fonts.body, fontSize: 13, lineHeight: 20, color: colors.inkSoft }}>{reason}</AppText>
          </View>
        ))}
        <MatchBars breakdown={match.breakdown} accent="company" style={{ marginTop: 3 }} />
      </View>

      {/* Habilidades y evidencia breve */}
      <View style={{ gap: 9 }}>
        {match.matchedSkills.length > 0 ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
            <AppText variant="tiny" style={{ marginRight: 2 }}>
              COINCIDE
            </AppText>
            {match.matchedSkills.map((skill) => (
              <View key={skill} style={styles.matchedChip}>
                <Feather name="check" size={11} color={colors.green} />
                <AppText style={styles.matchedChipText}>{skill}</AppText>
              </View>
            ))}
          </View>
        ) : null}

        {match.missingSkills.length > 0 ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
            <AppText variant="tiny" style={{ marginRight: 2 }}>
              BRECHAS
            </AppText>
            {match.missingSkills.map((skill) => (
              <View key={skill} style={styles.missingChip}>
                <Feather name="plus" size={11} color={colors.coralDark} />
                <AppText style={styles.missingChipText}>{skill}</AppText>
              </View>
            ))}
          </View>
        ) : match.matchedSkills.length > 0 ? (
          <AppText style={{ fontFamily: fonts.medium, fontSize: 12, lineHeight: 17, color: colors.green }}>
            Cumple todas las habilidades clave de tu necesidad.
          </AppText>
        ) : null}

        {match.topAchievement ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 1 }}>
            <Feather name="award" size={14} color={colors.coralDark} />
            <AppText style={{ flex: 1, fontFamily: fonts.body, fontSize: 12.5, lineHeight: 18, color: colors.inkSoft }} numberOfLines={1}>
              Evidencia: <AppText style={{ fontFamily: fonts.semibold, fontSize: 12.5, lineHeight: 18, color: colors.ink }}>{match.topAchievement.title}</AppText>
            </AppText>
          </View>
        ) : null}
      </View>

      {/* Acciones */}
      <View style={{ gap: 11 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
          <TextLink
            label={expanded ? 'Ocultar análisis' : 'Ver análisis completo'}
            icon={expanded ? 'chevron-up' : 'chevron-down'}
            color={colors.coralDark}
            onPress={() => setExpanded((value) => !value)}
          />
          {!expanded && !connection ? (
            <AppText style={{ fontFamily: fonts.body, fontSize: 11.5, lineHeight: 16, color: colors.muted }}>
              Match {match.score}% · {match.label.toLowerCase()}
            </AppText>
          ) : null}
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', flexWrap: 'wrap', gap: 8 }}>{renderActions()}</View>
      </View>

      {/* Análisis completo */}
      {expanded ? (
        <View style={{ borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 15, gap: 13 }}>
          {extraReasons.length > 0 ? (
            <View style={{ gap: 8 }}>
              <AppText variant="tiny">MÁS RAZONES DEL MATCH</AppText>
              {extraReasons.map((reason) => (
                <View key={reason} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
                  <Feather name="check" size={13} color={colors.coralDark} style={{ marginTop: 4 }} />
                  <AppText style={{ flex: 1, fontFamily: fonts.body, fontSize: 13, lineHeight: 20, color: colors.inkSoft }}>{reason}</AppText>
                </View>
              ))}
            </View>
          ) : null}

          {match.topAchievement ? (
            <View style={styles.evidenceCard}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
                <View style={{ width: 34, height: 34, borderRadius: 12, backgroundColor: colors.coral, alignItems: 'center', justifyContent: 'center' }}>
                  <Feather name="award" size={16} color={colors.ink} />
                </View>
                <View style={{ flex: 1, gap: 1 }}>
                  <AppText variant="tiny" style={{ color: colors.coralDark }}>
                    EVIDENCIA DESTACADA
                  </AppText>
                  <AppText variant="smallStrong" style={{ fontSize: 14, lineHeight: 20 }}>
                    {match.topAchievement.title}
                  </AppText>
                </View>
                <Pill label={match.topAchievement.type} tone="neutral" />
              </View>
              <AppText style={{ fontFamily: fonts.body, fontSize: 13, lineHeight: 21, color: colors.inkSoft }}>
                {match.topAchievement.description}
              </AppText>
              {candidate.achievements.filter((achievement) => achievement.id !== match.topAchievement?.id).length > 0 ? (
                <View style={{ gap: 6, marginTop: 2 }}>
                  <AppText variant="tiny">OTROS LOGROS</AppText>
                  {candidate.achievements
                    .filter((achievement) => achievement.id !== match.topAchievement?.id)
                    .map((achievement) => (
                      <View key={achievement.id} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 7 }}>
                        <Feather name="check" size={12} color={colors.coralDark} style={{ marginTop: 4 }} />
                        <AppText style={{ flex: 1, fontFamily: fonts.medium, fontSize: 12.5, lineHeight: 19, color: colors.inkSoft }}>{achievement.title}</AppText>
                      </View>
                    ))}
                </View>
              ) : null}
            </View>
          ) : null}

          {match.inferredSkills.length > 0 ? (
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: colors.skySoft, borderRadius: 14, padding: 11 }}>
              <Feather name="search" size={14} color={colors.skyDark} style={{ marginTop: 2 }} />
              <AppText style={{ flex: 1, fontFamily: fonts.body, fontSize: 12.5, lineHeight: 19, color: colors.skyDark }}>
                Detectamos en tu descripción: {match.inferredSkills.join(', ')}. El motor también lo cruza con las habilidades y logros del perfil.
              </AppText>
            </View>
          ) : null}

          <View style={{ gap: 8 }}>
            <AppText variant="tiny">BRECHAS Y PUNTOS A EXPLORAR</AppText>
            {noCriticalGaps ? (
              <Notice tone="success" title="Sin brechas críticas">
                {narrative.gaps[0]}
              </Notice>
            ) : (
              narrative.gaps.map((gap) => (
                <View key={gap} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
                  <Feather name="alert-circle" size={14} color={colors.coralDark} style={{ marginTop: 3 }} />
                  <AppText style={{ flex: 1, fontFamily: fonts.body, fontSize: 13, lineHeight: 20, color: colors.inkSoft }}>{gap}</AppText>
                </View>
              ))
            )}
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: colors.coralTint, borderColor: '#FFD2C4', borderWidth: 1, borderRadius: radii.md, padding: 13 }}>
            <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: colors.coral, alignItems: 'center', justifyContent: 'center' }}>
              <Feather name="arrow-up-right" size={15} color={colors.ink} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <AppText style={{ fontFamily: fonts.bold, fontSize: 11, lineHeight: 15, letterSpacing: 0.4, color: colors.coralDark }}>TU SIGUIENTE PASO</AppText>
              <AppText style={{ fontFamily: fonts.medium, fontSize: 13.5, lineHeight: 21, color: '#5E2618' }}>{narrative.recommendation}</AppText>
            </View>
          </View>

          <AppText style={{ fontFamily: fonts.body, fontSize: 11.5, lineHeight: 17, color: colors.muted }}>
            Análisis generado localmente con tu necesidad y el perfil de {candidate.name}. Sin modelos externos.
          </AppText>
        </View>
      ) : null}
    </Card>
  );
}

const styles = {
  matchedChip: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 4,
    backgroundColor: colors.greenSoft,
    borderRadius: radii.pill,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  matchedChipText: {
    fontFamily: fonts.semibold,
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.greenDark,
  },
  missingChip: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 3,
    backgroundColor: colors.coralSoft,
    borderRadius: radii.pill,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  missingChipText: {
    fontFamily: fonts.semibold,
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.coralDark,
  },
  evidenceCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.md,
    padding: 14,
    gap: 9,
  },
};
