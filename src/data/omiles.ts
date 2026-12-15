/**
 * Directorio comunal de OMIL (Oficinas Municipales de Intermediación Laboral).
 * Cada entrada enlaza a una página oficial y accesible de la OMIL, del servicio
 * municipal de empleo o de sus ofertas laborales. Los datos de contacto pueden
 * cambiar: la tarjeta invita a revisar el sitio oficial antes de asistir.
 *
 * URLs verificadas en diciembre de 2026. Si una municipalidad no mantiene una
 * página activa de OMIL (caso de Talca), se enlaza su ficha oficial en la BNE.
 */

export interface OmilEntry {
  commune: string;
  name: string;
  municipality: string;
  region: string;
  /** Página oficial de la OMIL o del servicio municipal de empleo. */
  website: string;
  /** Frase que completa "Se abrirá ..." en el aviso de la tarjeta. */
  websiteLabel: string;
  /** Portal o página oficial con ofertas laborales de la comuna, si existe. */
  offersUrl?: string;
  /** Etiqueta del botón principal; por defecto "Ir a mi OMIL". */
  actionLabel?: string;
  /** Aviso específico cuando el destino no es el sitio municipal de la OMIL. */
  note?: string;
}

export const OMIL_FALLBACK_URL = 'https://www.bne.cl/home';

export const OMIL_DIRECTORY: Record<string, OmilEntry> = {
  'Santiago Centro': {
    commune: 'Santiago Centro',
    name: 'OMIL Santiago',
    municipality: 'Municipalidad de Santiago',
    region: 'Región Metropolitana',
    website: 'https://www.munistgo.cl/direccion-de-desarrollo-comunitario-2/desarrollo-economico-local/',
    websiteLabel: 'el sitio de Desarrollo Económico Local de la Municipalidad de Santiago',
  },
  Providencia: {
    commune: 'Providencia',
    name: 'OMIL Providencia',
    municipality: 'Municipalidad de Providencia',
    region: 'Región Metropolitana',
    website: 'https://providencia.cl/provi/site/artic/20200930/pags/20200930185543.html',
    websiteLabel: 'la página de Empleo de la Municipalidad de Providencia',
  },
  'Las Condes': {
    commune: 'Las Condes',
    name: 'OMIL Las Condes',
    municipality: 'Municipalidad de Las Condes',
    region: 'Región Metropolitana',
    website: 'https://www.lascondes.cl/servicios/empleo-y-emprendimiento',
    websiteLabel: 'el sitio de Empleo y Emprendimiento de la Municipalidad de Las Condes',
    offersUrl: 'https://lascondes.omil.cl/',
  },
  'Ñuñoa': {
    commune: 'Ñuñoa',
    name: 'OMIL Ñuñoa',
    municipality: 'Municipalidad de Ñuñoa',
    region: 'Región Metropolitana',
    website:
      'https://www.nunoa.cl/direcciones-y-coorporaciones/direccion-de-emprendimiento-pymes-e-innovacion/oficina-de-empleo-de-nunoa-omil/',
    websiteLabel: 'la página de la Oficina de Empleo de Ñuñoa (OMIL)',
    offersUrl:
      'https://www.nunoa.cl/direcciones-y-coorporaciones/direccion-de-emprendimiento-pymes-e-innovacion/oficina-de-empleo-de-nunoa-omil/oferta-laborales/',
  },
  'Maipú': {
    commune: 'Maipú',
    name: 'OMIL Maipú',
    municipality: 'Municipalidad de Maipú',
    region: 'Región Metropolitana',
    website: 'https://www.maipu.cl/omil/ofertas',
    websiteLabel: 'la página de Ofertas Laborales OMIL de la Municipalidad de Maipú',
    actionLabel: 'Ver ofertas OMIL',
  },
  'Puente Alto': {
    commune: 'Puente Alto',
    name: 'OMIL Puente Alto',
    municipality: 'Municipalidad de Puente Alto',
    region: 'Región Metropolitana',
    website: 'https://omilpuentealto.trabajando.cl/page/conoce-mas-de-omil-puente-alto',
    websiteLabel: 'la página de servicios de la OMIL de Puente Alto',
    offersUrl: 'https://omilpuentealto.trabajando.cl/',
  },
  'San Bernardo': {
    commune: 'San Bernardo',
    name: 'OMIL San Bernardo',
    municipality: 'Municipalidad de San Bernardo',
    region: 'Región Metropolitana',
    website: 'https://www.sanbernardo.cl/ofertas-laborales/',
    websiteLabel: 'la página de OMIL y ofertas laborales de la Municipalidad de San Bernardo',
  },
  Quilicura: {
    commune: 'Quilicura',
    name: 'OMIL Quilicura',
    municipality: 'Municipalidad de Quilicura',
    region: 'Región Metropolitana',
    website: 'https://ww2.muniquilicura.cl/omil-2/',
    websiteLabel: 'la página de la OMIL de Quilicura',
    offersUrl: 'https://ww2.muniquilicura.cl/oportunidades-laborales/',
  },
  Colina: {
    commune: 'Colina',
    name: 'OMIL Colina',
    municipality: 'Municipalidad de Colina',
    region: 'Región Metropolitana',
    website: 'https://www.colina.cl/omil/',
    websiteLabel: 'la página de la OMIL de Colina',
    offersUrl: 'https://www.colina.cl/departamento-de-empleo/',
  },
  'Valparaíso': {
    commune: 'Valparaíso',
    name: 'OMIL Valparaíso',
    municipality: 'Municipalidad de Valparaíso',
    region: 'Región de Valparaíso',
    website: 'https://www.munivalpo.cl/omil/',
    websiteLabel: 'el sitio de la OMIL de Valparaíso',
    offersUrl: 'https://www.munivalpo.cl/omil/Publicacion.aspx?Tipo=Oferta',
  },
  'Concepción': {
    commune: 'Concepción',
    name: 'OMIL Concepción',
    municipality: 'Municipalidad de Concepción',
    region: 'Región del Biobío',
    website: 'https://concepcion.cl/informacion-e-inscripciones-en-linea-omil/',
    websiteLabel: 'la página de información e inscripciones en línea de la OMIL de Concepción',
  },
  Talca: {
    commune: 'Talca',
    name: 'OMIL Talca',
    municipality: 'Municipalidad de Talca',
    region: 'Región del Maule',
    website: 'https://www.bne.cl/listado-omil?comuna=Talca',
    websiteLabel: 'la ficha oficial de OMIL Talca en la Bolsa Nacional de Empleo (SENCE)',
    actionLabel: 'Ver ficha en BNE',
    note: 'La Municipalidad de Talca no mantiene una página activa de su OMIL. Se abrirá su ficha oficial en la Bolsa Nacional de Empleo (SENCE); revisa dirección y teléfono antes de asistir.',
  },
};

export function getOmilForCommune(commune: string): OmilEntry | null {
  return OMIL_DIRECTORY[commune] ?? null;
}
