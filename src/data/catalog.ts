import type {
  AchievementType,
  Availability,
  CompanySize,
  ExperienceLevel,
  Journey,
  Modality,
} from '../types';

export interface Commune {
  name: string;
  region: string;
}

export const COMMUNES: Commune[] = [
  { name: 'Santiago Centro', region: 'Región Metropolitana' },
  { name: 'Providencia', region: 'Región Metropolitana' },
  { name: 'Las Condes', region: 'Región Metropolitana' },
  { name: 'Ñuñoa', region: 'Región Metropolitana' },
  { name: 'Maipú', region: 'Región Metropolitana' },
  { name: 'Puente Alto', region: 'Región Metropolitana' },
  { name: 'San Bernardo', region: 'Región Metropolitana' },
  { name: 'Quilicura', region: 'Región Metropolitana' },
  { name: 'Colina', region: 'Región Metropolitana' },
  { name: 'Valparaíso', region: 'Región de Valparaíso' },
  { name: 'Concepción', region: 'Región del Biobío' },
  { name: 'Talca', region: 'Región del Maule' },
];

export const MODALITIES: Modality[] = ['Presencial', 'Híbrido', 'Remoto'];
export const JOURNEYS: Journey[] = ['Full-time', 'Part-time', 'Por turnos'];
export const AVAILABILITIES: Availability[] = ['Inmediata', 'En 2 semanas', 'En 1 mes'];
export const COMPANY_SIZES: CompanySize[] = ['Micro', 'Pequeña', 'Mediana'];
export const EXPERIENCE_LEVELS: ExperienceLevel[] = [
  'Sin experiencia previa',
  'Proyectos o autoaprendizaje',
  'Práctica o hasta 1 año',
];

export const EXPERIENCE_LEVEL_DESCRIPTIONS: Record<ExperienceLevel, string> = {
  'Sin experiencia previa': 'No se exige título ni práctica: se aprende en el puesto.',
  'Proyectos o autoaprendizaje': 'Cuentan portafolio, cursos libres, proyectos propios o pololos.',
  'Práctica o hasta 1 año': 'Experiencia inicial acotada y no excluyente.',
};

export const ACHIEVEMENT_TYPES: AchievementType[] = [
  'Autoaprendizaje',
  'Proyecto personal',
  'Trabajo informal',
  'Emprendimiento',
  'Voluntariado',
  'Cuidados y apoyo familiar',
  'Certificación',
  'Práctica o pasantía',
  'Proyecto académico',
];

export const SECTORS = [
  'Tecnología y consultoría',
  'Retail y alimentos',
  'Logística y transporte',
  'Servicios profesionales',
  'Marketing y diseño',
  'Salud',
  'Agroindustria',
  'Construcción',
  'Comercio electrónico',
];

export const AREAS = [
  'Tecnología y datos',
  'Marketing y contenido',
  'Administración y finanzas',
  'Operaciones y logística',
  'Atención al cliente',
  'Diseño',
];

export const AREA_RELATIONS: Record<string, string[]> = {
  'Tecnología y datos': ['Administración y finanzas', 'Operaciones y logística'],
  'Marketing y contenido': ['Diseño', 'Atención al cliente'],
  'Administración y finanzas': ['Operaciones y logística', 'Tecnología y datos'],
  'Operaciones y logística': ['Administración y finanzas', 'Atención al cliente'],
  'Atención al cliente': ['Marketing y contenido', 'Operaciones y logística'],
  'Diseño': ['Marketing y contenido'],
};

export const PRIORITY_OPTIONS = [
  { id: 'Aprendizaje', description: 'Mentoría y espacio para aprender' },
  { id: 'Flexibilidad', description: 'Horarios flexibles o teletrabajo' },
  { id: 'Estabilidad', description: 'Contrato y proyección' },
  { id: 'Propósito', description: 'Impacto y comunidad' },
  { id: 'Ambiente joven', description: 'Equipo cercano y dinámico' },
];

/** Renta objetivo flexible: cualquier monto líquido mensual dentro de un rango amplio. */
export const SALARY_BOUNDS = {
  min: 100000,
  max: 10000000,
  step: 10000,
} as const;

export const DEFAULT_TALENT_SALARY = 700000;
export const DEFAULT_COMPANY_SALARY = 750000;

export interface SkillDef {
  id: string;
  label: string;
  aliases: string[];
}

