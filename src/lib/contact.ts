import { Linking } from 'react-native';

/** Utilidades de contacto directo para PrimerPega (WhatsApp y correo). */

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

export function isValidWhatsapp(value: string): boolean {
  const digits = digitsOnly(value);
  return digits.length >= 8 && digits.length <= 15;
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function firstNameOf(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return '';
  return trimmed.split(/\s+/)[0] ?? trimmed;
}

/** Mensaje sugerido desde el talento hacia una PYME. Enfocado en primer empleo. */
export function buildTalentMessage({
  contactName,
  companyName,
  roleTitle,
  matchedSkills,
  topAchievementTitle,
}: {
  contactName?: string;
  companyName: string;
  roleTitle: string;
  matchedSkills: string[];
  topAchievementTitle?: string;
}): string {
  const greeting = contactName?.trim() ? `Hola ${firstNameOf(contactName)}` : `Hola equipo de ${companyName}`;
  const skills = matchedSkills.length > 0 ? ` Tengo habilidades en ${matchedSkills.slice(0, 3).join(', ')}.` : '';
  const evidence = topAchievementTitle ? ` Como evidencia, armé «${topAchievementTitle}».` : '';
  return `${greeting}, vi la oportunidad de ${roleTitle} en ${companyName} en PrimerPega y me gustaría conversar.${skills}${evidence} Busco mi primer empleo y me encantaría conocer más del puesto. ¿Conversamos?`;
}

/** Mensaje sugerido desde una PYME hacia el talento. Enfocado en primer empleo. */
export function buildCompanyMessage({
  candidateName,
  contactName,
  companyName,
  roleTitle,
  matchedSkills,
  topAchievementTitle,
}: {
  candidateName: string;
  contactName?: string;
  companyName: string;
  roleTitle: string;
  matchedSkills: string[];
  topAchievementTitle?: string;
}): string {
  const intro = contactName?.trim()
    ? `Soy ${contactName.trim()} de ${companyName}`
    : `Te escribimos de ${companyName}`;
  const skills = matchedSkills.length > 0 ? ` Nos interesaron tus habilidades en ${matchedSkills.slice(0, 3).join(', ')}.` : '';
  const evidence = topAchievementTitle ? ` Vi que tienes evidencia en «${topAchievementTitle}».` : '';
  return `Hola ${firstNameOf(candidateName)}, ${intro}. Vimos tu perfil en PrimerPega y nos gustaría conversar sobre ${roleTitle}.${skills}${evidence} Sabemos que buscas tu primer empleo y nos gustaría conocer tu potencial. ¿Conversamos?`;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  return `https://wa.me/${digitsOnly(phone)}?text=${encodeURIComponent(message)}`;
}

export function buildMailtoUrl(email: string, subject: string, body: string): string {
  return `mailto:${email.trim()}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildReplyMessage({
  candidateName,
  contactName,
  companyName,
  roleTitle,
}: {
  candidateName: string;
  contactName?: string;
  companyName: string;
  roleTitle: string;
}): string {
  const intro = contactName?.trim() ? `Soy ${contactName.trim()} de ${companyName}` : `Te escribimos de ${companyName}`;
  return `Hola ${firstNameOf(candidateName)}, gracias por escribirnos. ${intro} y nos encantó tu perfil en PrimerPega. Nos gustaría conversar sobre ${roleTitle} y conocer más de tu interés por aprender. ¿Tienes unos minutos esta semana?`;
}

export function buildContactSubject({
  side,
  fromName,
  roleTitle,
  companyName,
}: {
  side: 'talent' | 'company';
  fromName: string;
  roleTitle: string;
  companyName: string;
}): string {
  return side === 'talent'
    ? `Hola desde PrimerPega: ${fromName} y la oportunidad de ${roleTitle} en ${companyName}`
    : `Oportunidad de primer empleo en ${companyName}: ${roleTitle}`;
}

export async function openExternalLink(url: string): Promise<void> {
  try {
    await Linking.openURL(url);
  } catch {
    // Si el navegador o dispositivo bloquea la apertura, el contacto ya quedó registrado.
  }
}
