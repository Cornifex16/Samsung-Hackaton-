# Datos sintéticos de PrimerPega

Documento de trazabilidad sobre los datos ficticios usados en el prototipo del **Hackathon Samsung Innovation Campus 2026**.

## 1. Declaración de origen

Todos los perfiles de talento, PYMES, cargos, descripciones de necesidades, logros, contactos y conexiones incluidas en la aplicación son **ficticios** y fueron redactados manualmente para la demo. No provienen de scraping, bases de datos reales ni registros de postulantes.

- No corresponden a personas ni empresas reales.
- Cualquier parecido con nombres o situaciones reales es coincidencia.
- No contienen RUT, direcciones, fechas de nacimiento ni otros datos personales reales.
- Los nombres de PYMES y personas son inventados para ilustrar los flujos.
- Los WhatsApp y correos de contacto son valores de ejemplo claramente ficticios: usan los prefijos `+56 9 5555 01xx` (talento) y `+56 9 5555 02xx` (PYMES), y el dominio `demo.primerpega.cl`. No existen ni deben usarse como datos reales.

## 2. Archivos que contienen los datos

| Archivo | Contenido |
|---|---|
| `src/data/synthetic.ts` | 12 talentos sintéticos (`SYNTHETIC_TALENTS`), 10 PYMES sintéticas (`SYNTHETIC_COMPANIES`) y atajos de demo (`TALENT_EXAMPLES`, `COMPANY_EXAMPLES`). |
| `src/data/catalog.ts` | Catálogo de habilidades, alias, relaciones entre habilidades, comunas/regiones, áreas, prioridades, tipos de evidencia y límites para la renta flexible. |
| `src/data/omiles.ts` | Directorio de derivación a las OMIL de las 12 comunas del catálogo, con enlaces oficiales verificados a páginas de OMIL/empleo municipal y, cuando existen, a sus portales de ofertas laborales (`offersUrl`). Para Talca, sin página municipal activa de OMIL, se enlaza su ficha oficial en la BNE. No contiene datos personales ni perfiles ficticios: es información institucional pública de referencia. |

## 3. Talentos ficticios (12)

| Nombre | Comuna | Perfil / interés principal |
|---|---|---|
| Camila Rojas | Maipú | Analista de datos junior · Python, SQL, Power BI |
| Matías Fuentes | Puente Alto | Trainee de datos · Excel, SQL, Python |
| Fernanda Soto | Ñuñoa | Community manager junior · contenido y redes |
| Nicolás Araya | Valparaíso | Soporte TI y operaciones |
| Valentina Muñoz | San Bernardo | Atención al cliente y coordinación |
| Diego Sepúlveda | Concepción | Asistente contable-administrativo |
| Antonia Lagos | Providencia | Diseñadora junior · Figma, Canva y contenido digital |
| Benjamín Torres | Quilicura | Operaciones y logística · Inventario, Excel y rutas |
| Javiera Castillo | Talca | Asistente administrativa · Excel, redacción y atención |
| Ignacio Pérez | Las Condes | Desarrollador junior · Python, SQL y Machine Learning |
| Martina Herrera | Santiago Centro | Analista de marketing y datos |
| Tomás Riquelme | Maipú | Soporte técnico y e-commerce |

Cada perfil incluye habilidades, intereses, prioridades, una renta objetivo numérica flexible, un WhatsApp y un correo ficticios para el contacto directo, y 2–3 logros con descripciones que simulan evidencia de autoaprendizaje, proyectos personales, trabajos informales, emprendimientos, voluntariados, prácticas, estudios o certificaciones. Los perfiles no exigen título ni práctica: la evidencia puede venir de cualquier trayectoria. Por ejemplo, Camila Rojas usa el WhatsApp ficticio `+56 9 5555 0101` y el correo `camila.rojas@demo.primerpega.cl`.

## 4. PYMES ficticias (10)

