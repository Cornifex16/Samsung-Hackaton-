# PrimerPega

**La primera pega no se adivina. Se encuentra con datos.**

PrimerPega es un prototipo web responsive construido con **Expo React + TypeScript + React Native Web** para el **Hackathon Samsung Innovation Campus 2026**. Conecta a personas que buscan su primer empleo —con o sin título, práctica o experiencia formal— con PYMES chilenas a partir de sus habilidades, evidencia, condiciones e intereses, mediante un **matching determinista y explicable**: cada porcentaje de afinidad viene acompañado de razones, brechas y un siguiente paso concreto.

El prototipo tiene dos lados en una misma aplicación:

- **Lado talento (primer empleo):** registran habilidades, áreas de interés, prioridades, evidencia (proyectos propios, autoaprendizaje, pololos, voluntariados, cuidados o experiencias formales opcionales), una renta objetivo flexible y un medio de contacto directo. Ven PYMES ordenadas por afinidad y pueden **hablar directo por WhatsApp o correo**, sin postulaciones.
- **Lado PYME (empresas):** registran el problema que necesitan resolver, habilidades requeridas, condiciones, experiencia realmente necesaria (sin título obligatorio), sello de la empresa y un medio de contacto directo. Ven talento rankeado y pueden **escribir directo por WhatsApp o correo** a los perfiles que les interesan.

> **Datos 100% sintéticos.** Personas, PYMES, cargos, logros y contactos (WhatsApp y correo de ejemplo) fueron creados para la demo. No corresponden a personas ni empresas reales y no se solicita ni almacena información personal sensible. Ver [`docs/DATOS_SINTETICOS.md`](docs/DATOS_SINTETICOS.md).

---

## 1. Ejecutar el proyecto

### Requisitos

- Node.js 20 o superior (probado con Node 26)
- npm 10 o superior

### Instalación

```bash
npm install
```

### Correr en web (recomendado para la demo en vivo)

```bash
npm run web
```

Expo levanta el servidor de desarrollo y abre la app en el navegador. También puedes compilar y servir una versión estática:

```bash
npm run build:web
# sirve la carpeta dist/ con el servidor estático que prefieras, por ejemplo:
python3 -m http.server 8099 --directory dist
```

### Otros comandos

```bash
npm run typecheck   # verificación de tipos TypeScript
npm run start       # servidor Expo (QR para Expo Go)
npm run android     # abrir en Android
npm run ios         # abrir en iOS
```

La aplicación usa fuentes empaquetadas (`@expo-google-fonts/fraunces` y `@expo-google-fonts/plus-jakarta-sans`), por lo que no requiere conexión a internet para cargar tipografías. El almacenamiento local usa `@react-native-async-storage/async-storage`.

---

## 2. Guion de demo en vivo (2–3 minutos)

1. **Inicio:** muestra el problema (*24,4% de desocupación juvenil 15–24 años, INE jul–sep 2026; 2,5× la tasa nacional; ~48% del empleo en mipymes*), los dos portales y la explicación del motor.
2. **Lado talento:** entra a **Soy talento**. En la franja de demo pulsa **Camila · datos** (o **Fernanda · marketing** / **Benjamín · operaciones**). El perfil se carga y guarda al instante; el dashboard muestra las 10 PYMES ordenadas por afinidad.
3. Abre el análisis completo del primer match: componentes del score, habilidades coincidentes y por reforzar, logro destacado, razones, brechas y recomendación.
4. Pulsa **Hablar directo** en la mejor PYME (por ejemplo, DataWise Consultores). En la ventana de contacto elige **WhatsApp** o **Correo**, revisa o edita el mensaje sugerido enfocado en primer empleo y pulsa **Abrir WhatsApp** o **Abrir correo**. El mensaje queda listo en la app externa y el contacto se registra en *Tus conexiones*.
5. **Lado PYME:** entra a **Soy PYME** y carga **DataWise · datos**. En el panel **Te escribieron directo** aparece Camila con su mensaje y canal. Pulsa **Responder directo** para contestarle por WhatsApp o correo. También puedes iniciar tú el contacto con **Hablar directo** desde cualquier tarjeta de candidato.
6. Vuelve a **Soy talento** o **Soy PYME**: el contacto directo (canal, mensaje y hora) aparece registrado en ambos lados. No hay postulaciones, invitaciones ni aceptaciones pendientes.
7. **Editar perfil / editar necesidad:** al modificar cualquier formulario, el ranking se recalcula al guardar.
8. **Borrar datos locales:** disponible en el pie de página (confirmación en dos toques) para reiniciar la demo.

