import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { colors, fonts, radii } from '../theme';
import { useResponsive } from '../hooks/useResponsive';
import { isValidEmail, isValidWhatsapp } from '../lib/contact';
import type { ContactChannel, ContactDetails, ContactPayload } from '../types';
import { AppText, Button, Field, Input, Notice, type IconName } from './ui';

interface ContactModalProps {
  visible: boolean;
  side: 'talent' | 'company';
  recipientName: string;
  recipientContext: string;
  contact: ContactDetails;
  suggestedMessage: string;
  onClose: () => void;
  onConfirm: (payload: ContactPayload) => void;
}

interface ChannelOption {
  id: ContactChannel;
  label: string;
  icon: IconName;
  value: string;
  available: boolean;
  helper: string;
}

export function ContactModal({
  visible,
  side,
  recipientName,
  recipientContext,
  contact,
  suggestedMessage,
  onClose,
  onConfirm,
}: ContactModalProps) {
  const { isMobile } = useResponsive();
  const canWhatsApp = isValidWhatsapp(contact.whatsapp);
  const canEmail = isValidEmail(contact.email);
  const preferredChannel: ContactChannel = canWhatsApp ? 'WhatsApp' : 'Correo';
  const [channel, setChannel] = useState<ContactChannel>(preferredChannel);
  const [message, setMessage] = useState(suggestedMessage);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    setChannel(preferredChannel);
    setMessage(suggestedMessage);
    setError(null);
    // preferredChannel se deriva de la disponibilidad de los contactos del destinatario.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, suggestedMessage, canWhatsApp, canEmail]);

  const options: ChannelOption[] = [
    {
      id: 'WhatsApp',
      label: 'WhatsApp',
      icon: 'message-circle',
      value: contact.whatsapp.trim() || 'Sin número registrado',
      available: canWhatsApp,
      helper: canWhatsApp ? 'Abre WhatsApp con el mensaje listo' : 'Sin WhatsApp registrado',
    },
    {
      id: 'Correo',
      label: 'Correo',
      icon: 'mail',
      value: contact.email.trim() || 'Sin correo registrado',
      available: canEmail,
      helper: canEmail ? 'Abre tu correo con el asunto y mensaje listos' : 'Sin correo registrado',
    },
  ];

  const accentColor = side === 'talent' ? colors.green : colors.coralDark;
  const accentSoft = side === 'talent' ? colors.limeSoft : colors.coralTint;
  const accentEnd = side === 'talent' ? colors.lime : colors.coral;
  const activeOption = options.find((option) => option.id === channel);
  const canSend = Boolean(activeOption?.available);
  const recipientRole = side === 'talent' ? 'la PYME' : 'la persona';
  const actionLabel = channel === 'WhatsApp' ? 'Abrir WhatsApp' : 'Abrir correo';

  const handleConfirm = () => {
    if (!canSend) {
      setError('El destinatario aún no tiene un medio de contacto disponible. Pídele que complete su perfil.');
      return;
    }
    const trimmed = message.trim();
    if (trimmed.length < 15) {
      setError('Escribe un mensaje breve (mínimo 15 caracteres) para iniciar la conversación.');
      return;
    }
    setError(null);
    onConfirm({ channel, message: trimmed });
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Cerrar contacto" />
        <View style={[styles.sheet, { maxHeight: '94%' }]}>
          <ScrollView
            contentContainerStyle={[styles.sheetContent, { padding: isMobile ? 18 : 22 }]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
              <View style={{ flex: 1, gap: 5 }}>
                <AppText variant="tiny" style={{ color: accentColor }}>
                  CONTACTO DIRECTO · PRIMER EMPLEO
                </AppText>
                <AppText style={{ fontFamily: fonts.display, fontSize: isMobile ? 25 : 29, lineHeight: isMobile ? 29 : 34, letterSpacing: -0.5, color: colors.ink }}>
                  Hablemos directo, sin postulaciones
                </AppText>
                <AppText style={{ fontFamily: fonts.body, fontSize: 13.5, lineHeight: 21, color: colors.inkSoft }}>
                  Escríbele a {recipientName} por WhatsApp o correo. Tú eliges el canal y el mensaje; la conversación sigue directo entre ustedes.
                </AppText>
              </View>
              <Pressable
                onPress={onClose}
                accessibilityRole="button"
                accessibilityLabel="Cerrar ventana de contacto"
                style={({ pressed }) => [styles.closeButton, pressed && { opacity: 0.65 }]}
              >
                <Feather name="x" size={17} color={colors.inkSoft} />
              </Pressable>
            </View>

            <View style={[styles.recipientCard, { backgroundColor: accentSoft }]}>
              <View style={[styles.recipientIcon, { backgroundColor: accentEnd }]}>
                <Feather name={side === 'talent' ? 'briefcase' : 'user'} size={15} color={colors.ink} />
              </View>
              <View style={{ flex: 1, gap: 1 }}>
                <AppText variant="smallStrong" style={{ fontSize: 14 }}>
                  {recipientName}
                </AppText>
                <AppText style={{ fontFamily: fonts.body, fontSize: 12.5, lineHeight: 18, color: colors.inkSoft }}>
                  {recipientContext}
                </AppText>
              </View>
            </View>

            <Field label="Elige el medio de contacto" hint="al menos uno debe estar disponible">
              <View style={{ flexDirection: isMobile ? 'column' : 'row', gap: 10 }}>
                {options.map((option) => {
                  const selected = channel === option.id && option.available;
                  return (
                    <Pressable
                      key={option.id}
                      onPress={() => {
                        if (option.available) {
                          setChannel(option.id);
                          setError(null);
                        }
                      }}
                      disabled={!option.available}
                      accessibilityRole="button"
                      accessibilityLabel={`Contactar por ${option.label}`}
                      accessibilityState={{ selected, disabled: !option.available }}
                      style={({ pressed }) => [
                        styles.channelCard,
                        { flex: isMobile ? undefined : 1 },
                        selected && { borderColor: accentColor, backgroundColor: side === 'talent' ? '#FBFEF0' : colors.coralTint },
                        !option.available && { opacity: 0.5 },
                        pressed && option.available && { opacity: 0.8 },
                      ]}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
                        <View style={[styles.channelIcon, { backgroundColor: selected ? accentEnd : colors.bgAlt }]}>
                          <Feather name={option.icon} size={16} color={colors.ink} />
                        </View>
                        <View style={{ flex: 1, gap: 1, minWidth: 0 }}>
                          <AppText variant="smallStrong" style={{ fontSize: 13.5 }}>
                            {option.label}
                          </AppText>
                          <AppText
                            style={{ fontFamily: fonts.medium, fontSize: 12, lineHeight: 17, color: colors.inkSoft }}
                            numberOfLines={2}
                          >
                            {option.value}
                          </AppText>
                        </View>
                        <View style={[styles.radio, selected && { borderColor: accentColor, backgroundColor: accentColor }]}>
                          {selected ? <Feather name="check" size={11} color={colors.surface} /> : null}
                        </View>
                      </View>
                      <AppText style={{ fontFamily: fonts.body, fontSize: 11.5, lineHeight: 16, color: colors.muted }}>
                        {option.helper}
                      </AppText>
                    </Pressable>
                  );
                })}
              </View>
            </Field>

            {!canWhatsApp && !canEmail ? (
              <Notice tone="danger" title="Sin medio de contacto disponible">
                {side === 'talent'
                  ? 'Esta PYME todavía no agrega WhatsApp ni correo. Prueba con otra oportunidad o pídele que actualice su ficha.'
                  : 'Esta persona todavía no agrega WhatsApp ni correo. Pídele que complete su perfil o prueba con otro candidato.'}
              </Notice>
            ) : (
              <>
                <Field
                  label={channel === 'WhatsApp' ? 'Mensaje para WhatsApp' : 'Mensaje para correo'}
                  hint="puedes editarlo antes de abrir"
                  error={error ?? undefined}
                >
                  <Input
                    value={message}
                    onChangeText={(text) => {
                      setMessage(text);
                      if (error) setError(null);
                    }}
                    multiline
                    maxLength={520}
                    style={{ minHeight: isMobile ? 124 : 112 }}
                    accessibilityLabel="Mensaje de contacto directo"
                  />
                </Field>

                <Notice tone={side === 'talent' ? 'lime' : 'coral'} title="Enfocado en primer empleo" icon="heart">
                  <AppText variant="small" style={{ color: side === 'talent' ? '#3D560B' : '#8A321E' }}>
                    {side === 'talent'
                      ? 'No necesitas título ni práctica: cuéntale lo que sabes hacer y muestra interés por aprender. El mensaje sugerido ya resume tus habilidades y evidencia.'
                      : 'No exijas experiencia formal: pregúntale por su evidencia, su interés por aprender y propongan una conversación o prueba práctica.'}
                  </AppText>
                </Notice>

                <Notice tone="info" title="Cómo funciona en este prototipo" icon="external-link">
                  <AppText variant="small" color={colors.inkSoft}>
                    Al continuar se abrirá {channel === 'WhatsApp' ? 'WhatsApp' : 'tu correo'} con el mensaje listo para que tú lo envíes. Desde PrimerPega no se envía nada automáticamente; el contacto queda registrado en este dispositivo para que ambos lados lo vean.
                  </AppText>
                </Notice>
              </>
            )}

            <View style={styles.footer}>
              <Button
                label="Cancelar"
                variant="outline"
                size="md"
                onPress={onClose}
                style={isMobile ? { flexGrow: 1 } : undefined}
              />
              <Button
                label={actionLabel}
                icon={channel === 'WhatsApp' ? 'message-circle' : 'mail'}
                iconPosition="left"
                variant={side === 'talent' ? 'primary' : 'coral'}
                size="md"
                disabled={!canSend}
                onPress={handleConfirm}
                style={isMobile ? { flexGrow: 1 } : undefined}
              />
            </View>

            <AppText style={{ fontFamily: fonts.body, fontSize: 11, lineHeight: 16, color: colors.muted, textAlign: 'center' }}>
              Contactas directo a {recipientRole}. No hay postulación ni espera de aceptación.
            </AppText>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
  },
  sheet: {
    width: '100%',
    maxWidth: 580,
    backgroundColor: colors.surface,
    borderRadius: 26,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.line,
  },
  sheetContent: {
    gap: 14,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.bgAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recipientCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderRadius: radii.md,
    padding: 12,
  },
  recipientIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  channelCard: {
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.md,
    padding: 12,
    gap: 8,
  },
  channelIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.lineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
    gap: 9,
    paddingTop: 4,
  },
});
