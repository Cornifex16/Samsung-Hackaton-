export {
  ALL_SKILLS,
  AREA_RELATIONS,
  RELATED_SKILLS,
  SKILL_BY_ID,
  regionOf,
  skillLabel,
} from '../data/catalog';

/** Normaliza una habilidad personalizada para usarla como clave de comparación. */
export function normalizeLabel(label: string): string {
  return label
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}
