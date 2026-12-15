import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { colors, fonts, layout, radii } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';
import { getCandidatesForCompany, useApp } from '../../state/AppContext';
import { PageHeader } from '../../components/PageHeader';
import { ContactModal } from '../../components/ContactModal';
import { CandidateMatchCard } from './CandidateMatchCard';
import { rankCandidatesForCompany } from '../../lib/matching';
import { skillLabel } from '../../data/catalog';
import { formatCLP, pluralize, timeAgoShort } from '../../lib/format';
import {
  buildCompanyMessage,
  buildContactSubject,
  buildMailtoUrl,
  buildReplyMessage,
  buildWhatsAppUrl,
  openExternalLink,
} from '../../lib/contact';
import type { CandidateMatch, CompanyProfile, Connection, ContactPayload } from '../../types';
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
  const isWhatsApp = connection.channel === 'WhatsApp';
  const mine = connection.lastContactBy === 'empresa';
  return {
    label: mine ? `Contactaste por ${connection.channel}` : `Te escribió por ${connection.channel}`,
    tone: 'success',
    icon: isWhatsApp ? 'message-circle' : 'mail',
    color: colors.success,
    bg: colors.successSoft,
  };
}

export function CompanyResults({ onEdit, onNavigateTalent }: CompanyResultsProps) {
  const { isMobile, isDesktop, gutter } = useResponsive();
  const {
    talentProfile,
    companyProfile,
    connections,
    contactCandidate,
  } = useApp();
  const [contactDraft, setContactDraft] = useState<{ item: CandidateMatch; message: string } | null>(null);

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
  const incomingContacts = companyConnections.filter((connection) => connection.lastContactBy === 'talento');

  const requiredSkillLabels = [...company.requiredSkills.map((id) => skillLabel(id)), ...company.customSkills];

  const openContact = (item: CandidateMatch, reply = false) => {
    const message = reply
      ? buildReplyMessage({
          candidateName: item.candidate.name,
          contactName: company.contactName,
          companyName: company.name,
          roleTitle: company.roleTitle,
        })
      : buildCompanyMessage({
          candidateName: item.candidate.name,
          contactName: company.contactName,
          companyName: company.name,
          roleTitle: company.roleTitle,
          matchedSkills: item.match.matchedSkills,
          topAchievementTitle: item.match.topAchievement?.title,
        });
    setContactDraft({ item, message });
  };

  const handleConfirmContact = (payload: ContactPayload) => {
    if (!contactDraft) return;
    const { item } = contactDraft;
    contactCandidate(company, item.candidate, { ...payload, score: item.match.score });
    const subject = buildContactSubject({
      side: 'company',
      fromName: company.name,
      roleTitle: company.roleTitle,
      companyName: company.name,
    });
    const url =
      payload.channel === 'WhatsApp'
        ? buildWhatsAppUrl(item.candidate.whatsapp, payload.message)
        : buildMailtoUrl(item.candidate.email, subject, payload.message);
    setContactDraft(null);
    void openExternalLink(url);
  };

  return (
    <View style={{ width: '100%', maxWidth: layout.maxWidth, alignSelf: 'center', paddingHorizontal: gutter }}>
      <PageHeader
        accent="company"
        eyebrow="SOY PYME · CANDIDATOS"
        icon="users"
        title={`Estos son los perfiles que mejor calzan con ${company.name}.`}
        subtitle="Ordenados por afinidad con tu necesidad. Revisa la evidencia, las brechas y el siguiente paso sugerido. Si calza, habla directo por WhatsApp o correo, sin postulaciones."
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

          {/* Contactos directos recibidos */}
          {incomingContacts.length > 0 ? (
            <Card tone="coral" style={{ padding: isMobile ? 15 : 18, gap: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Feather name="message-circle" size={15} color={colors.coralDark} />
                  <AppText variant="tiny" style={{ color: colors.coralDark }}>
                    TE ESCRIBIERON DIRECTO
                  </AppText>
                </View>
                <Pill label={`${incomingContacts.length}`} tone="coral" icon="message-circle" />
              </View>
              <AppText style={{ fontFamily: fonts.body, fontSize: 12.5, lineHeight: 19, color: colors.inkSoft }}>
                Estas personas te escribieron por WhatsApp o correo desde el lado del talento y esperan tu respuesta. No hay postulaciones que aceptar: respóndeles directo y coordina una conversación.
              </AppText>
              <View style={{ gap: 9 }}>
                {incomingContacts.map((connection) => {
                  const match = ranked.find((item) => item.candidate.id === connection.candidateId);
                  return (
                    <View key={connection.id} style={styles.applicationRow}>
                      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10, flex: 1, minWidth: 0 }}>
                        <Monogram name={connection.candidateName} seed={connection.candidateId} kind="person" size={40} />
                        <View style={{ flex: 1, gap: 2, minWidth: 0 }}>
                          <AppText variant="smallStrong" style={{ fontSize: 13.5 }} numberOfLines={1}>
                            {connection.candidateName}
                          </AppText>
                          <AppText style={{ fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: colors.muted }} numberOfLines={1}>
                            Te escribió por {connection.channel} · {timeAgoShort(connection.createdAt)}
                          </AppText>
                          {connection.message ? (
                            <AppText style={{ fontFamily: fonts.body, fontSize: 12, lineHeight: 18, color: colors.inkSoft }} numberOfLines={2}>
                              «{connection.message}»
                            </AppText>
                          ) : null}
                        </View>
                        <Pill label={`${connection.score}%`} tone="coral" icon="target" />
                      </View>
                      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                        <Button
                          label="Responder directo"
                          icon={connection.channel === 'WhatsApp' ? 'message-circle' : 'mail'}
                          iconPosition="left"
                          variant="coral"
                          size="sm"
                          disabled={!match}
                          onPress={() => {
                            if (match) openContact(match, true);
                          }}
                          style={isMobile ? { flexGrow: 1 } : undefined}
                        />
                      </View>
                    </View>
                  );
                })}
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
              onContact={(item) => openContact(item)}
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
            <View style={{ gap: 3 }}>
              <AppText variant="tiny">TU CONTACTO DIRECTO</AppText>
              <AppText style={{ fontFamily: fonts.body, fontSize: 12.5, lineHeight: 19, color: colors.inkSoft }}>
                {company.whatsapp || company.email
                  ? [company.whatsapp ? `WhatsApp ${company.whatsapp}` : '', company.email ? `correo ${company.email}` : '']
                      .filter(Boolean)
                      .join(' · ')
                  : 'Agrega WhatsApp o correo en tu ficha para que el talento te escriba directo.'}
              </AppText>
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
                  Habla directo con un perfil por WhatsApp o correo con «Hablar directo». Cada mensaje que envíes o recibas quedará registrado acá, sin postulaciones.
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
              Cuando contactas a un perfil o te escriben directo por WhatsApp o correo, el contacto queda registrado en ambos lados. Sin postulaciones ni esperas: coordinan directo.
            </AppText>
            <Button label="Probar lado talento" icon="arrow-right" variant="dark" size="sm" onPress={onNavigateTalent} style={{ alignSelf: 'flex-start' }} />
          </Card>
        </View>
      </View>

      <ContactModal
        visible={Boolean(contactDraft)}
        side="company"
        recipientName={contactDraft?.item.candidate.name ?? ''}
        recipientContext={contactDraft?.item.candidate.headline ?? ''}
        contact={{
          whatsapp: contactDraft?.item.candidate.whatsapp ?? '',
          email: contactDraft?.item.candidate.email ?? '',
        }}
        suggestedMessage={contactDraft?.message ?? ''}
        onClose={() => setContactDraft(null)}
        onConfirm={handleConfirmContact}
      />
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
          {connection.roleTitle}
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 3 }}>
          <Pill label={meta.label} tone={meta.tone} icon={meta.icon} />
          <AppText style={{ fontFamily: fonts.body, fontSize: 11, lineHeight: 15, color: colors.muted }}>{timeAgoShort(connection.createdAt)}</AppText>
        </View>
        {connection.message ? (
          <AppText
            style={{ fontFamily: fonts.body, fontSize: 11.5, lineHeight: 17, color: colors.muted, marginTop: 2 }}
            numberOfLines={2}
          >
            «{connection.message}»
          </AppText>
        ) : null}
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
