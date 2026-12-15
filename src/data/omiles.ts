/**
 * Directorio comunal de OMIL (Oficinas Municipales de Intermediación Laboral).
 * Cada entrada enlaza al sitio oficial de la municipalidad o de su oficina de empleo.
 * Los datos de contacto pueden cambiar: la tarjeta invita a revisar el sitio oficial.
 */

export interface OmilEntry {
  commune: string;
  name: string;
  municipality: string;
  region: string;
  website: string;
  websiteLabel: string;
}

export const OMIL_FALLBACK_URL = 'https://www.bne.cl/home';

export const OMIL_DIRECTORY: Record<string, OmilEntry> = {
  'Santiago Centro': {
    commune: 'Santiago Centro',
    name: 'OMIL Santiago',
    municipality: 'Municipalidad de Santiago',
    region: 'Región Metropolitana',
    website: 'https://www.munistgo.cl/direccion-de-desarrollo-comunitario-2/desarrollo-economico-local/',
    websiteLabel: 'Desarrollo Económico Local · Municipalidad de Santiago',
  },
  Providencia: {
    commune: 'Providencia',
    name: 'OMIL Providencia',
    municipality: 'Municipalidad de Providencia',
    region: 'Región Metropolitana',
    website: 'https://www.providencia.cl/',
    websiteLabel: 'Sitio oficial de la Municipalidad de Providencia',
  },
  'Las Condes': {
    commune: 'Las Condes',
    name: 'OMIL Las Condes',
    municipality: 'Municipalidad de Las Condes',
    region: 'Región Metropolitana',
    website: 'https://www.lascondes.cl/servicios/empleo-y-emprendimiento',
    websiteLabel: 'Empleo y Emprendimiento · Municipalidad de Las Condes',
  },
  'Ñuñoa': {
    commune: 'Ñuñoa',
    name: 'OMIL Ñuñoa',
    municipality: 'Municipalidad de Ñuñoa',
    region: 'Región Metropolitana',
    website: 'https://www.nunoa.cl/',
    websiteLabel: 'Sitio oficial de la Municipalidad de Ñuñoa',
  },
  'Maipú': {
    commune: 'Maipú',
    name: 'OMIL Maipú',
    municipality: 'Municipalidad de Maipú',
    region: 'Región Metropolitana',
    website: 'https://www.maipu.cl/omil',
    websiteLabel: 'OMIL · Municipalidad de Maipú',
  },
  'Puente Alto': {
    commune: 'Puente Alto',
    name: 'OMIL Puente Alto',
    municipality: 'Municipalidad de Puente Alto',
    region: 'Región Metropolitana',
    website: 'https://www.mpuentealto.cl/',
    websiteLabel: 'Sitio oficial de la Municipalidad de Puente Alto',
  },
  'San Bernardo': {
    commune: 'San Bernardo',
    name: 'OMIL San Bernardo',
    municipality: 'Municipalidad de San Bernardo',
    region: 'Región Metropolitana',
    website: 'https://www.sanbernardo.cl/ofertas-laborales/',
    websiteLabel: 'Ofertas laborales y OMIL · Municipalidad de San Bernardo',
  },
  Quilicura: {
    commune: 'Quilicura',
    name: 'OMIL Quilicura',
    municipality: 'Municipalidad de Quilicura',
    region: 'Región Metropolitana',
    website: 'https://muniquilicura.cl/',
    websiteLabel: 'Sitio oficial de la Municipalidad de Quilicura',
  },
  Colina: {
    commune: 'Colina',
    name: 'OMIL Colina',
    municipality: 'Municipalidad de Colina',
    region: 'Región Metropolitana',
    website: 'https://www.colina.cl/omil',
    websiteLabel: 'OMIL · Municipalidad de Colina',
  },
  'Valparaíso': {
    commune: 'Valparaíso',
    name: 'OMIL Valparaíso',
    municipality: 'Municipalidad de Valparaíso',
    region: 'Región de Valparaíso',
    website: 'https://municipalidaddevalparaiso.cl/',
    websiteLabel: 'Sitio oficial de la Municipalidad de Valparaíso',
  },
  'Concepción': {
    commune: 'Concepción',
    name: 'OMIL Concepción',
    municipality: 'Municipalidad de Concepción',
    region: 'Región del Biobío',
    website: 'https://concepcion.cl/informacion-e-inscripciones-en-linea-omil/',
    websiteLabel: 'Información e inscripciones OMIL · Municipalidad de Concepción',
  },
  Talca: {
    commune: 'Talca',
    name: 'OMIL Talca',
    municipality: 'Municipalidad de Talca',
    region: 'Región del Maule',
    website: 'https://www.talca.cl/',
    websiteLabel: 'Sitio oficial de la Municipalidad de Talca',
  },
};

export function getOmilForCommune(commune: string): OmilEntry | null {
  return OMIL_DIRECTORY[commune] ?? null;
}
