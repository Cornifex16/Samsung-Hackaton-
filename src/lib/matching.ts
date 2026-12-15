import {
  ALL_SKILLS,
  AREA_RELATIONS,
  RELATED_SKILLS,
  SKILL_BY_ID,
  normalizeLabel,
  regionOf,
  skillLabel,
} from './skills';
import type {
  Achievement,
  CandidateMatch,
  CompanyMatch,
  CompanyProfile,
  MatchResult,
  MatchTone,
  PerspectiveNarrative,
  RelatedSkill,
  TalentProfile,
} from '../types';

/**
 * Motor de afinidad explicable de PrimerPega.
 *
 * No es una caja negra: cada punto del score viene de un dato que la persona
 * o la PYME escribió en el formulario.
 *
 *   Score = 45% habilidades + 20% logros/evidencia + 20% condiciones + 15% intereses/cultura
 *
 * - Habilidades: coincidencia directa, habilidades relacionadas y habilidades
 *   detectadas en el texto libre de la necesidad.
 * - Logros/evidencia: cruce entre logros y necesidad + calidad de la evidencia
 *   (concreción, números, verbos de acción, resultados).
 * - Condiciones: modalidad, ubicación, jornada, disponibilidad y renta.
 * - Intereses/cultura: área de interés y prioridades compartidas.
 *
 * Todo corre localmente en el dispositivo, sin modelos externos ni envío de datos.
 */

const STOPWORDS = new Set([
  'de', 'la', 'el', 'en', 'y', 'a', 'los', 'las', 'un', 'una', 'unos', 'unas', 'que', 'con', 'por',
  'para', 'sin', 'al', 'del', 'se', 'su', 'sus', 'como', 'mas', 'pero', 'o', 'u', 'e', 'nos',
  'nuestra', 'nuestro', 'nuestras', 'nuestros', 'necesitamos', 'buscamos', 'apoyo', 'persona',
  'alguien', 'junior', 'equipo', 'trabajo', 'trabajar', 'sobre', 'entre', 'desde', 'hasta', 'cada',
  'ser', 'estar', 'son', 'es', 'tan', 'muy', 'lo', 'le', 'les', 'ya', 'si', 'no', 'ni', 'mediante',
  'traves', 'tambien', 'ademas', 'etc', 'sus', 'nuestro', 'nuestra', 'tiene', 'tener', 'hace',
  'hacen', 'donde', 'cuando', 'para', 'todo', 'toda', 'todos', 'todas', 'otro', 'otra', 'este',
  'esta', 'estos', 'estas', 'ese', 'esa', 'esos', 'esas', 'fue', 'fui', 'era', 'han', 'hay',
  'muy', 'mas', 'menos', 'segun', 'solo', 'sola', 'junto', 'junta', 'traves', 'mediante',
  'ordenar', 'construir', 'gestionar', 'apoyar', 'crear', 'disenar', 'redactar', 'responder',
  'analizar', 'detectar', 'visualizar', 'actualizar', 'publicar', 'coordinar', 'recibir', 'registrar',
  'resolver', 'automatizar', 'consolidar', 'preparar', 'revisar', 'entregar', 'mantener', 'contar',
  'planificar', 'adaptar', 'valoramos', 'iniciativa', 'ganas', 'aprender', 'previa', 'diario',
  'diaria', 'usamos', 'usaremos', 'podra', 'puede', 'debe', 'deben', 'valor', 'valora', 'clave',
]);

const ACTION_VERBS =
  /\b(constru|logr|desarroll|cre|disen|implement|automatiz|coordin|gestion|analic|analiz|mejor|reduj|reduje|aument|organic|lider|propuse|registr|digitalic|clasif|document|mantuve|complete|apoye|ayude|cuide|cuido|ensene|colabore|participe|atiend|vendi|di soporte|entrene|produje|maquete|prototipe|cree|arme|subi|pase|alcanc|evite)\w*/;