Los contactos directos se guardan en el mismo dispositivo y son visibles desde ambos roles, lo que permite demostrar el flujo completo sin backend ni login. En este prototipo, al pulsar **Abrir WhatsApp** o **Abrir correo** se abre la aplicación externa correspondiente con el mensaje listo; PrimerPega no envía mensajes automáticamente.

---

## 3. Funcionalidades principales

### Formulario de talento (3 pasos con validación)

1. **Sobre ti:** nombre o seudónimo, titular, comuna, modalidad preferida, jornada, disponibilidad, **WhatsApp y/o correo de contacto** (al menos uno, validado) y **renta objetivo flexible** (se escribe cualquier monto líquido mensual o se ajusta con − / +; no hay rangos cerrados).
2. **Habilidades e intereses:** habilidades del catálogo (agrupadas por área) + habilidades personalizadas, hasta 2 áreas de interés y hasta 3 prioridades. No se exige título: se puede marcar lo aprendido por cuenta propia.
3. **Evidencia y potencial (opcional):** hasta 4 logros con título, tipo de evidencia y descripción con resultado. Los tipos incluyen autoaprendizaje, proyecto personal, trabajo informal, emprendimiento, voluntariado, cuidados y apoyo familiar, certificación, práctica o proyecto académico; todos pesan igual. Se puede continuar sin logros si la persona aún no tiene uno. Un panel lateral muestra el avance y consejos.

### Formulario de PYME (3 pasos con validación)

1. **Tu PYME:** nombre, persona de contacto, **WhatsApp y/o correo de contacto** (al menos uno, validado), rubro, tamaño y comuna.
2. **La necesidad:** cargo/rol, área, descripción del problema real, habilidades requeridas + personalizadas y experiencia realmente necesaria (sin experiencia previa, proyectos/autoaprendizaje o práctica hasta 1 año). El motor **detecta habilidades mencionadas en el texto libre** y avisa antes de guardar.
3. **Condiciones y sello:** modalidad, jornada, **renta ofrecida flexible** (cualquier monto líquido mensual), número de vacantes y sellos/beneficios (aprendizaje, flexibilidad, estabilidad, etc.).

### Dashboard de talento

- Banner con el mejor encaje, cuántas PYMES superan 65% de afinidad y la brecha más frecuente.
- Tarjeta **Tu OMIL en [comuna]** bajo el mejor encaje: identifica la Oficina Municipal de Intermediación Laboral de la comuna del perfil (directorio en `src/data/omiles.ts`), abre su página oficial de OMIL y, cuando el municipio la publica, un acceso directo a sus **ofertas laborales** («Ver ofertas»). Si la comuna no tiene ficha, ofrece la Bolsa Nacional de Empleo; para Talca, cuyo sitio municipal no mantiene una página activa de OMIL, abre su ficha oficial en la BNE.
- Tarjetas de PYME con score, etiqueta, condiciones, razones, habilidades coincidentes/faltantes, análisis expandible y logro destacado.
- Sección **Tus conexiones** con el registro de contactos directos: a quién escribiste o quién te escribió, canal (WhatsApp o correo), mensaje y fecha. Sin estados de postulación.
- Acciones: **Hablar directo** (abre el modal para elegir WhatsApp o correo y editar el mensaje) y **Volver a escribir**. Si la PYME es la publicación local del mismo dispositivo, se marca como propia y no permite iniciar un contacto nuevo; si ya hay una conversación con ella, sí permite continuar respondiendo.

