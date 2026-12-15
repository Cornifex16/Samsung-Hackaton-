import React, { useState } from 'react';
import { View } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { colors, fonts, radii } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';
import { formatCLP, pluralize } from '../../lib/format';
import { openingInfo } from '../../lib/opening';
import { buildPreparation } from '../../lib/preparation';
import { simulateSkill } from '../../lib/opportunitySimulator';
import { openExternalLink } from '../../lib/contact';
import { skillLabel } from '../../data/catalog';
import type { CompanyMatch, Connection, TalentProfile } from '../../types';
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

interface CompanyMatchCardProps {
  item: CompanyMatch;
  talent: TalentProfile;
  isOwnCompany: boolean;
  connection?: Connection;
  defaultExpanded?: boolean;
  onContact: (item: CompanyMatch) => void;
}

export function CompanyMatchCard({
  item,
  talent,
  isOwnCompany,
  connection,
  defaultExpanded = false,
  onContact,
}: CompanyMatchCardProps) {
  const { isMobile } = useResponsive();
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [showPreparation, setShowPreparation] = useState(false);
  const [simulationSkill, setSimulationSkill] = useState<string | null>(null);
  const { company, match } = item;
  const opening = openingInfo(company);
  const palette = toneColors(match.tone);
  const narrative = match.narrative.talent;
  const noCriticalGaps = narrative.gaps.length === 1 && narrative.gaps[0].startsWith('Sin brechas');
  const extraReasons = narrative.reasons.slice(2);
  const preparation = showPreparation ? buildPreparation(company, talent) : [];
  const simulationChoices = company.requiredSkills.filter((id) => !talent.skills.includes(id));
  const simulation = simulationSkill ? simulateSkill(company, talent, simulationSkill) : null;

  const renderActions = () => {
    if (isOwnCompany && !connection) {
      return <Pill label="Tu publicación local" tone="neutral" icon="edit-3" size="md" />;
    }
    return (
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: 8,
          width: isMobile ? '100%' : undefined,
        }}
      >
        {connection ? (
          <Pill
            label={
              connection.lastContactBy === 'talento'
                ? `Contacto preparado por ${connection.channel}`
                : `Intento de contacto por ${connection.channel}`
            }
            tone="success"
            icon={connection.channel === 'WhatsApp' ? 'message-circle' : 'mail'}
          />
        ) : (
          <Pill label="WhatsApp o correo" tone="lime" icon="message-circle" />
        )}
        <Button
          label={connection ? 'Volver a escribir' : 'Hablar directo'}
          icon={connection?.channel === 'Correo' ? 'mail' : 'message-circle'}
          iconPosition="left"
          variant="primary"
          size="md"
          onPress={() => onContact(item)}
          style={isMobile ? { flexGrow: 1 } : undefined}
        />
      </View>
    );
  };

  return (
    <Card style={{ padding: isMobile ? 16 : 22, gap: 15 }}>
      {/* Encabezado */}
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 11 }}>
        <Monogram name={company.name} seed={company.id} size={isMobile ? 42 : 48} />
        <View style={{ flex: 1, gap: 3, minWidth: 0 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
            <AppText variant="smallStrong" style={{ fontSize: 14 }} numberOfLines={1}>
              {company.name}
            </AppText>
            {isOwnCompany ? <Pill label="Tu publicación" tone="lime" /> : null}
            {company.isExample && !isOwnCompany ? <Pill label="Ejemplo" tone="neutral" /> : null}
          </View>
          <AppText style={{ fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: colors.muted }}>
            {company.sector} · {company.size} · {company.comuna}
          </AppText>
        </View>
        <View style={{ alignItems: 'center', gap: 3, width: 72 }}>
          <ScoreBadge score={match.score} tone={match.tone} size={isMobile ? 62 : 68} />
          <AppText align="center" style={{ fontFamily: fonts.bold, fontSize: 10.5, lineHeight: 14, color: palette.text }}>
            Afinidad actual · {match.label}
          </AppText>
        </View>
      </View>

      {/* Puesto y condiciones */}
      <View style={{ gap: 9 }}>
        <AppText style={{ fontFamily: fonts.displaySemi, fontSize: isMobile ? 23 : 26, lineHeight: isMobile ? 28 : 32, letterSpacing: -0.4, color: colors.ink }}>
          {company.roleTitle}
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          <Pill label={company.modality} icon="map-pin" />
          <Pill label={company.journey} icon="clock" />
          <Pill label={formatCLP(company.salary)} icon="dollar-sign" />
          <Pill label={`${company.vacancies} ${pluralize(company.vacancies, 'vacante', 'vacantes')}`} icon="users" />
          <Pill label={company.experience} icon="award" />
          {opening.acceptsNoExperience ? <Pill label="Abierta desde cero" tone="lime" icon="sun" /> : null}
          {opening.declaresLearning ? <Pill label="Aprendizaje declarado" tone="green" icon="book-open" /> : null}
        </View>
        <AppText style={{ fontFamily: fonts.body, fontSize: 13.5, lineHeight: 21, color: colors.inkSoft }} numberOfLines={expanded ? undefined : 2}>
          {company.needDescription}
        </AppText>
      </View>

      {/* Por qué encaja */}
      <View style={{ backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.line, borderRadius: radii.md, padding: 14, gap: 9 }}>
        <AppText variant="tiny" style={{ color: colors.green }}>
          POR QUÉ ENCAJAS
        </AppText>
        {narrative.reasons.slice(0, 2).map((reason, index) => (
          <View key={reason} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
            <Feather name={index === 0 ? 'check-circle' : 'plus-circle'} size={14} color={colors.green} style={{ marginTop: 3 }} />
            <AppText style={{ flex: 1, fontFamily: index === 0 ? fonts.medium : fonts.body, fontSize: 13, lineHeight: 20, color: colors.inkSoft }}>{reason}</AppText>
          </View>
        ))}
        <MatchBars breakdown={match.breakdown} accent="talent" style={{ marginTop: 3 }} />
      </View>

      {/* Habilidades */}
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
              POR REFORZAR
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
            Cubres todas las habilidades clave que pide esta vacante.
          </AppText>
        ) : (
          <AppText style={{ fontFamily: fonts.medium, fontSize: 12, lineHeight: 17, color: colors.muted }}>
            Requisitos por definir. La afinidad de habilidades usa un valor neutral; no demuestra competencias.
          </AppText>
        )}
      </View>

      {/* Acciones */}
      <View style={{ gap: 11 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
          <TextLink
            label={expanded ? 'Ocultar análisis' : 'Ver análisis completo'}
            icon={expanded ? 'chevron-up' : 'chevron-down'}
            onPress={() => setExpanded((value) => !value)}
          />
          {!expanded && !isOwnCompany && !connection ? (
            <AppText style={{ fontFamily: fonts.body, fontSize: 11.5, lineHeight: 16, color: colors.muted }}>
              Match {match.score}% · {match.label.toLowerCase()}
            </AppText>
          ) : null}
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', flexWrap: 'wrap', gap: 8 }}>{renderActions()}</View>
        <TextLink label={showPreparation ? 'Cerrar preparación' : 'Cómo prepararme para esta oportunidad'} icon={showPreparation ? 'chevron-up' : 'book-open'} onPress={() => setShowPreparation((value) => !value)} />
      </View>

      {showPreparation ? (
        <View style={{ gap: 12, padding: 14, borderRadius: radii.md, backgroundColor: colors.limeSoft }}>
          <AppText variant="h4">Tu preparación opcional</AppText>
          <AppText variant="small" color={colors.inkSoft}>Puedes hablar con la PYME ahora, sin completar estos pasos. Los tiempos son orientativos.</AppText>
          {preparation.map((action, index) => (
            <View key={action.id} style={{ gap: 4, padding: 12, borderRadius: radii.md, backgroundColor: colors.surface }}>
              <AppText variant="smallStrong">{index + 1}. {action.title} · {action.estimatedMinutes} min</AppText>
              <AppText variant="small" color={colors.inkSoft}>{action.reason}</AppText>
              <AppText variant="small" color={colors.inkSoft}>Para llevar: {action.deliverable}</AppText>
            </View>
          ))}
          {preparation.some((action) => action.kind === 'practice') ? (
            <TextLink label="Explorar cursos de SENCE (sitio externo)" icon="external-link" onPress={() => void openExternalLink('https://sence.gob.cl/personas/cursos-en-linea')} />
          ) : null}
          {talent.skills.length > 0 || talent.achievements.length > 0 ? (
            <TextLink label="Conocer la certificación de ChileValora (sitio externo)" icon="external-link" onPress={() => void openExternalLink('https://www.chilevalora.cl/centro-de-ayuda')} />
          ) : null}
          <AppText variant="small" color={colors.muted}>Los recursos son opcionales. Consulta requisitos, cupos y disponibilidad en el sitio oficial. PrimerPega no está afiliado a estas instituciones ni otorga certificaciones.</AppText>
          {simulationChoices.length > 0 ? (
            <View style={{ gap: 8 }}>
              <AppText variant="tiny">SIMULA UNA HABILIDAD FUTURA</AppText>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
                {simulationChoices.map((id) => <Button key={id} label={skillLabel(id)} variant={simulationSkill === id ? 'primary' : 'outline'} size="sm" onPress={() => setSimulationSkill(id)} />)}
              </View>
              {simulation ? <AppText variant="smallStrong">Afinidad actual {simulation.current}% → simulada {simulation.simulated}% ({simulation.delta >= 0 ? '+' : ''}{simulation.delta} puntos). Es un cálculo hipotético; tu perfil no cambia.</AppText> : null}
            </View>
          ) : null}
        </View>
      ) : null}

      {/* Análisis completo */}
      {expanded ? (
        <View style={{ borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 15, gap: 13 }}>
          {extraReasons.length > 0 ? (
            <View style={{ gap: 8 }}>
              <AppText variant="tiny">MÁS RAZONES DEL MATCH</AppText>
              {extraReasons.map((reason) => (
                <View key={reason} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
                  <Feather name="check" size={13} color={colors.green} style={{ marginTop: 4 }} />
                  <AppText style={{ flex: 1, fontFamily: fonts.body, fontSize: 13, lineHeight: 20, color: colors.inkSoft }}>{reason}</AppText>
                </View>
              ))}
            </View>
          ) : null}

          {match.topAchievement ? (
            <View style={styles.evidenceCard}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
                <View style={{ width: 34, height: 34, borderRadius: 12, backgroundColor: colors.lime, alignItems: 'center', justifyContent: 'center' }}>
                  <Feather name="award" size={16} color={colors.ink} />
                </View>
                <View style={{ flex: 1, gap: 1 }}>
                  <AppText variant="tiny" style={{ color: '#586D15' }}>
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
            </View>
          ) : null}

          {match.inferredSkills.length > 0 ? (
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: colors.skySoft, borderRadius: 14, padding: 11 }}>
              <Feather name="search" size={14} color={colors.skyDark} style={{ marginTop: 2 }} />
              <AppText style={{ flex: 1, fontFamily: fonts.body, fontSize: 12.5, lineHeight: 19, color: colors.skyDark }}>
                Detectamos en la descripción de la PYME: {match.inferredSkills.join(', ')}. Lo cruzamos con tu perfil como parte de la necesidad.
              </AppText>
            </View>
          ) : null}

          <View style={{ gap: 8 }}>
            <AppText variant="tiny">QUÉ PUEDES REFORZAR</AppText>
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

          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: colors.limeSoft, borderColor: '#DDEBB4', borderWidth: 1, borderRadius: radii.md, padding: 13 }}>
            <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: colors.lime, alignItems: 'center', justifyContent: 'center' }}>
              <Feather name="arrow-up-right" size={15} color={colors.ink} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <AppText style={{ fontFamily: fonts.bold, fontSize: 11, lineHeight: 15, letterSpacing: 0.4, color: '#586D15' }}>TU SIGUIENTE PASO</AppText>
              <AppText style={{ fontFamily: fonts.medium, fontSize: 13.5, lineHeight: 21, color: '#30410E' }}>{narrative.recommendation}</AppText>
            </View>
          </View>

          <AppText style={{ fontFamily: fonts.body, fontSize: 11.5, lineHeight: 17, color: colors.muted }}>
            Análisis generado localmente con tu perfil ({talent.name}) y la necesidad publicada por {company.name}. Sin modelos externos.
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