const RESULT_WORDS =
  /\b(resultado|impacto|ahorr|reduccion|reduj|reduje|redujimos|aument|mejor|eficiencia|ventas|crecimiento|precision|exito|superavit|visitantes|seguidores|horas|porcentaje|fondos|pedidos)\w*/;

export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Stemming ligero en español para comparar texto libre sin depender de una librería externa. */
function stemToken(token: string): string {
  let t = token;
  if (t.length >= 7) {
    const suffixes = ['aciones', 'acion', 'amientos', 'amiento', 'imientos', 'imiento', 'ancias', 'ancia', 'adores', 'adoras', 'mente'];
    for (const suffix of suffixes) {
      if (t.endsWith(suffix) && t.length - suffix.length >= 4) {
        t = t.slice(0, -suffix.length);
        break;
      }
    }
    if (t !== token) return t;
  }
  if (t.length >= 6) {
    if (t.endsWith('es')) t = t.slice(0, -2);
    else if (t.endsWith('s')) t = t.slice(0, -1);
    else if (t.endsWith('ar') || t.endsWith('er') || t.endsWith('ir')) t = t.slice(0, -2);
  }
  if (t.length >= 6 && /[aeo]$/.test(t)) t = t.slice(0, -1);
  return t;
}

function tokenize(text: string): string[] {
  return normalizeText(text)
    .split(/\s+/)
    .filter((token) => token.length > 2 && !STOPWORDS.has(token))
    .map(stemToken);
}

function paddedNormalized(text: string): string {
  return ` ${normalizeText(text)} `;
}

function includesPhrase(paddedText: string, phrase: string): boolean {
  const normalized = normalizeText(phrase);
  if (!normalized) return false;
  return paddedText.includes(` ${normalized} `);
}

/** Detecta habilidades del catálogo mencionadas explícitamente en un texto libre. */
export function extractSkillsFromText(text: string): string[] {
  const padded = paddedNormalized(text);
  const found: string[] = [];
  for (const skill of ALL_SKILLS) {
    if (skill.aliases.some((alias) => includesPhrase(padded, alias))) {
      found.push(skill.id);
    }
  }
  return found;
}

interface SkillRef {
  key: string;
  label: string;
  catalogId?: string;
}