### Dashboard de PYME

- Banner con el mejor candidato, perfiles sobre 65% y brecha más frecuente.
- Panel **Te escribieron directo** con las personas que contactaron a la PYME o respondieron a su mensaje (último contacto desde el lado del talento), su canal y mensaje, y botón **Responder directo**.
- Tarjetas de candidatos con monograma, score, condiciones, habilidades, evidencia/logros, brechas, análisis expandible y recomendación.
- Panel **Actividad de tu PYME** con el historial de contactos directos enviados y recibidos (último canal, mensaje y fecha).
- Acciones: **Hablar directo** por WhatsApp o correo y **Volver a escribir**.

### Persistencia local

- Clave de AsyncStorage: `primerpega:state:v1`.
- Guarda `talentProfile`, `companyProfile` y `connections`.
- Los perfiles locales se integran al pool de match del otro rol (reemplazando al perfil sintético si comparten `id`).
- Sin cuentas, sin servidor, sin cookies de terceros ni analítica.

---

## 4. Arquitectura del proyecto

```text
.
├── App.tsx                    # Carga de fuentes, provider, header, enrutado por estado
├── index.ts                   # Punto de entrada Expo
├── app.json                   # Configuración Expo (web: Metro, output single)
├── docs/
│   └── DATOS_SINTETICOS.md    # Documentación de datos ficticios y fuentes de cifras
├── src/
│   ├── theme.ts               # Paleta, tipografías, radios, sombras y layout
│   ├── types.ts               # Tipos de perfiles, conexiones y resultados de match
│   ├── components/
│   │   ├── Header.tsx         # Navegación responsive Inicio / Talento / PYME
│   │   ├── Footer.tsx         # Pie con privacidad y borrado de datos locales
│   │   ├── Logo.tsx           # Marca PrimerPega
│   │   ├── PageHeader.tsx     # Cabecera de sección de cada rol
│   │   ├── ContactModal.tsx   # Contacto directo: canal WhatsApp/correo y mensaje editable
│   │   └── ui.tsx             # Librería de UI (botones, chips, cards, score, barras…)
│   ├── data/
│   │   ├── catalog.ts         # Catálogo de habilidades, comunas, áreas, prioridades y límites de renta flexible
│   │   └── synthetic.ts       # 12 talentos y 10 PYMES ficticias + atajos de demo
│   ├── hooks/
│   │   └── useResponsive.ts   # Breakpoints móvil/tablet/escritorio
│   ├── lib/
│   │   ├── matching.ts        # Motor de afinidad explicable y narrativa por rol
│   │   ├── contact.ts         # Validación, mensajes sugeridos y enlaces WhatsApp/correo
│   │   ├── skills.ts          # Normalización y catálogo de habilidades
│   │   └── format.ts          # Formato CLP, plurales, tiempo relativo
│   ├── screens/
│   │   ├── HomeScreen.tsx
│   │   ├── TalentScreen.tsx
│   │   ├── CompanyScreen.tsx
│   │   ├── talent/            # TalentForm, TalentResults, CompanyMatchCard
│   │   └── company/           # CompanyForm, CompanyResults, CandidateMatchCard
│   └── state/
│       └── AppContext.tsx     # Estado global, persistencia y acciones de contacto directo
└── package.json
```

### Decisiones técnicas

- **Expo SDK 58 + React Native Web:** una sola base de código para web, Android e iOS; la navegación se resuelve con estado (`home | talent | company`) y `ScrollView`, evitando dependencias innecesarias.
- **Sin backend:** el prototipo es completamente local para demostrar privacidad por diseño y viabilidad de despliegue. La persistencia usa AsyncStorage.
- **Sin modelos externos:** el matching es un algoritmo determinista y auditable escrito en TypeScript, no una caja negra. Esto también implica que no hay llamadas a APIs de IA ni costo por inferencia.
- **Accesibilidad:** roles y etiquetas ARIA en botones/chips, foco visible en web, contraste cuidado y soporte táctil sin depender de hover.
- **Responsive real:** probado en 390 px (móvil) y 1440 px (escritorio); columnas que se apilan, botones de ancho completo en móvil y wizards con barra de progreso.

