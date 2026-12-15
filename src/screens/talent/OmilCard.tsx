import React from 'react';
import { View } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { colors, fonts } from '../../theme';
import { getOmilForCommune, OMIL_FALLBACK_URL } from '../../data/omiles';
import { openExternalLink } from '../../lib/contact';
import { AppText, Button, Card, Pill } from '../../components/ui';

interface OmilCardProps {
  commune: string;
  isMobile: boolean;
}

/** Tarjeta de derivación a la OMIL de la comuna del talento. */
export function OmilCard({ commune, isMobile }: OmilCardProps) {
  const omil = getOmilForCommune(commune);
  const website = omil ? omil.website : OMIL_FALLBACK_URL;
  const actionLabel = omil ? omil.actionLabel ?? 'Ir a mi OMIL' : 'Ir a la BNE';
  const footerNote = omil
    ? omil.note ?? `Se abrirá ${omil.websiteLabel}. Revisa dirección, horario y requisitos antes de asistir.`
    : 'Se abrirá el sitio oficial de la Bolsa Nacional de Empleo (SENCE).';

  return (
    <Card
      elevated
      style={{
        padding: isMobile ? 16 : 18,
        gap: 12,
        borderLeftWidth: 4,
        borderLeftColor: colors.green,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 14,
            backgroundColor: colors.greenSoft,
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Feather name="map-pin" size={19} color={colors.green} />
        </View>

        <View style={{ flex: 1, minWidth: 0, gap: 5 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
            <Pill label="APOYO LOCAL" tone="green" icon="home" />
            {omil ? <Pill label={omil.region} tone="neutral" icon="map" /> : null}
          </View>

          <AppText variant="h4" style={{ fontSize: 16.5 }}>
            {omil ? `Tu OMIL en ${commune}` : `Aún no tenemos la OMIL de ${commune}`}
          </AppText>

          {omil ? (
            <AppText style={{ fontFamily: fonts.semibold, fontSize: 12.5, lineHeight: 18, color: colors.green }}>
              {omil.name} · {omil.municipality}
            </AppText>
          ) : null}

          <AppText style={{ fontFamily: fonts.body, fontSize: 12.5, lineHeight: 19, color: colors.inkSoft }}>
            {omil
              ? 'Tu municipalidad cuenta con una Oficina de Intermediación Laboral. Ahí puedes pedir orientación para buscar empleo, revisar ofertas locales y conocer programas de apoyo de tu comuna.'
              : 'Puedes revisar ofertas y programas de empleo en la Bolsa Nacional de Empleo mientras actualizamos el directorio comunal.'}
          </AppText>
        </View>
      </View>

      <View
        style={{
          flexDirection: isMobile ? 'column' : 'row',
          alignItems: isMobile ? 'stretch' : 'center',
          justifyContent: 'space-between',
          gap: 10,
          paddingTop: 10,
          borderTopWidth: 1,
          borderTopColor: colors.line,
        }}
      >
        <AppText style={{ fontFamily: fonts.body, fontSize: 11.5, lineHeight: 17, color: colors.muted, flex: 1 }}>
          {footerNote}
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          <Button
            label={actionLabel}
            icon="external-link"
            variant="dark"
            size="sm"
            onPress={() => void openExternalLink(website)}
            accessibilityLabel={
              omil
                ? omil.actionLabel
                  ? `${omil.actionLabel}: ${omil.name}`
                  : `Ir a ${omil.name}, sitio oficial de la ${omil.municipality}`
                : 'Abrir la Bolsa Nacional de Empleo'
            }
            style={isMobile ? { alignSelf: 'flex-start' } : undefined}
          />
          {omil?.offersUrl ? (
            <Button
              label="Ver ofertas"
              icon="briefcase"
              variant="soft"
              size="sm"
              onPress={() => void openExternalLink(omil.offersUrl as string)}
              accessibilityLabel={`Ver ofertas laborales de ${omil.name}`}
              style={isMobile ? { alignSelf: 'flex-start' } : undefined}
            />
          ) : null}
        </View>
      </View>
    </Card>
  );
}
