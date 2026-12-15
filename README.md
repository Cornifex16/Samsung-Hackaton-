<p align="center">
  <img src="assets/icon.png" alt="Logo PegaPyme" width="112" />
</p>

<h1 align="center">PegaPyme</h1>

<p align="center"><strong>La primera pega no se adivina. Se encuentra con datos.</strong></p>

<p align="center">
  Prototipo funcional para el <strong>Hackathon Samsung Innovation Campus Chile 2026</strong><br />
  Desafío: <em>Tecnología al servicio de la empleabilidad juvenil</em> · Línea: <em>Acceso al primer empleo</em>
</p>

---

## Contenido

- [Resumen ejecutivo](#resumen-ejecutivo)
- [El problema](#el-problema)
- [Qué hace PegaPyme](#qué-hace-pegapyme)
- [Guion de demo en vivo](#guion-de-demo-en-vivo)
- [Stack tecnológico](#stack-tecnológico)
- [Cómo ejecutar el proyecto](#cómo-ejecutar-el-proyecto)
- [Arquitectura y estructura del repositorio](#arquitectura-y-estructura-del-repositorio)
- [Motor de análisis y matching explicable](#motor-de-análisis-y-matching-explicable)
- [Datos sintéticos, privacidad y seguridad](#datos-sintéticos-privacidad-y-seguridad)
- [Pruebas y calidad](#pruebas-y-calidad)
- [Alineación con el Kit del Jurado SIC 2026](#alineación-con-el-kit-del-jurado-sic-2026)
- [Viabilidad y hoja de ruta](#viabilidad-y-hoja-de-ruta)
- [Limitaciones conocidas](#limitaciones-conocidas)
- [Documentación relacionada](#documentación-relacionada)
- [Créditos y licencias](#créditos-y-licencias)

---

## Resumen ejecutivo

**PegaPyme** es una aplicación web responsive, desarrollada con **Expo React, TypeScript y React Native Web**, que conecta a personas que buscan su **primer empleo** con **PYMES chilenas** mediante un **matching determinista y explicable**.

El prototipo aborda dos barreras concretas del primer empleo en Chile:

1. **Talento joven sin trayectoria formal:** personas que no tienen título, práctica ni experiencia tradicional, pero que sí tienen habilidades, autoaprendizaje, proyectos personales, trabajos informales, voluntariado, cuidados u otras experiencias válidas que suelen quedar fuera de los currículums.
2. **PYMES sin procesos formales de selección:** empresas que necesitan cubrir una necesidad real pero no cuentan con filtros largos ni con herramientas para valorar evidencia no tradicional.

La plataforma entrega a cada lado un ranking explicable, con razones, brechas y un siguiente paso. El contacto ocurre de forma **directa y bidireccional por WhatsApp o correo**, sin postulaciones, invitaciones, aceptaciones ni chat interno.

> **Prototipo, no producto terminado.** PegaPyme fue diseñado para demostrar el flujo completo en vivo y para ser evaluado técnica y funcionalmente. No hay backend, login ni envío automático de mensajes.

### Datos del prototipo

| Elemento | Estado |
|---|---|
| Roles | Talento joven y PYME en una misma aplicación |
| Motores | Matching explicable, detección de habilidades en texto libre, preparación opcional y simulador hipotético |
| Persistencia | 100% local en el dispositivo (`AsyncStorage`) |
| Datos de ejemplo | 13 talentos y 10 PYMES ficticias, documentados |
| Backend / login | No requiere; sin cuentas ni servidores |
| Idiomas | Español (Chile) |
| Responsive | Probado en 390 px (móvil) y 1440 px (escritorio) |
| Stack principal | Expo SDK 58 · React 19 · TypeScript · React Native Web |
| Despliegue | Build estático en `dist/`, con configuración lista para Vercel |

---

## El problema

La empleabilidad juvenil es uno de los principales desafíos del mercado laboral chileno. Las cifras de contexto utilizadas en la portada provienen del **Kit del Jurado Hackathon SIC 2026**, que cita datos del **INE, trimestre julio–septiembre de 2026**:

| Cifra | Dato | Fuente citada |
|---|---|---|
| **24,4%** | Tasa de desocupación juvenil (15–24 años) | INE, jul–sep 2026 |
| **2,5×** | Relación con la tasa nacional de desocupación | INE, jul–sep 2026 |
| **~48%** | Participación de las mipymes en el empleo en Chile | Kit del Jurado SIC 2026 |

Estas cifras son contenido informativo estático: la aplicación no descarga ni procesa microdatos del INE. La portada las usa para dimensionar el problema y explicar por qué las PYMES son un actor estratégico para abrir el primer empleo.

### Usuarios y propuesta de valor

- **Talento joven:** puede empezar desde cero, sin habilidades, intereses ni logros declarados. Recibe un ranking de PYMES con explicación, filtro de oportunidades abiertas a principiantes, preparación opcional, simulación de aprendizaje y derivación a la OMIL de su comuna.
- **PYME:** describe su necesidad, condiciones y apertura a personas sin experiencia. Ve perfiles ordenados por afinidad, con evidencia y brechas, y puede iniciar o responder un contacto directo.

---

## Qué hace PegaPyme

### 1. Portada y contexto

- Presenta el problema con cifras del kit, una vista previa de un match explicable y los dos portales de entrada.
- Explica el motor de afinidad y las cuatro dimensiones del score.
- Resume la propuesta de privacidad, viabilidad y ruta de implementación.
- Incluye un bloque de viabilidad, privacidad y datos, además del pie de página con aviso de privacidad y borrado de datos locales.

### 2. Lado talento (buscador de primer empleo)

- **Formulario en 3 pasos con validación:**
  1. **Sobre ti:** nombre o seudónimo, titular opcional, comuna, modalidad preferida, jornada, disponibilidad, renta objetivo flexible (monto líquido libre entre $100.000 y $10.000.000) y WhatsApp y/o correo (al menos uno, validado).
  2. **Habilidades e intereses:** hasta 10 habilidades del catálogo o personalizadas, hasta 2 áreas de interés y hasta 3 prioridades; todo opcional. Incluye **preguntas de descubrimiento** sobre actividades cotidianas que sugieren habilidades; cada sugerencia se agrega solo con confirmación individual.
  3. **Evidencia y potencial:** hasta 4 logros con título, tipo y descripción. Los tipos de evidencia son autoaprendizaje, proyecto personal, trabajo informal, emprendimiento, voluntariado, cuidados y apoyo familiar, certificación, práctica o pasantía y proyecto académico; **todos pesan igual**. El paso es opcional.
- **Perfil desde cero:** es posible guardar un perfil sin habilidades, intereses, prioridades ni logros; el ranking sigue siendo finito y explicable.
- **Atajos de demo:** Alex (desde cero), Camila (datos), Fernanda (contenido) y Benjamín (logística).
- **Dashboard de resultados:**
  - Banner con el mejor encaje, cantidad de PYMES con 65% o más de afinidad y brecha más frecuente del top 3.
  - Filtro **Desde Cero** independiente del score: muestra las PYMES que declaran «Sin experiencia previa» sin aplicar un umbral de afinidad y conserva el orden del ranking. La etiqueta «Aprendizaje declarado» se muestra por separado.
  - Tarjetas con score, etiqueta, condiciones, razones, habilidades coincidentes, faltantes, relacionadas o inferidas, logro destacado y análisis expandible.
  - **Preparación opcional por oportunidad:** hasta tres acciones concretas (practicar una brecha real, pensar en evidencia si no hay logros y conversar con la PYME), con tiempo estimado y entregable. Incluye enlaces oficiales y generales a cursos de SENCE y certificación de ChileValora, sin afirmar afiliación ni gestionar inscripciones.
  - **Simulación de habilidad futura:** calcula el efecto hipotético de sumar una habilidad sobre una copia no persistida del perfil; nunca modifica el perfil real.
  - **Tarjeta OMIL de la comuna:** muestra la Oficina Municipal de Intermediación Laboral correspondiente, enlaza a su página oficial y, cuando existe, a sus ofertas laborales («Ver ofertas»). Si no hay ficha, ofrece la BNE; Talca enlaza su ficha oficial en la BNE con aviso explícito.
  - **Conexiones y contacto directo:** modal para elegir WhatsApp o correo, editar el mensaje y abrir la aplicación externa. Se registra el intento local sin confirmar envío ni recepción. Si la PYME mostrada es la publicación local del mismo dispositivo, se marca como propia y no permite iniciar un contacto nuevo; si ya existe conversación, sí permite continuar.

### 3. Lado PYME (empresas que quieren contratar talento joven)

- **Formulario en 3 pasos con validación:**
  1. **Tu PYME:** nombre, persona de contacto, WhatsApp y/o correo (al menos uno, validado), rubro, tamaño y comuna.
  2. **La necesidad:** cargo/rol, área, descripción del problema real, habilidades requeridas (catálogo o personalizadas) y experiencia realmente necesaria. Con **«Sin experiencia previa»** se pueden publicar **cero habilidades requeridas**; en los otros niveles se exigen al menos dos. El sistema detecta habilidades mencionadas en la descripción y avisa antes de guardar.
  3. **Condiciones y sello:** modalidad, jornada, renta ofrecida flexible, vacantes y sellos/beneficios (aprendizaje, flexibilidad, estabilidad, propósito, ambiente joven).
- **Atajos de demo:** DataWise (datos), Café Cordillera (marketing) y Andina Logística (operaciones).
- **Dashboard de resultados:**
  - Banner con mejor candidato, perfiles sobre 65% y brecha más frecuente.
  - Panel **Intentos desde talento** con los contactos preparados localmente, canal, mensaje, hora y botón **Preparar respuesta**.
  - Tarjetas de candidatos con monograma, score, condiciones, habilidades, evidencia/logros, brechas, análisis expandible y recomendación.
  - Panel **Actividad de tu PYME** con el último intento local por pareja.
  - Contacto directo por WhatsApp o correo y opción **Volver a escribir**.

### 4. Contacto directo sin postulaciones

- Los mensajes se generan según el rol, el puesto, el nombre y las habilidades o evidencia relevantes; siempre son editables antes de abrir la aplicación externa.
- Se usan enlaces `wa.me` y `mailto:`: PegaPyme **no envía mensajes automáticamente** ni confirma su entrega o recepción.
- Cada conexión se guarda localmente con `initiatedBy` y `lastContactBy`, sin estados de postulación, invitación, aceptación o rechazo.
- El mismo dispositivo permite ver la conversación desde ambos roles para demostrar el flujo completo sin backend.

### 5. Persistencia y control de datos

- Clave de almacenamiento local: `pegapyme:state:v1` en `AsyncStorage`.
- Se guardan `talentProfile`, `companyProfile` y `connections`.
- Los perfiles locales se integran al pool de match del otro rol (reemplazando al perfil sintético si comparten `id`).
- **Borrar mis datos locales** en el pie de página elimina todo tras confirmación en dos toques.
- Sin cuentas, cookies de terceros, analítica ni llamadas a servicios externos.

---

## Guion de demo en vivo

La presentación del hackathon considera **2 minutos de pitch + 1 minuto de prototipo**. Este recorrido permite mostrar el flujo completo en ese tiempo:

1. **Inicio (20 s):** portada con las cifras del problema, los dos portales y la explicación del motor. Mencionar que el prototipo funciona 100% local y con datos sintéticos.
2. **Talento desde cero (35 s):** entrar a **Soy talento** → cargar **Alex · desde cero**. Mostrar que tiene cero habilidades, intereses, prioridades y logros. Activar **Desde Cero** para ver PYMES abiertas a principiantes aunque la afinidad sea baja.
3. **Match explicable y preparación (35 s):** abrir el análisis del primer match: desglose del score, razones, brechas y siguiente paso. Abrir **Cómo prepararme para esta oportunidad** y simular una habilidad futura; recalcar que es hipotético y que el perfil no cambia.
4. **Contacto directo y OMIL (20 s):** abrir **Hablar directo**, editar el mensaje y mostrar el canal WhatsApp o correo. Cerrar sin enviar. Mostrar la tarjeta **Tu OMIL en [comuna]** con sus enlaces oficiales y, si corresponde, «Ver ofertas».
5. **Lado PYME (30 s):** cambiar a **Soy PYME** → cargar **DataWise · datos**. Mostrar el ranking de candidatos, el panel **Intentos desde talento** y **Preparar respuesta**.
6. **Cierre (20 s):** volver a **Soy talento** para ver la conexión registrada en ambos lados. Recordar que no hay postulaciones, que el envío ocurre fuera de la app y que el botón del pie permite reiniciar la demo con **Borrar mis datos locales**.

**Consejo:** antes de presentar, ejecutar `npm run web` o servir `dist/` y probar el recorrido una vez en el navegador que se usará en la demo. No usar datos personales reales en los formularios.

---

## Stack tecnológico

| Capa | Tecnología | Uso en el proyecto |
|---|---|---|
| Lenguaje | **TypeScript** `~6.0.3` (modo estricto) | Tipado de perfiles, conexiones, matches y utilidades |
| UI | **React** `19.3.0` + **React Native Web** `^0.21.4` | Componentes multiplataforma y render web responsive |
| Framework | **Expo** `~58.1.3` + **React Native** `0.88.2` | Desarrollo, fuentes, iconos y exportación web |
| Rutas / estado | **React state + Context API** | Navegación por estado (`home \| talent \| company`) y estado global |
| Persistencia | **@react-native-async-storage/async-storage** `2.2.0` | Perfiles locales y registro de conexiones en el dispositivo |
| Tipografías | `@expo-google-fonts/fraunces` y `@expo-google-fonts/plus-jakarta-sans` | Identidad visual; fuentes empaquetadas sin red |
| Iconografía | `@expo/vector-icons` (Feather) | Iconos de interfaz |
| Utilidades Expo | `expo-font`, `expo-linear-gradient`, `expo-status-bar`, `@expo/metro-runtime` | Carga de fuentes, gradientes, barra de estado y runtime web |
| Motor de datos | TypeScript puro | Normalización de texto, extracción de habilidades, scoring y simulador |
| Pruebas de dominio | **Node 24** (`node:test`) + **tsx** | 9 pruebas sobre matching, apertura, preparación, descubrimiento y simulación |
| Pruebas E2E | **Playwright** `^1.66.0` + Chrome instalado | Recorrido funcional completo sobre el build web |
| Despliegue | **Vercel** (estático) con `vercel.json` | Build `npm run build` → `dist/`, rewrite SPA y `cleanUrls` |
| Entorno | Node `24.x` (`.nvmrc` = `24`) | Versión fijada para desarrollo y despliegue |

### Decisión tecnológica

- **Sin backend:** reduce fricción para la demo, elimina costos de infraestructura y hace posible mostrar el flujo completo en un solo dispositivo.
- **Sin IA generativa ni APIs externas:** el componente de análisis de datos y lenguaje es un motor determinista local, auditable y sin costo por inferencia. Esto responde al criterio de **uso de IA o big data / análisis de datos** del kit desde una aproximación honesta: el valor está en el procesamiento de texto en español y el scoring explicable, no en una caja negra.
- **React Native Web + Expo:** una sola base de código permite apuntar a web, Android e iOS. Para la demo se usa la exportación web estática, que no requiere servidor de aplicación.
- **Accesibilidad:** botones y chips con roles y etiquetas ARIA, foco visible, contraste cuidado, controles táctiles sin depender de hover y contenido adaptable a móvil y escritorio.

---

## Cómo ejecutar el proyecto

### Requisitos previos

- **Node.js 24 LTS** (ver `.nvmrc` y `"engines": { "node": "24.x" }` en `package.json`)
- **npm 10 o superior**
- Para las pruebas E2E: **Google Chrome** instalado (Playwright usa `channel: 'chrome'`)
- No se requieren variables de entorno, base de datos ni servicios externos

### Instalación

```bash
git clone <url-del-repositorio>
cd Samsung-Hackaton-
npm ci
```

`npm ci` instala las dependencias exactas definidas en `package-lock.json`, incluyendo las dependencias de desarrollo (`typescript`, `tsx`, `playwright`).

### Correr en desarrollo (web)

```bash
npm run web
```

Expo inicia el servidor de desarrollo web y abre la aplicación en el navegador. Es la forma recomendada para la demo en vivo.

### Compilar y servir la versión estática

```bash
npm run build:web
# Alternativa: npm run build (alias usado por Vercel)

# Servir el contenido generado en dist/:
python3 -m http.server 8099 --directory dist
# Abrir http://localhost:8099
```

El resultado queda en `dist/` y puede publicarse en cualquier hosting estático o CDN.

### Comandos disponibles

| Comando | Qué hace |
|---|---|
| `npm start` | Inicia el servidor Expo (QR para Expo Go) |
| `npm run web` | Inicia Expo en modo web (demo en vivo) |
| `npm run android` | Abre la app en Android con Expo |
| `npm run ios` | Abre la app en iOS con Expo |
| `npm run typecheck` | Verifica tipos TypeScript sin emitir archivos (`tsc --noEmit`) |
| `npm test` | Ejecuta las 9 pruebas de dominio con Node y `tsx` |
| `npm run build:web` | Exporta la aplicación web estática a `dist/` |
| `npm run build` | Alias de `build:web`, requerido por `vercel.json` |
| `npm run build:web && npm run test:e2e` | Compila y ejecuta el recorrido E2E con Playwright y Chrome |
| `npm run test:e2e` | Ejecuta solo el E2E sobre un `dist/` ya compilado |

### Despliegue en Vercel

El repositorio incluye `vercel.json` con:

- `installCommand`: `npm ci`
- `buildCommand`: `npm run build`
- `outputDirectory`: `dist`
- `cleanUrls`: `true`
- Rewrite de todas las rutas a `/` para la SPA

No se necesita configurar un backend. El despliegue es estático y las fuentes viajan empaquetadas en el bundle.

---

## Arquitectura y estructura del repositorio

```text
.
├── App.tsx                         # Carga de fuentes, estilos web, provider, header y navegación por estado
├── index.ts                        # Punto de entrada Expo
├── app.json                        # Configuración Expo, iconos, splash y metadata web
├── vercel.json                     # Configuración de despliegue estático en Vercel
├── .nvmrc                          # Versión de Node (24)
├── assets/                         # Marca PegaPyme: iconos, splash, favicon y artefactos Android
├── docs/
│   ├── DATOS_SINTETICOS.md         # Origen y trazabilidad de datos ficticios, contactos y cifras
│   ├── IMPLEMENTACION_QA.md        # Evidencia de implementación, pruebas y alcance pendiente
│   └── REQUERIMIENTOS_ROADMAP_IA.md # Requerimientos futuros para evolución con IA (no implementado)
├── src/
│   ├── theme.ts                    # Paleta, tipografías, radios, sombras y layout
│   ├── types.ts                    # Tipos de perfiles, logros, conexiones y resultados de match
│   ├── components/
│   │   ├── Header.tsx              # Navegación responsive Inicio / Talento / PYME
│   │   ├── Footer.tsx              # Privacidad, enlaces y borrado de datos locales
│   │   ├── Logo.tsx                # Marca y wordmark PegaPyme
│   │   ├── PageHeader.tsx          # Cabecera de sección por rol
│   │   ├── ContactModal.tsx        # Contacto directo: canal, mensaje editable y avisos
│   │   └── ui.tsx                  # Librería de UI: botones, chips, cards, score, barras, inputs
│   ├── data/
│   │   ├── catalog.ts              # Habilidades, alias, relaciones, comunas, áreas, prioridades y renta
│   │   ├── omiles.ts               # Directorio OMIL de las 12 comunas y enlaces oficiales verificados
│   │   └── synthetic.ts            # 13 talentos y 10 PYMES ficticias + atajos de demo
│   ├── hooks/
│   │   └── useResponsive.ts        # Breakpoints móvil / tablet / escritorio
│   ├── lib/
│   │   ├── matching.ts             # Motor determinista de afinidad y narrativa por rol
│   │   ├── contact.ts              # Validación de contacto, mensajes sugeridos y enlaces wa.me/mailto
│   │   ├── skills.ts               # Normalización y catálogo de habilidades
│   │   ├── discover.ts             # Preguntas de descubrimiento y sugerencia de habilidades
│   │   ├── opening.ts              # Cálculo de apertura desde cero y aprendizaje declarado
│   │   ├── preparation.ts          # Acciones de preparación opcional por oportunidad
│   │   ├── opportunitySimulator.ts # Simulación hipotética sobre copia no persistida del perfil
│   │   ├── format.ts               # Formato CLP, plurales y tiempo relativo
│   │   ├── matching.test.ts        # Pruebas de determinismo y perfil desde cero
│   │   ├── opening.test.ts         # Pruebas de filtro Desde Cero
│   │   └── growth.test.ts          # Pruebas de preparación, descubrimiento y simulación
│   ├── screens/
│   │   ├── HomeScreen.tsx          # Portada, cifras, motor, portales y viabilidad
│   │   ├── TalentScreen.tsx        # Contenedor del flujo de talento
│   │   ├── CompanyScreen.tsx       # Contenedor del flujo de PYME
│   │   ├── talent/                 # TalentForm, TalentResults, CompanyMatchCard, OmilCard
│   │   └── company/                # CompanyForm, CompanyResults, CandidateMatchCard
│   └── state/
│       └── AppContext.tsx          # Estado global, persistencia local y acciones de contacto
├── tests/
│   └── e2e.cjs                     # Recorrido funcional Playwright sobre el build web
├── package.json                    # Dependencias, scripts y versión de Node
└── package-lock.json
```

### Flujo de estado

1. `App.tsx` carga fuentes, hidrata `AppContext` desde `AsyncStorage` y muestra `HomeScreen`, `TalentScreen` o `CompanyScreen` según el estado `view`.
2. Cada rol guarda su perfil local mediante `saveTalentProfile` o `saveCompanyProfile`.
3. Los dashboards calculan los rankings en memoria con `rankCompaniesForTalent` o `rankCandidatesForCompany`.
4. Al preparar un contacto, `ContactModal` valida el canal, genera el mensaje y abre `wa.me` o `mailto:`; luego `contactCompany` o `contactCandidate` registra el intento local.
5. `connections` se comparte entre ambos roles del mismo dispositivo; no existe estado de postulación ni sincronización remota.

---

## Motor de análisis y matching explicable

El componente central de análisis de datos está implementado en [`src/lib/matching.ts`](src/lib/matching.ts). Es un motor **determinista, local y auditable**: para el mismo par PYME–talento siempre entrega el mismo resultado, sin modelos externos ni aleatoriedad.

```text
Score = 45% habilidades + 20% logros/evidencia + 20% condiciones + 15% intereses/cultura
```

El resultado es un entero de 0 a 100. Los rankings desempatan alfabéticamente por nombre.

### 1. Habilidades (45%)

Para cada habilidad requerida por la PYME (marcada o detectada en su descripción) se calcula un crédito:

| Situación | Crédito |
|---|---|
| Coincidencia directa (catálogo o habilidad personalizada normalizada) | 1,00 |
| Aparece en el texto libre del perfil, titular o logros | 0,72 |
| Habilidad relacionada del catálogo (por ejemplo, Excel ↔ Power BI) | 0,50 |
| Habilidad inferida del texto libre de la necesidad de la PYME | peso 0,65 en el denominador |
| Sin coincidencia | 0,00 |

El score de habilidades es el crédito ponderado total dividido por el peso total de las referencias. Si la PYME no declaró ni mencionó habilidades, se usa un **valor neutral de 0,50** y la interfaz aclara que «Requisitos por definir» no demuestra competencias.

### 2. Logros y evidencia (20%)

- **Relevancia:** cruce de tokens con stemming ligero en español y stopwords entre la necesidad y el texto de logros/titular, combinado con la relevancia de habilidades.
- **Calidad de la evidencia:** evalúa extensión, presencia de números, verbos de acción y palabras de resultado/impacto en la descripción del logro.
- **Todos los tipos de evidencia pesan igual:** autoaprendizaje, proyecto personal, trabajo informal, emprendimiento, voluntariado, cuidados y apoyo familiar, certificación, práctica o proyecto académico.
- Se selecciona un **logro destacado** para mostrarlo en la tarjeta. Si la persona no agregó logros, la dimensión vale 0 y la narrativa invita a sumar evidencia sin bloquear el contacto.

### 3. Condiciones (20%)

Combinación ponderada de:

- **Modalidad (35%):** compatibilidad entre Presencial, Híbrido y Remoto.
- **Ubicación (25%):** misma comuna = 1; misma región = 0,8 híbrido / 0,7 presencial; región distinta = 0,35 híbrido / 0,2 presencial; remoto = 1.
- **Jornada (15%):** coincidencia exacta = 1; Full-time ↔ Part-time = 0,6 / 0,55; turnos = 0,5.
- **Disponibilidad (10%):** inmediata = 1; en 2 semanas = 0,85; en 1 mes = 0,7.
- **Renta (15%):** se comparan dos montos flexibles, sin tiers ni valores predefinidos. Expectativa ≤ oferta = 1; hasta 10% sobre la oferta = 0,75; hasta 25% = 0,45; más = 0,15. Ambos montos se ingresan libremente entre $100.000 y $10.000.000 líquidos mensuales.

### 4. Intereses y cultura (15%)

- **Área de interés (55%):** área exacta = 1; área relacionada = 0,65; sin relación = 0,15; sin intereses declarados = 0,4.
- **Prioridades compartidas (45%):** proporción de prioridades del talento presentes en el sello de la PYME. Si alguna de las dos partes no declara prioridades/sellos, se usa un valor neutral de 0,4.

### 5. Etiquetas y narrativa

| Score | Etiqueta |
|---|---|
| ≥ 80 | Match fuerte |
| ≥ 65 | Buen encaje |
| ≥ 50 | Encaje parcial |
| < 50 | Para explorar |

`computeMatch` devuelve desglose porcentual, habilidades coincidentes, faltantes, relacionadas e inferidas, evidencia destacada y una narrativa distinta para **talento** y **PYME**:

- `narrative.talent`: razones priorizadas, brechas (habilidades, modalidad, ubicación, jornada, renta, área, prioridades) y recomendación de siguiente paso.
- `narrative.company`: la misma información desde la perspectiva de la empresa para evaluar y conversar con la persona.

### 6. Análisis de texto en español y funciones de crecimiento

- **`extractSkillsFromText`:** normaliza el texto (minúsculas, sin tildes ni puntuación) y busca alias del catálogo como frases completas. Se usa en dos direcciones:
  1. La PYME describe su necesidad → se detectan habilidades no marcadas (peso 0,65).
  2. El talento describe logros → se reconoce evidencia de una habilidad aunque no esté declarada como chip (crédito 0,72).
- **Descubrimiento de habilidades:** cinco preguntas sobre actividades cotidianas (organizar, atender, vender, registrar, resolver) sugieren habilidades del catálogo; solo se agregan si la persona lo confirma.
- **Preparación opcional:** `buildPreparation` propone hasta tres acciones (practicar una brecha real, pensar en evidencia si no hay logros y conversar con la PYME). No inventa brechas cuando la PYME no requiere habilidades.
- **Simulador:** `simulateSkill` evalúa el match con una copia del perfil con una habilidad extra; el perfil persistido no se modifica.
- **Apertura desde cero:** `openingInfo` depende solo de la declaración empresarial (`Sin experiencia previa` y `Aprendizaje` declarado), y `openToBeginners` filtra sin alterar el orden del ranking.

---

## Datos sintéticos, privacidad y seguridad

### Datos 100% sintéticos

- **13 talentos ficticios** en [`src/data/synthetic.ts`](src/data/synthetic.ts): 12 perfiles con distintas trayectorias y **Alex Rivera**, perfil desde cero sin habilidades, intereses, prioridades ni logros declarados.
- **10 PYMES ficticias:** DataWise Consultores, Café Cordillera, Andina Logística, Estudio Tributario Maipo, Tienda Luma, Clínica Dental Sonrisa Sur, Verde Raíz, Agencia Brota, Constructora Bahía y Mercado Local.
- **Contactos ficticios:** WhatsApp `+56 9 5555 01xx` (talento) y `+56 9 5555 02xx` (PYMES); dominio `demo.pegapyme.cl`. No existen ni deben usarse para envíos reales.
- Los datos fueron redactados manualmente para la demo, sin scraping ni registros de personas reales.
- El kit exige usar datos abiertos o ficticios y nunca datos personales reales. El detalle de origen, archivos, atajos y cifras está en [`docs/DATOS_SINTETICOS.md`](docs/DATOS_SINTETICOS.md).

### Privacidad por diseño

- **Minimización:** se solicita nombre o seudónimo, comuna, condiciones laborales, renta objetivo y un medio de contacto validado. Habilidades, intereses, prioridades y logros son opcionales. No se piden RUT, fecha de nacimiento, dirección, CV, fotos ni documentos.
- **Almacenamiento local:** todo lo ingresado en la demo queda en el dispositivo con `AsyncStorage` (`pegapyme:state:v1`). No hay servidor, base de datos remota, login ni cookies de terceros.
- **Contacto fuera de la app:** al confirmar, PegaPyme genera un enlace `wa.me` o `mailto:` con el mensaje listo y abre la aplicación externa. La persona envía el mensaje desde ella; PegaPyme solo conserva un intento local con canal, mensaje y fecha.
- **Sin variables sensibles:** el algoritmo no usa género, edad, origen ni situación socioeconómica; solo atributos declarados relacionados con el trabajo.
- **Control del usuario:** se puede editar el perfil o la necesidad en cualquier momento y borrar todos los datos locales desde el pie de página.
- **Explicabilidad:** cada score muestra sus componentes y razones; no se ocultan criterios ni se usan modelos opacos.
- **Para producción:** se propone un backend mínimo con consentimiento explícito, cifrado, separación por rol, trazabilidad de accesos y cumplimiento de la Ley 19.628 y Ley 21.719 sobre protección de datos personales. El prototipo actual no reemplaza una evaluación de cumplimiento legal.

### OMIL y derivaciones externas

- [`src/data/omiles.ts`](src/data/omiles.ts) cubre las 12 comunas del catálogo: Santiago Centro, Providencia, Las Condes, Ñuñoa, Maipú, Puente Alto, San Bernardo, Quilicura, Colina, Valparaíso, Concepción y Talca.
- Cada ficha enlaza una página oficial verificada de OMIL/empleo municipal y, cuando el municipio lo publica, su listado de ofertas laborales.
- Si una comuna no tiene ficha, la tarjeta ofrece la Bolsa Nacional de Empleo (BNE). Talca no mantiene una página municipal activa de OMIL, por lo que enlaza su ficha oficial en la BNE con un aviso explícito.
- La tarjeta recuerda revisar dirección, horario y requisitos en el sitio oficial. PegaPyme no está afiliado a municipalidades, SENCE ni ChileValora.

---

## Pruebas y calidad

### Pruebas de dominio (`npm test`)

9 pruebas con `node:test` y `tsx` sobre la lógica de negocio:

- `src/lib/matching.test.ts`: perfil desde cero con resultados finitos y sin mutar arreglos, determinismo de un par existente y componente neutral cuando una PYME no tiene habilidades requeridas.
- `src/lib/opening.test.ts`: apertura desde cero dependiente solo de la declaración empresarial y filtro que conserva el orden.
- `src/lib/growth.test.ts`: preparación para una brecha real, preparación sin inventar brechas, descubrimiento de habilidades únicas y simulación sobre copia sin mutar el perfil.

### Prueba E2E (`npm run test:e2e`)

Requiere `dist/` compilado y Google Chrome instalado. `tests/e2e.cjs` levanta un servidor estático y con Playwright verifica:

- Título de la aplicación.
- Registro de talento con cero habilidades, intereses, prioridades y logros.
- Preguntas de descubrimiento, filtro Desde Cero y análisis de preparación con simulación hipotética.
- Sin desbordamiento horizontal a 390 px.
- Apertura y cancelación del modal de contacto directo.
- Persistencia del perfil tras recargar.
- Registro de PYME con cero habilidades requeridas y visualización en resultados.
- Borrado de datos locales y reinicio del flujo.
- Ausencia de errores de página.

### Documentación de QA

La evidencia de implementación, resultados ejecutados y alcance pendiente están en [`docs/IMPLEMENTACION_QA.md`](docs/IMPLEMENTACION_QA.md). El entorno objetivo de referencia fue Node 24 + Chrome + Expo web; no se probaron Android/iOS, lectores de pantalla, conformidad WCAG integral, red desconectada ni envío externo real. La cobertura porcentual no está medida porque el proyecto no tiene instrumento de cobertura configurado.

### Verificación recomendada antes de entregar

```bash
npm ci
npm run typecheck
npm test
npm run build:web
npm run test:e2e
```

---

## Alineación con el Kit del Jurado SIC 2026

El kit define una evaluación en dos etapas: **evaluación técnica de Innovacien (20%)** y **jurado (80%)**, con cinco criterios de jurado. PegaPyme se diseñó para responder explícitamente a ambos instrumentos.

### Criterios del jurado (80%)

| Criterio (peso) | Cómo responde PegaPyme |
|---|---|
| **Impacto (20%)** | Dimensiona el problema con cifras del kit (24,4% de desocupación juvenil, 2,5× la tasa nacional, ~48% del empleo en mipymes) y propone un cambio concreto: que una persona sin trayectoria formal consiga una primera conversación laboral y que una PYME encuentre talento con evidencia. |
| **Problema y usuario (20%)** | Define dos usuarios concretos (talento joven sin título ni práctica y PYME sin proceso formal de selección), con flujos diferenciados, perfil desde cero, ejemplos ficticios realistas y derivación a OMIL y recursos oficiales. |
| **Prototipo en vivo (15%)** | Flujo completo de punta a punta en un solo dispositivo: registro, ranking explicable, filtro Desde Cero, preparación/simulación, contacto directo por WhatsApp o correo, panel de respuesta PYME y persistencia local. |
| **Viabilidad (15%)** | Sin backend ni costo de inferencia; build estático desplegable en Vercel; ruta de sostenibilidad B2B con PYMES y alianzas con programas de empleabilidad; protección de datos desde el diseño y plan para etapa productiva. |
| **Pitch (10%)** | Portada narrativa con tagline, cifras con fuente, propuesta clara y guion de demo de 3 minutos (2 min de pitch + 1 min de prototipo, más la pregunta del jurado) listo para usar. |

### Evaluación técnica de Innovacien (20%)

Cada indicador pesa 4%; se exige un promedio de 3,5/5 o más para presentar al jurado.

| Indicador | Cómo se aborda en el repositorio |
|---|---|
| **Resuelve el problema** | Flujos completos de talento y PYME, perfil desde cero real, filtro de oportunidades abiertas a principiantes y contacto directo sin postulaciones. |
| **Uso de IA o big data** | Motor central de análisis de datos y lenguaje: normalización de texto en español, extracción de habilidades por alias, scoring ponderado de cuatro dimensiones y narrativa automática explicable. Es local, determinista y sin IA generativa; la decisión es deliberada para garantizar auditabilidad y cero costo por inferencia. |
| **Dominio del código** | Código modular en TypeScript estricto, separación entre datos, lógica, estado y UI, pruebas de dominio y E2E, README ejecutable y documentación de QA. |
| **Manejo de datos** | Datos sintéticos documentados con origen, contactos ficticios identificables, cifras con fuente y almacenamiento exclusivamente local. El camino a producción contempla consentimiento, cifrado y normativa de protección de datos. |
| **Repositorio y entrega** | Repositorio ordenado con scripts reproducibles (`npm ci`, `typecheck`, `test`, `build:web`, `test:e2e`), configuración de Vercel, `.nvmrc` y documentación de arquitectura y demo. |

---

## Viabilidad y hoja de ruta

### Por qué es viable

- **Costo marginal casi nulo:** corre en el navegador; el matching es local y no consume APIs pagadas ni modelos externos.
- **Despliegue simple:** el build web es estático (`dist/`) y puede alojarse en Vercel o cualquier CDN.
- **Dolor concreto:** reduce la fricción del primer contacto laboral y entrega a la PYME candidatos ordenados con explicación, no una lista infinita.
- **Privacidad como ventaja:** permite pilotear con datos ficticios o anonimizados sin manejar datos personales reales desde el día uno.
- **Explicabilidad:** tanto el talento como la PYME entienden por qué se produjo cada match y qué falta por reforzar.

### Ruta de implementación

1. **Piloto con una red de PYMES y programas de empleabilidad:** validar tasa de contacto directo, respuesta de las PYMES y conversión a entrevistas.
2. **Backend mínimo con consentimiento explícito:** perfiles y conexiones cifrados, separación por rol, trazabilidad de accesos y cumplimiento de la Ley 19.628 / Ley 21.719.
3. **Verificación ligera de evidencia:** enlaces opcionales a proyectos, certificados o referencias para elevar la calidad de los logros.
4. **Medición e impacto:** tiempo hasta la primera conversación, entrevistas y colocaciones, con reportes agregados y anonimizados.
5. **Sostenibilidad:** modelo B2B para PYMES o redes de capacitación (plan gratuito para talento; publicación y analítica para empresas), alianzas con municipios, OTEC y programas de Samsung Innovation Campus.
6. **Evolución del motor:** mantener el núcleo determinista y explicable, mejorar la normalización de texto y calibrar pesos con retroalimentación de resultados, siempre mostrando los criterios.
7. **Ruta de preparación con IA (requerimientos futuros):** el documento [`docs/REQUERIMIENTOS_ROADMAP_IA.md`](docs/REQUERIMIENTOS_ROADMAP_IA.md) especifica una futura evolución con conectores modulares, diagnóstico de brechas y proveedor de IA opcional. **No forma parte del prototipo actual**; sirve como insumo para la siguiente etapa.

---

## Limitaciones conocidas

- Las conexiones y perfiles son locales a un dispositivo; dos personas en dispositivos distintos no se ven entre sí porque no hay backend.
- La detección de habilidades usa un catálogo y alias acotados; habilidades muy específicas fuera del catálogo quedan como texto libre.
- El matching es una recomendación explicable, no un ranking de idoneidad legal ni un reemplazo de la entrevista.
- La disponibilidad y la renta son autorreportadas; no hay verificación externa.
- El prototipo no incorpora notificaciones, chat interno ni autenticación; el contacto se completa en WhatsApp o correo.
- No se usa IA generativa ni modelos de machine learning entrenados; el componente de análisis es determinista y basado en reglas y estadísticas simples.
- Los enlaces externos (OMIL, SENCE, ChileValora) pueden cambiar según cada institución; la interfaz invita a revisar la información en el sitio oficial.
- La cobertura de pruebas y la accesibilidad integral no están certificadas; no se probaron aplicaciones nativas Android/iOS ni envíos reales.

---

## Documentación relacionada

- [`docs/DATOS_SINTETICOS.md`](docs/DATOS_SINTETICOS.md) — origen de datos, perfiles ficticios, contactos y cifras del problema.
- [`docs/IMPLEMENTACION_QA.md`](docs/IMPLEMENTACION_QA.md) — funcionalidad entregada, evidencia de pruebas y alcance pendiente.
- [`docs/REQUERIMIENTOS_ROADMAP_IA.md`](docs/REQUERIMIENTOS_ROADMAP_IA.md) — requerimientos detallados para la futura ruta de preparación con IA (documento de diseño, no implementado).
- `src/lib/matching.ts` — implementación del motor de afinidad explicable.
- `tests/e2e.cjs` — recorrido funcional automatizado.

---

## Créditos y licencias

- Prototipo desarrollado para el **Hackathon Samsung Innovation Campus Chile 2026**, en el marco del desafío **Tecnología al servicio de la empleabilidad juvenil**.
- Tipografías **Fraunces** y **Plus Jakarta Sans** bajo licencia SIL Open Font License, empaquetadas mediante `@expo-google-fonts`.
- Iconografía **Feather** a través de `@expo/vector-icons`.
- Datos, personajes y PYMES de ejemplo creados para la demo; cualquier parecido con personas o empresas reales es coincidencia.