| PYME | Sector | Comuna | Rol publicado |
|---|---|---|---|
| DataWise Consultores | Tecnología y consultoría | Las Condes | Trainee en análisis de datos |
| Café Cordillera | Retail y alimentos | Providencia | Community manager junior |
| Andina Logística | Logística y transporte | Quilicura | Analista de datos junior para operaciones |
| Estudio Tributario Maipo | Servicios profesionales | Santiago Centro | Asistente contable-administrativo |
| Tienda Luma | Comercio electrónico | Ñuñoa | Asistente de e-commerce y ventas |
| Clínica Dental Sonrisa Sur | Salud | San Bernardo | Recepcionista y coordinador/a de pacientes |
| Verde Raíz | Agroindustria | Colina | Soporte TI y control de inventario |
| Agencia Brota | Marketing y diseño | Ñuñoa | Diseñador/a junior de contenido digital |
| Constructora Bahía | Construcción | Valparaíso | Asistente de control de proyectos |
| Mercado Local | Retail y alimentos | Concepción | Soporte técnico y digitalización de inventario |

Cada PYME declara descripción de la necesidad, habilidades requeridas, experiencia realmente necesaria (sin título obligatorio), condiciones (modalidad, jornada, renta flexible, vacantes), sellos/beneficios y un WhatsApp y correo ficticios de contacto. Por ejemplo, DataWise Consultores usa el WhatsApp ficticio `+56 9 5555 0201` y el correo `contacto@datawise.demo.primerpega.cl`.

## 5. Atajos de demo

- **Talento:** Camila (datos), Fernanda (marketing), Benjamín (operaciones). Al pulsarlos se carga el perfil sintético y se guarda localmente para mostrar el dashboard de inmediato.
- **PYME:** DataWise (datos), Café Cordillera (marketing), Andina Logística (operaciones).

Los perfiles cargados como ejemplo quedan marcados con la etiqueta «Perfil de ejemplo» o «PYME de ejemplo». Al editarlos se convierten en perfiles locales del dispositivo.

## 6. Fuente de las cifras de contexto

La portada muestra tres cifras del problema, tomadas del **Kit del Jurado Hackathon SIC 2026**:

| Cifra | Dato | Fuente citada en el kit |
|---|---|---|
| 24,4% | Tasa de desocupación juvenil (15–24 años) | INE, trimestre julio–septiembre 2026 |
| 2,5× | Relación con la tasa nacional de desocupación | INE, trimestre julio–septiembre 2026 |
| ~48% | Participación de las mipymes en el empleo | Kit del Jurado SIC 2026 |

Estas cifras son contenido informativo estático; la aplicación no consume ni procesa microdatos del INE.

## 7. Datos creados por el usuario en la demo

Cuando una persona usa los formularios, los datos que ingresa (incluido el WhatsApp o correo de contacto directo y los mensajes registrados) se guardan solo en su dispositivo con `AsyncStorage` bajo la clave `primerpega:state:v1`. No se envían a ningún servidor. Al confirmar un contacto, la app abre WhatsApp (`wa.me`) o el correo (`mailto:`) con el mensaje listo para que la persona lo envíe desde su aplicación externa; no se envía nada automáticamente. El botón **Borrar mis datos locales** del pie de página elimina el perfil de talento, la ficha de PYME y los contactos directos registrados.

En la demo se recomienda usar solo datos ficticios también en los formularios, ya que el prototipo está diseñado para mostrar el flujo sin manejar información personal real.

## 8. Cómo mantener la separación entre datos reales y ficticios

- No reemplazar los perfiles sintéticos por datos reales sin actualizar este documento, el aviso de privacidad de la interfaz y el plan de tratamiento de datos.
- Si se agregan nuevos ejemplos, mantener la etiqueta `isExample: true` y nombres claramente ficticios.
- Cualquier integración futura con datos reales debe contar con consentimiento informado, minimización y medidas de seguridad antes de salir del entorno local.