---

## 5. Motor de matching explicable

Implementado en [`src/lib/matching.ts`](src/lib/matching.ts). El score va de 0 a 100 y se compone de cuatro dimensiones:

```text
Score = 45% habilidades + 20% logros/evidencia + 20% condiciones + 15% intereses/cultura
```

### 5.1 Habilidades (45%)

Para cada habilidad requerida por la PYME (marcada o detectada en la descripción) se calcula un crédito:

| Situación | Crédito |
|---|---|
| Coincidencia directa (catálogo o habilidad personalizada normalizada) | 1,00 |
| Aparece en el texto libre del perfil/logros (evidencia) | 0,72 |
| Habilidad relacionada del catálogo (ej. Excel ↔ Power BI) | 0,50 |
| Habilidad inferida del texto libre de la necesidad de la PYME | peso 0,65 |
| Sin coincidencia | 0,00 |

El score de habilidades es el crédito ponderado total dividido por el peso total de las habilidades requeridas.

### 5.2 Logros y evidencia (20%)

- **Relevancia (55%):** cruce de tokens (con stemming ligero en español y stopwords) entre la necesidad y el texto de logros/titular, combinado con la relevancia de habilidades.
- **Calidad de la evidencia (45%):** la descripción del logro suma según extensión, presencia de números, verbos de acción y palabras de resultado/impacto. Todos los tipos de evidencia (autoaprendizaje, proyecto personal, trabajo informal, cuidados, voluntariado, práctica, estudio o certificación) reciben el mismo peso. También se elige el **logro destacado** cuyo título aparece en la tarjeta. Si la persona aún no agrega logros, el score de evidencia es 0 y la narrativa sugiere sumar evidencia sin bloquear el contacto directo.

### 5.3 Condiciones (20%)

Combinación ponderada de:

- Modalidad (35%): tabla de compatibilidad entre Presencial, Híbrido y Remoto.
- Ubicación (25%): misma comuna = 1; misma región = 0,8 híbrido / 0,7 presencial; región distinta = 0,35 híbrido / 0,2 presencial; remoto = 1.
- Jornada (15%): coincidencia exacta = 1; Full-time ↔ Part-time = 0,6 / 0,55; turnos = 0,5.
- Disponibilidad (10%): inmediata = 1; en 2 semanas = 0,85; en 1 mes = 0,7.
- Renta (15%): se comparan dos montos flexibles (renta objetivo del talento y renta ofrecida por la PYME). Expectativa ≤ oferta = 1; hasta 10% sobre la oferta = 0,75; hasta 25% = 0,45; más = 0,15. No existen tiers ni montos predefinidos en los formularios: ambos se ingresan libremente entre $100.000 y $10.000.000 líquidos mensuales.

### 5.4 Intereses y cultura (15%)

- Área de interés (55%): área exacta = 1; área relacionada (mapa de relaciones) = 0,65; sin relación = 0,15; sin intereses declarados = 0,4.
- Prioridades compartidas (45%): proporción de prioridades del talento presentes en el sello de la PYME.

### 5.5 Etiquetas y narrativa

| Score | Etiqueta |
|---|---|
| ≥ 80 | Match fuerte |
| ≥ 65 | Buen encaje |
| ≥ 50 | Encaje parcial |
| < 50 | Para explorar |

El motor devuelve una narrativa distinta para **talento** y para **PYME** (`narrative.talent` y `narrative.company`): razones priorizadas, brechas (habilidades faltantes, modalidad, ubicación, jornada, renta, área, prioridades) y una recomendación de siguiente paso enfocada en escribir directo por WhatsApp o correo. También expone `matchedSkills`, `missingSkills`, `relatedSkills`, `inferredSkills` y el desglose porcentual para las barras de la UI.