export interface SkillGroup {
  id: string;
  label: string;
  skills: SkillDef[];
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'tech',
    label: 'Tecnología y datos',
    skills: [
      { id: 'python', label: 'Python', aliases: ['python', 'pandas', 'numpy'] },
      { id: 'sql', label: 'SQL', aliases: ['sql', 'mysql', 'postgresql', 'postgres', 'bases de datos', 'base de datos'] },
      { id: 'excel', label: 'Excel avanzado', aliases: ['excel', 'planillas', 'hojas de calculo', 'tablas dinamicas'] },
      { id: 'powerbi', label: 'Power BI', aliases: ['power bi', 'powerbi', 'tableau', 'looker'] },
      { id: 'data', label: 'Análisis de datos', aliases: ['analisis de datos', 'analitica de datos', 'visualizacion de datos', 'estadistica', 'data analytics', 'analisis exploratorio'] },
      { id: 'ml', label: 'Machine Learning', aliases: ['machine learning', 'aprendizaje automatico', 'deep learning', 'modelos predictivos', 'inteligencia artificial'] },
      { id: 'react', label: 'Desarrollo web (React/JS)', aliases: ['react', 'javascript', 'typescript', 'desarrollo web', 'frontend', 'html', 'css'] },
      { id: 'soporte', label: 'Soporte TI', aliases: ['soporte ti', 'soporte tecnico', 'mesa de ayuda', 'hardware', 'redes informaticas', 'configuracion de equipos'] },
    ],
  },
  {
    id: 'design',
    label: 'Diseño y comunicación',
    skills: [
      { id: 'redes', label: 'Redes sociales', aliases: ['redes sociales', 'instagram', 'tiktok', 'community manager', 'contenido digital', 'redes'] },
      { id: 'canva', label: 'Canva', aliases: ['canva', 'piezas graficas', 'material grafico', 'plantillas'] },
      { id: 'figma', label: 'Figma / UX', aliases: ['figma', 'ux', 'ui', 'prototipado', 'diseno de interfaces', 'manual de marca'] },
      { id: 'redaccion', label: 'Redacción y copy', aliases: ['redaccion', 'redactar', 'redacte', 'copywriting', 'copy', 'textos', 'contenido escrito', 'comunicacion escrita', 'guiones', 'guion'] },
    ],
  },
  {
    id: 'business',
    label: 'Gestión, ventas y operaciones',
    skills: [
      { id: 'atencion', label: 'Atención de público', aliases: ['atencion de publico', 'atencion al cliente', 'atencion al usuario', 'atencion de clientes', 'recepcion', 'call center', 'clientes'] },
      { id: 'ventas', label: 'Ventas', aliases: ['ventas', 'comercial', 'vendedor', 'ecommerce', 'comercio electronico', 'pedidos'] },
      { id: 'inventario', label: 'Inventario', aliases: ['inventario', 'bodega', 'stock', 'reposicion', 'conteo'] },
      { id: 'logistica', label: 'Logística', aliases: ['logistica', 'transporte', 'despacho', 'despachos', 'rutas', 'cadena de suministro'] },
      { id: 'contabilidad', label: 'Contabilidad básica', aliases: ['contabilidad', 'conciliacion', 'boletas', 'facturacion', 'facturas', 'tributario'] },
      { id: 'admin', label: 'Gestión administrativa', aliases: ['gestion administrativa', 'administracion', 'remuneraciones', 'documentacion', 'agenda', 'archivo'] },
      { id: 'ingles', label: 'Inglés', aliases: ['ingles', 'english', 'b2'] },
    ],
  },
];

export const ALL_SKILLS: SkillDef[] = SKILL_GROUPS.flatMap((group) => group.skills);

export const SKILL_BY_ID: Record<string, SkillDef> = Object.fromEntries(
  ALL_SKILLS.map((skill) => [skill.id, skill]),
);

export const SKILL_GROUP_BY_ID: Record<string, SkillGroup> = Object.fromEntries(
  SKILL_GROUPS.flatMap((group) => group.skills.map((skill) => [skill.id, group])),
);

/** Afinidades parciales entre habilidades. Se usan solo cuando no hay coincidencia directa. */
const RELATED_PAIRS: [string, string][] = [
  ['python', 'data'],
  ['python', 'sql'],
  ['python', 'ml'],
  ['sql', 'data'],
  ['sql', 'powerbi'],
  ['sql', 'excel'],
  ['excel', 'data'],
  ['excel', 'powerbi'],
  ['excel', 'admin'],
  ['excel', 'contabilidad'],
  ['excel', 'inventario'],
  ['excel', 'soporte'],
  ['powerbi', 'data'],
  ['data', 'ml'],
  ['react', 'soporte'],
  ['react', 'figma'],
  ['soporte', 'inventario'],
  ['redes', 'canva'],
  ['redes', 'redaccion'],
  ['redes', 'ventas'],
  ['redes', 'figma'],
  ['canva', 'figma'],
  ['canva', 'redaccion'],
  ['redaccion', 'atencion'],
  ['redaccion', 'ingles'],
  ['redaccion', 'admin'],
  ['atencion', 'ventas'],
  ['atencion', 'admin'],
  ['ventas', 'inventario'],
  ['inventario', 'logistica'],
  ['logistica', 'admin'],
  ['contabilidad', 'admin'],
];

export const RELATED_SKILLS: Record<string, string[]> = (() => {
  const map: Record<string, string[]> = {};
  for (const skill of ALL_SKILLS) map[skill.id] = [];
  for (const [a, b] of RELATED_PAIRS) {
    map[a].push(b);
    map[b].push(a);
  }
  return map;
})();

export function skillLabel(id: string): string {
  return SKILL_BY_ID[id]?.label ?? id;
}

export function regionOf(commune: string): string {
  return COMMUNES.find((item) => item.name === commune)?.region ?? '';
}

export function communeExists(commune: string): boolean {
  return COMMUNES.some((item) => item.name === commune);
}

/** Catálogo de habilidades para los formularios: incluye todas las de la lista + las personalizadas. */
export function skillOptionsWithCustom(customSkills: string[]): { id: string; label: string }[] {
  const seen = new Set<string>();
  const items: { id: string; label: string }[] = [];
  for (const raw of customSkills) {
    const label = raw.trim();
    if (!label) continue;
    const key = label.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    items.push({ id: `custom:${label}`, label });
  }
  return items;
}

export const SKILL_LABEL_BY_OPTION = (optionId: string, customSkills: string[]): string => {
  if (optionId.startsWith('custom:')) return optionId.slice(7);
  return skillLabel(optionId);
};
