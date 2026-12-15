import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { colors, fonts, layout, radii } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';
import { getCompaniesForTalent, useApp } from '../../state/AppContext';
import { PageHeader } from '../../components/PageHeader';
import { ContactModal } from '../../components/ContactModal';
import { CompanyMatchCard } from './CompanyMatchCard';
import { OmilCard } from './OmilCard';
import { rankCompaniesForTalent } from '../../lib/matching';
import { openToBeginners } from '../../lib/opening';
import { skillLabel } from '../../data/catalog';
import { formatCLP, pluralize, timeAgoShort } from '../../lib/format';
import {
  buildContactSubject,
  buildMailtoUrl,
  buildTalentMessage,
  buildWhatsAppUrl,
  openExternalLink,
} from '../../lib/contact';
import type { CompanyMatch, Connection, ContactPayload, TalentProfile } from '../../types';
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
  const isWhatsApp = connection.channel === 'WhatsApp';
  const mine = connection.lastContactBy === 'talento';
  return {
    label: mine ? `Contacto preparado por ${connection.channel}` : `Intento de contacto por ${connection.channel}`,
    tone: 'success',
    icon: isWhatsApp ? 'message-circle' : 'mail',
    color: colors.success,
    bg: colors.successSoft,
  };
}

export function TalentResults({ onEdit, onNavigateCompany }: TalentResultsProps) {
  const { isMobile, isDesktop, gutter } = useResponsive();
  const {
    talentProfile,
    companyProfile,
    connections,
    contactCompany,
  } = useApp();
  const [contactItem, setContactItem] = useState<CompanyMatch | null>(null);
  const [beginnerOnly, setBeginnerOnly] = useState(false);

  const companies = useMemo(() => getCompaniesForTalent(companyProfile), [companyProfile]);
  const ranked = useMemo(
    () => (talentProfile ? rankCompaniesForTalent(talentProfile, companies) : []),
    [talentProfile, companies],
  );
  const beginnerMatches = useMemo(() => openToBeginners(ranked), [ranked]);
  const visibleMatches = beginnerOnly ? beginnerMatches : ranked;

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

  const contactSuggestedMessage = contactItem
    ? buildTalentMessage({
        contactName: contactItem.company.contactName,
        companyName: contactItem.company.name,
        roleTitle: contactItem.company.roleTitle,
        matchedSkills: contactItem.match.matchedSkills,
        topAchievementTitle: contactItem.match.topAchievement?.title,
      })
    : '';

  const handleConfirmContact = (payload: ContactPayload) => {
    if (!contactItem) return;
    const { company, match } = contactItem;
    contactCompany(company, { ...payload, score: match.score });
    const subject = buildContactSubject({
      side: 'talent',
      fromName: profile.name,
      roleTitle: company.roleTitle,
      companyName: company.name,
    });
    const url =
      payload.channel === 'WhatsApp'
        ? buildWhatsAppUrl(company.whatsapp, payload.message)
        : buildMailtoUrl(company.email, subject, payload.message);
    setContactItem(null);
    void openExternalLink(url);
  };

  return (
    <View style={{ width: '100%', maxWidth: layout.maxWidth, alignSelf: 'center', paddingHorizontal: gutter }}>
      <PageHeader
        accent="talent"
        eyebrow="SOY TALENTO · MIS MATCHES"
        icon="target"
        title={`Hola, ${firstName}. Estos son tus matches.`}
        subtitle="La afinidad muestra coincidencias actuales, no tu potencial ni la probabilidad de contratación. Explora también las PYMES abiertas a personas sin experiencia."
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

          <OmilCard commune={profile.comuna} isMobile={isMobile} />

          <Card tone="lime" style={{ padding: 18, gap: 10 }}>
            <AppText variant="h4">Desde Cero</AppText>
            <AppText variant="body" color={colors.inkSoft}>
              {beginnerMatches.length} {pluralize(beginnerMatches.length, 'PYME declara', 'PYMES declaran')} que no exige experiencia previa. Puedes conversar aunque tu afinidad actual sea baja; «Aprendizaje» aparece solo cuando la PYME lo declara.
            </AppText>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <Button label={`Ver abiertas desde cero (${beginnerMatches.length})`} variant={beginnerOnly ? 'primary' : 'outline'} size="sm" onPress={() => setBeginnerOnly(true)} />
              <Button label={`Ver todas (${ranked.length})`} variant={!beginnerOnly ? 'primary' : 'outline'} size="sm" onPress={() => setBeginnerOnly(false)} />
            </View>
            {beginnerOnly && beginnerMatches.length === 0 ? <AppText variant="small">Aún no hay oportunidades que declaren aceptar personas sin experiencia. Puedes revisar todas las PYMES.</AppText> : null}
          </Card>

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginTop: 2 }}>
            <AppText variant="tiny">PYMES PARA TI</AppText>
            <AppText style={{ fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: colors.muted }}>
              {visibleMatches.length} {pluralize(visibleMatches.length, 'PYME ordenada', 'PYMES ordenadas')} por afinidad actual
            </AppText>
          </View>

          {visibleMatches.map((item, index) => (
            <CompanyMatchCard
              key={item.company.id}
              item={item}
              talent={profile}
              isOwnCompany={companyProfile?.id === item.company.id}
              connection={connectionFor(item.company.id)}
              defaultExpanded={index === 0}
              onContact={setContactItem}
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
              <Pill label={`Objetivo ${formatCLP(profile.expectedSalary)}`} icon="dollar-sign" />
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
              <AppText variant="tiny">EVIDENCIA</AppText>
              <AppText style={{ fontFamily: fonts.body, fontSize: 12.5, lineHeight: 19, color: colors.inkSoft }}>
                {profile.achievements.length === 0
                  ? 'Aún no has añadido ejemplos de lo que sabes hacer'
                  : `${profile.achievements.length} ${pluralize(profile.achievements.length, 'logro con evidencia', 'logros con evidencia')}`}
                {' · '}Intereses: {profile.interests.length ? profile.interests.join(', ') : 'por descubrir'}
              </AppText>
            </View>
            <View style={{ gap: 3 }}>
              <AppText variant="tiny">TU CONTACTO DIRECTO</AppText>
              <AppText style={{ fontFamily: fonts.body, fontSize: 12.5, lineHeight: 19, color: colors.inkSoft }}>
                {profile.whatsapp || profile.email
                  ? [profile.whatsapp ? `WhatsApp ${profile.whatsapp}` : '', profile.email ? `correo ${profile.email}` : '']
                      .filter(Boolean)
                      .join(' · ')
                  : 'Agrega WhatsApp o correo en tu perfil para que te escriban directo.'}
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
                  Abre WhatsApp o correo desde «Hablar directo». Guardamos el último intento en este dispositivo; confirma el envío en la aplicación externa.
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
              Puedes preparar el contacto por WhatsApp o correo. La conversación ocurre fuera de PrimerPega y el envío se confirma allí.
            </AppText>
            <Button label="Probar lado PYME" icon="arrow-right" variant="dark" size="sm" onPress={onNavigateCompany} style={{ alignSelf: 'flex-start' }} />
          </Card>
        </View>
      </View>

      <ContactModal
        visible={Boolean(contactItem)}
        side="talent"
        recipientName={contactItem?.company.name ?? ''}
        recipientContext={
          contactItem
            ? `${contactItem.company.roleTitle} · ${contactItem.company.sector} · ${contactItem.company.comuna}`
            : ''
        }
        contact={{
          whatsapp: contactItem?.company.whatsapp ?? '',
          email: contactItem?.company.email ?? '',
        }}
        suggestedMessage={contactSuggestedMessage}
        onClose={() => setContactItem(null)}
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