### 5.6 Detección de habilidades en texto libre

`extractSkillsFromText` normaliza el texto (minúsculas, sin tildes, sin puntuación) y busca alias de cada habilidad del catálogo como frases completas. Se usa en dos direcciones:

1. La PYME escribe su necesidad → se detectan habilidades aunque no las haya marcado (peso reducido 0,65).
2. El talento escribe logros → se reconoce evidencia de una habilidad aunque no la haya declarado como chip (crédito 0,72).

---

## 6. Datos sintéticos y fuentes

### Datos de muestra

- **12 talentos ficticios** en [`src/data/synthetic.ts`](src/data/synthetic.ts), con perfiles inspirados en egresados/as de cursos de programación, big data e IA: Camila Rojas, Matías Fuentes, Fernanda Soto, Nicolás Araya, Valentina Muñoz, Diego Sepúlveda, Antonia Lagos, Benjamín Torres, Javiera Castillo, Ignacio Pérez, Martina Herrera y Tomás Riquelme.
- **10 PYMES ficticias**: DataWise Consultores, Café Cordillera, Andina Logística, Estudio Tributario Maipo, Tienda Luma, Clínica Dental Sonrisa Sur, Verde Raíz, Agencia Brota, Constructora Bahía y Mercado Local.
- **Atajos de demo:** Camila, Fernanda y Benjamín en talento; DataWise, Café Cordillera y Andina Logística en PYME.
- Cada perfil sintético incluye un WhatsApp y un correo ficticios para demostrar el contacto directo (`+56 9 5555 01xx` / `02xx` y dominio `demo.primerpega.cl`). No son datos reales ni deben usarse como tales.
- Los datos fueron redactados manualmente para el prototipo, sin scraping ni registro de personas reales. Ver detalle en [`docs/DATOS_SINTETICOS.md`](docs/DATOS_SINTETICOS.md).

### Fuente de las cifras de contexto

Las cifras mostradas en la portada provienen del **Kit del Jurado Hackathon SIC 2026** (documento oficial de la convocatoria), que cita datos del **INE, trimestre julio–septiembre 2026**:

- Desocupación juvenil de **24,4%** en personas de 15 a 24 años.
- **2,5×** la tasa nacional de desocupación.
- Las **mipymes concentran cerca del 48% del empleo** en Chile.

Estas cifras se usan solo como contexto del problema; no se procesan datos del INE ni se descargan datasets externos en tiempo de ejecución.

---

## 7. Privacidad y manejo de datos

- **Minimización:** solo se piden datos necesarios para el match (nombre o seudónimo, comuna, preferencias, habilidades, logros) y un medio de contacto directo (WhatsApp o correo) para coordinar la conversación. No se solicitan RUT, fecha de nacimiento, dirección, CV ni documentos.
- **Almacenamiento local:** todo queda en el dispositivo en AsyncStorage (`primerpega:state:v1`). No hay servidor, base de datos remota ni autenticación.
- **Contacto directo fuera de la app:** al elegir WhatsApp o correo, PrimerPega genera un enlace `wa.me` o `mailto:` y abre la aplicación externa con el mensaje editable listo para enviar. PrimerPega no envía mensajes ni comparte datos con terceros por sí mismo; el registro del contacto (canal, mensaje y fecha) queda en el almacenamiento local.
- **Control del usuario:** se puede editar el perfil/necesidad en cualquier momento y borrar todos los datos locales desde el pie de página con confirmación en dos toques.
- **Explicabilidad:** el usuario ve por qué se produjo cada match y qué puede reforzar; no se ocultan criterios ni se usan modelos opacos.
- **Datos sintéticos:** los ejemplos están marcados como tales en la interfaz y no representan personas ni empresas reales. Los WhatsApp y correos de ejemplo usan valores ficticios claramente identificables; en la demo no deben ingresarse datos personales reales.
- **Sesgo y salvaguardas:** el algoritmo no usa variables sensibles (género, edad, origen, situación socioeconómica) y solo cruza atributos declarados relacionados con el trabajo. En una versión productiva se debería auditar periódicamente el catálogo de habilidades y las relaciones entre áreas.