function buildSkillRefs(catalogIds: string[], customSkills: string[]): SkillRef[] {
  const seen = new Set<string>();
  const refs: SkillRef[] = [];
  for (const id of catalogIds) {
    if (!SKILL_BY_ID[id] || seen.has(id)) continue;
    seen.add(id);
    refs.push({ key: id, label: skillLabel(id), catalogId: id });
  }
  for (const raw of customSkills) {
    const label = raw.trim();
    if (!label) continue;
    const key = `custom:${normalizeLabel(label)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    refs.push({ key, label });
  }
  return refs;
}

function candidateDirectKeys(talent: TalentProfile): Set<string> {
  const keys = new Set<string>();
  for (const id of talent.skills) {
    if (SKILL_BY_ID[id]) keys.add(id);
  }
  for (const raw of talent.customSkills) {
    const label = raw.trim();
    if (label) keys.add(`custom:${normalizeLabel(label)}`);
  }
  return keys;
}

function talentTextOf(talent: TalentProfile): string {
  return [
    talent.headline,
    ...talent.achievements.map((achievement) => `${achievement.title}. ${achievement.description}`),
    talent.customSkills.join('. '),
  ].join('. ');
}

function modalityCompatibility(companyModality: string, talentModality: string): number {
  if (companyModality === talentModality) return 1;
  const table: Record<string, number> = {
    'Remoto>Híbrido': 0.85,
    'Remoto>Presencial': 0.55,
    'Híbrido>Remoto': 0.9,
    'Híbrido>Presencial': 0.75,
    'Presencial>Híbrido': 0.65,
    'Presencial>Remoto': 0.25,
  };
  return table[`${companyModality}>${talentModality}`] ?? 0.5;
}

function locationCompatibility(company: CompanyProfile, talent: TalentProfile): number {
  if (company.modality === 'Remoto') return 1;
  if (company.comuna === talent.comuna) return 1;
  const sameRegion = regionOf(company.comuna) !== '' && regionOf(company.comuna) === regionOf(talent.comuna);
  if (sameRegion) return company.modality === 'Híbrido' ? 0.8 : 0.7;
  return company.modality === 'Híbrido' ? 0.35 : 0.2;
}

function journeyCompatibility(companyJourney: string, talentJourney: string): number {
  if (companyJourney === talentJourney) return 1;
  if (companyJourney === 'Part-time' && talentJourney === 'Full-time') return 0.6;
  if (companyJourney === 'Full-time' && talentJourney === 'Part-time') return 0.55;
  return 0.5;
}

function availabilityScore(availability: string): number {
  if (availability === 'Inmediata') return 1;
  if (availability === 'En 2 semanas') return 0.85;
  return 0.7;
}

function salaryCompatibility(salaryOffered: number, expected: number): number {
  // Funciona con cualquier monto flexible (no hay rangos cerrados):
  // si la oferta cubre la expectativa, compatibilidad total; si no, se evalúa la brecha relativa.
  if (expected <= salaryOffered) return 1;
  if (expected <= salaryOffered * 1.1) return 0.75;
  if (expected <= salaryOffered * 1.25) return 0.45;
  return 0.15;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function pct(value: number): number {
  return Math.round(clamp01(value) * 100);
}

function qualityOfAchievement(achievement: Achievement): number {
  const description = normalizeText(achievement.description);
  let quality = 0.2;
  if (description.length >= 50) quality += 0.15;
  if (description.length >= 105) quality += 0.1;
  if (/\d/.test(description)) quality += 0.2;
  if (ACTION_VERBS.test(description)) quality += 0.15;
  if (RESULT_WORDS.test(description)) quality += 0.15;
  // Todos los tipos de evidencia pesan igual: autoaprendizaje, proyectos propios,
  // trabajos informales, cuidados, voluntariados o experiencias formales.
  quality += 0.08;
  return clamp01(quality);
}

function labelForScore(score: number): { label: string; tone: MatchTone } {
  if (score >= 80) return { label: 'Match fuerte', tone: 'strong' };
  if (score >= 65) return { label: 'Buen encaje', tone: 'good' };
  if (score >= 50) return { label: 'Encaje parcial', tone: 'partial' };
  return { label: 'Para explorar', tone: 'low' };
}

function formatMoney(value: number): string {
  return `$${Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

function firstNameOf(name: string): string {
  return name.trim().split(/\s+/)[0] || name;
}

export function computeMatch(company: CompanyProfile, talent: TalentProfile): MatchResult {
  const explicitRefs = buildSkillRefs(company.requiredSkills, company.customSkills);
  const needText = [company.roleTitle, company.needDescription, ...explicitRefs.map((ref) => ref.label)].join('. ');
  const talentText = talentTextOf(talent);
  const directKeys = candidateDirectKeys(talent);
  const candidateExtracted = new Set(extractSkillsFromText(talentText));

  // Habilidades mencionadas en la descripción que la PYME no marcó en los chips.
  const inferredIds = extractSkillsFromText(company.needDescription).filter(
    (id) => !explicitRefs.some((ref) => ref.key === id),
  );
  const inferredRefs: SkillRef[] = inferredIds.map((id) => ({
    key: id,
    label: skillLabel(id),
    catalogId: id,
  }));

  interface WeightedRef extends SkillRef {
    weight: number;
  }
  const weightedRefs: WeightedRef[] = [
    ...explicitRefs.map((ref) => ({ ...ref, weight: 1 })),
    ...inferredRefs.map((ref) => ({ ...ref, weight: 0.65 })),
  ];

  const relatedSkills: RelatedSkill[] = [];
  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];
  const detailByKey = new Map<string, { credit: number; via: 'direct' | 'related' | 'evidence' | 'none'; relatedHave?: string }>();

  let totalWeight = 0;
  let totalCredit = 0;

  for (const ref of weightedRefs) {
    totalWeight += ref.weight;
    let credit = 0;
    let via: 'direct' | 'related' | 'evidence' | 'none' = 'none';
    let relatedHave: string | undefined;

    if (directKeys.has(ref.key)) {
      credit = 1;
      via = 'direct';
    } else if (ref.catalogId) {
      const relatedId = RELATED_SKILLS[ref.catalogId]?.find((id) => directKeys.has(id));
      const relatedCredit = relatedId ? 0.5 : 0;
      const evidenceCredit = candidateExtracted.has(ref.catalogId) ? 0.72 : 0;
      if (evidenceCredit > relatedCredit) {
        credit = evidenceCredit;
        via = 'evidence';
      } else if (relatedId) {
        credit = relatedCredit;
        via = 'related';
        relatedHave = relatedId;
      }
    } else if (includesPhrase(paddedNormalized(talentText), ref.label)) {
      credit = 0.72;
      via = 'evidence';
    }

    totalCredit += credit * ref.weight;
    detailByKey.set(ref.key, { credit, via, relatedHave });

    if (via === 'direct') {
      matchedSkills.push(ref.label);
    } else if (via === 'related' && ref.catalogId && relatedHave) {
      relatedSkills.push({ have: skillLabel(relatedHave), need: ref.label });
    } else if (via === 'evidence') {
      relatedSkills.push({ have: 'Evidencia en logros', need: ref.label });
    }
  }

  for (const ref of explicitRefs) {
    const detail = detailByKey.get(ref.key);
    if (!detail || detail.via !== 'direct') missingSkills.push(ref.label);
  }

  const skillsScore = totalWeight > 0 ? clamp01(totalCredit / totalWeight) : 0.5;

  // ---------- Logros y evidencia ----------
  const needTokens = new Set(tokenize(needText));
  const talentTokens = new Set(tokenize(`${talentText} ${talent.headline}`));
  let overlap = 0;
  for (const token of talentTokens) {
    if (needTokens.has(token)) overlap += 1;
  }
  const textRelevance = needTokens.size > 0 ? clamp01(overlap / Math.max(5, Math.min(needTokens.size, 14))) : 0;

  let skillEvidenceTotal = 0;
  for (const ref of weightedRefs) {
    const detail = detailByKey.get(ref.key);
    skillEvidenceTotal += (detail ? detail.credit : 0) * ref.weight;
  }
  const skillRelevance = totalWeight > 0 ? clamp01(skillEvidenceTotal / totalWeight) : 0;
  const evidenceRelevance = 0.55 * textRelevance + 0.45 * skillRelevance;

  const achievementQuality = talent.achievements.length
    ? talent.achievements.reduce((sum, achievement) => sum + qualityOfAchievement(achievement), 0) / talent.achievements.length
    : 0;

  let topAchievement: Achievement | undefined;
  let topAchievementValue = -1;
  for (const achievement of talent.achievements) {
    const achievementTokens = tokenize(`${achievement.title} ${achievement.description}`);
    const hits = achievementTokens.filter((token) => needTokens.has(token)).length;
    const relevance = clamp01(hits / Math.max(4, Math.min(needTokens.size, 12)));
    const value = 0.55 * qualityOfAchievement(achievement) + 0.45 * relevance;
    if (value > topAchievementValue) {
      topAchievementValue = value;
      topAchievement = achievement;
    }
  }

  const evidenceScore = talent.achievements.length
    ? clamp01(0.5 * evidenceRelevance + 0.5 * achievementQuality)
    : 0;
  const evidenceHighlights = [...talent.achievements]
    .sort((a, b) => qualityOfAchievement(b) - qualityOfAchievement(a))
    .slice(0, 2)
    .map((achievement) => achievement.title);

  // ---------- Condiciones ----------
  const modalityFit = modalityCompatibility(company.modality, talent.modality);
  const locationFit = locationCompatibility(company, talent);
  const journeyFit = journeyCompatibility(company.journey, talent.journey);
  const availabilityFit = availabilityScore(talent.availability);
  const salaryFit = salaryCompatibility(company.salary, talent.expectedSalary);

  const conditionsScore = clamp01(
    0.35 * modalityFit + 0.25 * locationFit + 0.15 * journeyFit + 0.1 * availabilityFit + 0.15 * salaryFit,
  );

  // ---------- Intereses y cultura ----------
  const areaExact = talent.interests.includes(company.area);
  const areaRelated = !areaExact && (AREA_RELATIONS[company.area] ?? []).some((area) => talent.interests.includes(area));
  const areaFit = talent.interests.length === 0 ? 0.4 : areaExact ? 1 : areaRelated ? 0.65 : 0.15;
  const sharedPriorities = talent.priorities.filter((priority) => company.offers.includes(priority));
  const priorityFit =
    talent.priorities.length === 0 || company.offers.length === 0
      ? 0.4
      : clamp01(sharedPriorities.length / talent.priorities.length);
  const interestsScore = clamp01(0.55 * areaFit + 0.45 * priorityFit);

  const rawScore = 0.45 * skillsScore + 0.2 * evidenceScore + 0.2 * conditionsScore + 0.15 * interestsScore;
  const score = Math.round(rawScore * 100);
  const { label, tone } = labelForScore(score);

  // ---------- Narrativa para cada lado ----------
  const explicitDirect = explicitRefs.filter((ref) => detailByKey.get(ref.key)?.via === 'direct').map((ref) => ref.label);
  const inferredDirect = inferredRefs.filter((ref) => detailByKey.get(ref.key)?.via === 'direct').map((ref) => ref.label);
  const candidateFirst = firstNameOf(talent.name);
  const topTitle = topAchievement ? `«${topAchievement.title}»` : '';
  const totalAchievements = talent.achievements.length;

  const talentReasons: string[] = [];
  const companyReasons: string[] = [];

  if (explicitDirect.length > 0) {
    const list = explicitDirect.join(', ');
    talentReasons.push(`Coincides directamente en ${explicitDirect.length} de ${explicitRefs.length} habilidades clave: ${list}.`);
    companyReasons.push(`${candidateFirst} coincide directamente en ${explicitDirect.length} de ${explicitRefs.length} habilidades clave: ${list}.`);
  } else if (relatedSkills.length > 0) {
    const rel = relatedSkills[0];
    talentReasons.push(`Aún no coincides directo en las habilidades clave, pero ${rel.have} se acerca a ${rel.need}.`);
    companyReasons.push(`${candidateFirst} no tiene todas las habilidades clave, pero ${rel.have} se relaciona con ${rel.need}.`);
  } else if (explicitRefs.length > 0) {
    talentReasons.push(`Todavía no hay coincidencia directa con las habilidades clave de esta vacante.`);
    companyReasons.push(`${candidateFirst} aún no muestra coincidencias directas con las habilidades clave.`);
  }

  if (inferredDirect.length > 0) {
    const list = inferredDirect.join(', ');
    talentReasons.push(`También aparecen en tu perfil habilidades que detectamos en la descripción: ${list}.`);
    companyReasons.push(`Detectamos ${list} en tu descripción y también aparecen en el perfil de ${candidateFirst}.`);
  }

  if (topAchievement && evidenceScore >= 0.55) {
    talentReasons.push(
      totalAchievements > 1
        ? `Tu logro ${topTitle} aporta evidencia concreta y se conecta con la necesidad (${totalAchievements} logros en total).`
        : `Tu logro ${topTitle} aporta evidencia concreta y se conecta con la necesidad.`,
    );
    companyReasons.push(
      totalAchievements > 1
        ? `El logro ${topTitle} de ${candidateFirst} aporta evidencia concreta; el perfil suma ${totalAchievements} logros.`
        : `${candidateFirst} respalda su perfil con el logro ${topTitle}.`,
    );
  } else if (topAchievement) {
    talentReasons.push(`Tu logro ${topTitle} es un buen punto de partida, aunque puedes hacerlo más específico con resultados y números.`);
    companyReasons.push(`${candidateFirst} tiene el logro ${topTitle}, aunque falta más detalle sobre su impacto.`);
  } else {
    talentReasons.push(`Aún no has añadido ejemplos de lo que sabes hacer. Puedes conversar ahora y completarlos después.`);
    companyReasons.push(`${candidateFirst} aún no ha añadido ejemplos; una conversación o actividad práctica puede ayudar a conocer su potencial.`);
  }

  const conditionReasonsTalent: string[] = [];
  const conditionReasonsCompany: string[] = [];
  if (modalityFit >= 0.99) {
    conditionReasonsTalent.push(`La modalidad ${company.modality.toLowerCase()} coincide con tu preferencia.`);
    conditionReasonsCompany.push(`La modalidad ${company.modality.toLowerCase()} coincide con su preferencia.`);
  } else if (modalityFit >= 0.8) {
    conditionReasonsTalent.push(`La modalidad ${company.modality.toLowerCase()} es cercana a tu preferencia (${talent.modality.toLowerCase()}).`);
    conditionReasonsCompany.push(`La modalidad ${company.modality.toLowerCase()} es cercana a su preferencia (${talent.modality.toLowerCase()}).`);
  }
  if (locationFit >= 0.99) {
    const text =
      company.modality === 'Remoto'
        ? 'El puesto es remoto, sin barrera de ubicación.'
        : `Vacante y perfil están en la misma comuna (${company.comuna}).`;
    conditionReasonsTalent.push(text);
    conditionReasonsCompany.push(text);
  } else if (locationFit >= 0.7) {
    const text = `Ambos están en la ${regionOf(company.comuna)}.`;
    conditionReasonsTalent.push(text);
    conditionReasonsCompany.push(text);
  }
  if (journeyFit >= 0.99) {
    conditionReasonsTalent.push(`La jornada ${company.journey.toLowerCase()} calza con lo que buscas.`);
    conditionReasonsCompany.push(`La jornada ${company.journey.toLowerCase()} calza con su disponibilidad.`);
  }
  if (salaryFit >= 0.99) {
    conditionReasonsTalent.push(`La renta ofrecida (${formatMoney(company.salary)}) cubre tu expectativa (${formatMoney(talent.expectedSalary)}).`);
    conditionReasonsCompany.push(`La renta ofrecida (${formatMoney(company.salary)}) cubre su expectativa (${formatMoney(talent.expectedSalary)}).`);
  }
  talentReasons.push(...conditionReasonsTalent.slice(0, 2));
  companyReasons.push(...conditionReasonsCompany.slice(0, 2));

  if (areaExact) {
    talentReasons.push(`El área ${company.area} está entre tus intereses.`);
    companyReasons.push(`El área de la vacante (${company.area}) está entre sus intereses.`);
  } else if (areaRelated) {
    talentReasons.push(`Tu interés por ${talent.interests[0]} se relaciona con el área ${company.area}.`);
    companyReasons.push(`Su interés por ${talent.interests[0]} se relaciona con el área ${company.area}.`);
  }
  if (sharedPriorities.length > 0) {
    const list = sharedPriorities.join(', ');
    talentReasons.push(`Compartes ${sharedPriorities.length} prioridad${sharedPriorities.length > 1 ? 'es' : ''} con el sello de la PYME: ${list}.`);
    companyReasons.push(`Comparten ${sharedPriorities.length} prioridad${sharedPriorities.length > 1 ? 'es' : ''}: ${list}.`);
  }

  // ---------- Brechas ----------
  const talentGaps: string[] = [];
  const companyGaps: string[] = [];
  for (const ref of explicitRefs) {
    const detail = detailByKey.get(ref.key);
    if (!detail || detail.via === 'direct') continue;
    if (detail.via === 'related' && detail.relatedHave) {
      talentGaps.push(`No tienes ${ref.label} directamente; tu ${skillLabel(detail.relatedHave)} se acerca.`);
      companyGaps.push(`No domina ${ref.label} directamente; tiene afinidad con ${skillLabel(detail.relatedHave)}.`);
    } else if (detail.via === 'evidence') {
      talentGaps.push(`${ref.label} aparece en tus logros, pero no está declarada en tus habilidades.`);
      companyGaps.push(`${ref.label} aparece en sus logros, pero no está declarada como habilidad.`);
    } else {
      talentGaps.push(`Falta evidencia de ${ref.label} en tu perfil.`);
      companyGaps.push(`Falta evidencia de ${ref.label} en el perfil.`);
    }
  }
  if (modalityFit < 0.8) {
    talentGaps.push(`La vacante es ${company.modality.toLowerCase()} y tu preferencia es ${talent.modality.toLowerCase()}.`);
    companyGaps.push(`${candidateFirst} prefiere ${talent.modality.toLowerCase()} y la vacante es ${company.modality.toLowerCase()}.`);
  }
  if (locationFit < 0.7) {
    const sameRegion = regionOf(company.comuna) !== '' && regionOf(company.comuna) === regionOf(talent.comuna);
    const regionNote = sameRegion ? '' : ' (regiones distintas)';
    talentGaps.push(`La vacante está en ${company.comuna} y tú estás en ${talent.comuna}${regionNote}.`);
    companyGaps.push(`Vive en ${talent.comuna} y la vacante está en ${company.comuna}${regionNote}.`);
  }
  if (journeyFit < 0.8) {
    talentGaps.push(`La vacante es ${company.journey.toLowerCase()} y buscas ${talent.journey.toLowerCase()}.`);
    companyGaps.push(`Busca ${talent.journey.toLowerCase()} y la vacante es ${company.journey.toLowerCase()}.`);
  }
  if (salaryFit < 0.8) {
    talentGaps.push(`Tu expectativa (${formatMoney(talent.expectedSalary)}) supera la renta ofrecida (${formatMoney(company.salary)}).`);
    companyGaps.push(`Su expectativa (${formatMoney(talent.expectedSalary)}) supera la renta ofrecida (${formatMoney(company.salary)}).`);
  }
  if (!areaExact && !areaRelated && talent.interests.length > 0) {
    talentGaps.push(`Tu interés principal es ${talent.interests[0]}, mientras la vacante se ubica en ${company.area}.`);
    companyGaps.push(`Su interés principal es ${talent.interests[0]}, mientras la vacante se ubica en ${company.area}.`);
  }
  if (sharedPriorities.length === 0 && talent.priorities.length > 0 && company.offers.length > 0) {
    talentGaps.push(`Ninguna de tus prioridades coincide con el sello que ofrece la PYME.`);
    companyGaps.push(`Sus prioridades no coinciden con el sello que ofrece la PYME.`);
  }
  if (availabilityFit < 0.8) {
    companyGaps.push(`Su disponibilidad es "${talent.availability.toLowerCase()}".`);
  }
  if (talentGaps.length === 0) talentGaps.push(
    explicitRefs.length + inferredRefs.length === 0
      ? 'Sin brechas críticas: Requisitos por definir. No se puede comprobar afinidad de habilidades todavía.'
      : 'Sin brechas críticas: tu perfil cubre lo esencial de la vacante.',
  );
  if (companyGaps.length === 0) companyGaps.push(
    explicitRefs.length + inferredRefs.length === 0
      ? 'Sin brechas críticas: Requisitos por definir. El valor neutral no demuestra habilidades.'
      : 'Sin brechas críticas: el perfil cubre lo esencial de la vacante.',
  );

  // ---------- Recomendación ----------
  const firstMissing = missingSkills[0];
  const topEvidenceTitle = topAchievement ? `«${topAchievement.title}»` : null;

  let talentRecommendation: string;
  if (firstMissing) {
    talentRecommendation = topEvidenceTitle
      ? `Escribe directo por WhatsApp o correo destacando ${topEvidenceTitle}. Si quieres, practica ${firstMissing} para la conversación.`
      : `Escribe directo por WhatsApp o correo. Si quieres, practica ${firstMissing} para la conversación.`;
  } else if (score >= 80) {
    talentRecommendation = topEvidenceTitle
      ? `Escribe directo por WhatsApp o correo y lleva ${topEvidenceTitle} como tu mejor carta de presentación.`
      : `Escribe directo por WhatsApp o correo: tu perfil calza muy bien con lo que busca ${company.name}.`;
  } else {
    talentRecommendation = topAchievement
      ? `Escribe directo por WhatsApp o correo y conecta tus logros con la necesidad de ${company.name}.`
      : `Escribe directo por WhatsApp o correo para conocer la necesidad de ${company.name}.`;
  }

  let companyRecommendation: string;
  if (firstMissing) {
    companyRecommendation = `Escribe a ${candidateFirst} por WhatsApp o correo para conversar y evalúa ${firstMissing} con un ejercicio práctico.`;
  } else if (score >= 80) {
    companyRecommendation = topAchievement
      ? `Escribe a ${candidateFirst} por WhatsApp o correo y pídele que cuente cómo logró ${topEvidenceTitle}.`
      : `Escribe a ${candidateFirst} por WhatsApp o correo para conversar sobre la necesidad.`;
  } else {
    companyRecommendation = topEvidenceTitle
      ? `Escribe a ${candidateFirst} por WhatsApp o correo para conversar sobre ${topEvidenceTitle}.`
      : `Escribe a ${candidateFirst} por WhatsApp o correo para conocer sus intereses y disposición a aprender.`;
  }

  const narrativeForTalent: PerspectiveNarrative = {
    reasons: talentReasons,
    gaps: talentGaps,
    recommendation: talentRecommendation,
  };
  const narrativeForCompany: PerspectiveNarrative = {
    reasons: companyReasons,
    gaps: companyGaps,
    recommendation: companyRecommendation,
  };

  return {
    score,
    label,
    tone,
    breakdown: {
      skills: pct(skillsScore),
      evidence: pct(evidenceScore),
      conditions: pct(conditionsScore),
      interests: pct(interestsScore),
    },
    matchedSkills,
    missingSkills,
    relatedSkills,
    inferredSkills: inferredRefs.map((ref) => ref.label),
    evidenceHighlights,
    topAchievement,
    narrative: {
      talent: narrativeForTalent,
      company: narrativeForCompany,
    },
  };
}

export function rankCompaniesForTalent(talent: TalentProfile, companies: CompanyProfile[]): CompanyMatch[] {
  return companies
    .map((company) => ({ company, match: computeMatch(company, talent) }))
    .sort((a, b) => b.match.score - a.match.score || a.company.name.localeCompare(b.company.name));
}

export function rankCandidatesForCompany(company: CompanyProfile, candidates: TalentProfile[]): CandidateMatch[] {
  return candidates
    .map((candidate) => ({ candidate, match: computeMatch(company, candidate) }))
    .sort((a, b) => b.match.score - a.match.score || a.candidate.name.localeCompare(b.candidate.name));
}