### Limitaciones conocidas

- Las conexiones son locales a un dispositivo; dos usuarios reales en dispositivos distintos no se ven entre sí (no hay backend).
- La detección de habilidades usa un catálogo y alias acotados; habilidades muy específicas fuera del catálogo quedan como texto libre.
- El matching es una recomendación explicable, no un ranking de idoneidad legal ni un reemplazo de la entrevista.
- La disponibilidad y la renta son autorreportadas; no hay verificación externa.
- El prototipo no incorpora aún notificaciones, chat ni autenticación.

---

## 8. Viabilidad y ruta de sostenibilidad

### Por qué es viable

- **Costo marginal casi nulo:** corre en el navegador y/o apps Expo; el matching es local y no consume APIs pagadas de IA.
- **Despliegue simple:** el build web es estático (`dist/`) y puede alojarse en cualquier CDN o hosting estático.
- **Enfoque en un dolor concreto:** reduce la fricción del primer contacto laboral (sin CV ni postulaciones, con evidencia de proyectos/logros y contacto directo por WhatsApp o correo) y entrega a la PYME candidatos ordenados con explicación, no una lista infinita.
- **Datos abiertos y sintéticos:** permite pilotear sin manejar datos personales reales ni incurrir en obligaciones pesadas de tratamiento desde el día uno.

### Cómo escalar a producción

1. **Piloto con una red de PYMES y programas de capacitación** (por ejemplo, egresados de iniciativas de empleabilidad juvenil): validar tasas de contacto directo, respuesta de las PYMES y conversión a entrevistas.
2. **Backend mínimo con consentimiento explícito:** perfiles y conexiones cifrados, separación por rol, trazabilidad de accesos y cumplimiento de la Ley 19.628 / Ley 21.719 de protección de datos personales.
3. **Verificación ligera de evidencia:** enlaces a proyectos, certificados o referencias opcionales para elevar la calidad de los logros.
4. **Medición e impacto:** métricas de matches aceptados, tiempo hasta primera conversación y colocaciones, con reportes agregados y anonimizados para el ecosistema.
5. **Sostenibilidad:** modelo B2B para PYMES o redes de capacitación (plan gratuito para talento, planes de publicación/analítica para empresas), alianzas con municipios, OTEC y programas de Samsung Innovation Campus.
6. **Evolución del motor:** mantener el núcleo determinista y explicable, sumando mejoras de normalización de texto y feedback de resultados (contrataciones, entrevistas) para calibrar pesos con evidencia, siempre mostrando al usuario los criterios.

---

## 9. Alineación con la rúbrica del Hackathon SIC 2026

| Criterio | Cómo se aborda |
|---|---|
| Impacto (20%) | Problema juvenil y de PYMES con cifras del kit; solución concreta para primer empleo. |
| Problema y usuario (20%) | Doble rol con formularios específicos y guion de demo claro. |
| Prototipo en vivo (15%) | Flujos completos de talento y PYME, contacto directo bidireccional por WhatsApp y correo, y ejemplos cargables en un clic. |
| Viabilidad (15%) | Arquitectura local sin costos de inferencia, despliegue estático y ruta de escalamiento. |
| Pitch (10%) | Marca, portada con narrativa y métricas de contexto; demo de 2–3 minutos. |
| Evaluación técnica (20%) | Motor de IA/análisis determinista y auditable, dominio del código, datos sintéticos documentados, privacidad por diseño, repositorio ordenado y README ejecutable. |

---

## 10. Créditos

Prototipo desarrollado para el **Hackathon Samsung Innovation Campus 2026**. Tipografías Fraunces y Plus Jakarta Sans bajo licencia SIL Open Font License. Iconografía Feather vía `@expo/vector-icons`.
