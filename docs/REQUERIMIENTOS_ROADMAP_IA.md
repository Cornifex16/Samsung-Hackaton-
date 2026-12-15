# Requerimientos — Roadmap de preparación con IA para PrimerPega

> **Cómo usar este documento:** este archivo está pensado para ser enviado completo como prompt a una IA de desarrollo. Contiene el contexto del repositorio, los requisitos funcionales y técnicos, los contratos de datos sugeridos, el plan de implementación y los criterios de aceptación para construir el módulo **Ruta de preparación con IA**.
>
> **Estado actual:** documento de requerimientos. No modifica el código existente de PrimerPega.

---

## 0. Instrucción inicial para la IA implementadora

Actúa como desarrollador/a senior full-stack con experiencia en **Expo SDK 58, React Native Web, TypeScript, diseño de producto accesible y arquitecturas modulares de datos**.

Debes implementar en este repositorio el módulo **«Ruta de preparación con IA»** para el lado talento de PrimerPega. El módulo debe ayudar a una persona que busca su primer empleo a prepararse para una oportunidad concreta —postular o contactar directo a una PYME— a partir de sus **brechas** de habilidades, evidencia y condiciones, generando un plan de trabajo personalizado y conectándola con oferta formativa de **SENCE**, **Chile Valora** y futuros programas estatales.

### Reglas de trabajo

1. **Lee antes de modificar:** revisa `README.md`, `docs/DATOS_SINTETICOS.md`, `src/types.ts`, `src/lib/matching.ts`, `src/state/AppContext.tsx`, `src/screens/TalentScreen.tsx`, `src/screens/talent/TalentResults.tsx`, `src/screens/talent/CompanyMatchCard.tsx`, `src/components/ui.tsx`, `src/components/ContactModal.tsx` y `src/lib/contact.ts`.
2. **No rompas lo existente:** el matching explicable, los formularios, la renta flexible, el contacto directo bidireccional por WhatsApp/correo, los datos sintéticos, el diseño responsive y la persistencia local deben seguir funcionando.
3. **No reintroduzcas postulaciones ni invitaciones** con estados dentro de la app. El roadmap prepara a la persona para que después pueda **contactar directo** por WhatsApp/correo o postular por el canal externo que corresponda.
4. **Mantén el enfoque en primer empleo:** sin título ni práctica obligatorios; todas las trayectorias y tipos de evidencia valen lo mismo.
5. **Idioma:** toda la interfaz, los mensajes y la documentación deben estar en español.
6. **Stack:** Expo React + TypeScript + React Native Web sobre la base actual. No agregues librerías de UI, estado, backend ni ORM si no son imprescindibles. Justifica cualquier dependencia nueva.
7. **Sin backend ni login:** el prototipo sigue siendo local; la persistencia usa `AsyncStorage` bajo la clave existente `primerpega:state:v1` o una clave complementaria documentada, sin romper la hidratación actual.
8. **Datos oficiales:** no inventes APIs ni URLs profundas de cursos. Para la demo usa conectores en modo `demo` con enlaces a los portales oficiales (`https://www.sence.cl/` y `https://www.chilevalora.cl/`) y datos claramente marcados como ficticios. No hagas scraping.
9. **Verifica tu trabajo:** ejecuta `npm run typecheck` y `npm run build:web`; prueba los flujos nuevos en escritorio (1440 px) y móvil (390 px), además de los flujos existentes.
10. **Al terminar, entrega:** resumen de cambios, archivos creados/modificados, decisiones técnicas, pruebas ejecutadas, limitaciones y siguientes pasos.

---

## 1. Contexto del producto y estado actual

### 1.1 Qué es PrimerPega

PrimerPega es un prototipo web responsive para el **Hackathon Samsung Innovation Campus 2026**. Conecta a personas que buscan su **primer empleo** con **PYMES chilenas** mediante:

- **Matching determinista y explicable:**
  `Score = 45% habilidades + 20% logros/evidencia + 20% condiciones + 15% intereses/cultura`.
- **Doble rol en una misma app:**
  - **Talento:** registra habilidades, intereses, prioridades, evidencia opcional y renta objetivo flexible; ve PYMES rankeadas y puede hablar directo por WhatsApp o correo.
  - **PYME:** registra su necesidad, habilidades requeridas, condiciones y sello; ve candidatos rankeados y puede escribir directo por WhatsApp o correo.
- **Contacto directo:** no hay postulaciones, invitaciones ni estados de aceptación/rechazo dentro de la app. El contacto se registra localmente y se abre WhatsApp (`wa.me`) o correo (`mailto:`).
- **Datos 100% sintéticos y persistencia local:** 12 talentos y 10 PYMES ficticias; los perfiles y contactos se guardan en el dispositivo.

### 1.2 Stack y comandos

- Expo SDK 58, React 19, TypeScript, React Native 0.88 y React Native Web.
- `@expo/vector-icons` (Feather), `@expo-google-fonts/fraunces` y `@expo-google-fonts/plus-jakarta-sans`.
- `@react-native-async-storage/async-storage` para persistencia.
- Comandos disponibles:
  - `npm run web`
  - `npm run build:web`
  - `npm run typecheck`

### 1.3 Piezas relevantes que ya existen

| Pieza | Ubicación | Uso para el roadmap |
|---|---|---|
| Resultado de match | `src/lib/matching.ts` → `MatchResult` | Entrega `missingSkills`, `relatedSkills`, `breakdown`, `score`, `label`, `narrative`, `matchedSkills`, `topAchievement`. |
| Filtro de skills | `src/data/catalog.ts` | Catálogo de habilidades, etiquetas, alias y relaciones; usar sus IDs para mapear oferta formativa. |
| Estado global | `src/state/AppContext.tsx` | Perfiles, conexiones, persistencia y reset local; extenderlo para las rutas. |
| Tarjeta de PYME | `src/screens/talent/CompanyMatchCard.tsx` | Punto de entrada natural para «Preparar mi ruta». |
| Resultados de talento | `src/screens/talent/TalentResults.tsx` | Vista actual del talento; desde aquí se abrirá la ruta. |
| Navegación de talento | `src/screens/TalentScreen.tsx` | Estado local `editing` y `ScrollView`; añadir subvista de ruta. |
| Modal de contacto | `src/components/ContactModal.tsx` | Reutilizar para «Hablar directo» si se ofrece desde la ruta. |
| Utilidades de contacto | `src/lib/contact.ts` | `buildTalentMessage`, `openExternalLink` y validaciones existentes. |
| UI base | `src/components/ui.tsx` | `Card`, `Button`, `Pill`, `Notice`, `AppText`, `ScoreBadge`, `MatchBars`, etc. Respetar paleta y tipografías. |
| Datos sintéticos | `src/data/synthetic.ts` | Perfiles y PYMES de ejemplo para demos y pruebas. |

### 1.4 Lo que falta

No existe todavía un módulo que traduzca las brechas de un match en un **plan de preparación accionable**, conectado a formación/certificación y con seguimiento de progreso. Ese es el alcance de este documento.

---

## 2. Objetivo y alcance

### 2.1 Objetivo

Para una oportunidad concreta (una PYME y su rol publicado), el módulo debe:

1. **Diagnosticar brechas** relevantes para esa oportunidad a partir del perfil de talento y del resultado del match, sin duplicar ni contradecir el motor de matching.
2. **Generar una ruta de preparación personalizada** de 3 a 5 pasos, explicable, priorizada y realista según el tiempo disponible de la persona.
3. **Conectar cada brecha accionable con recursos de aprendizaje o certificación** de SENCE, Chile Valora y otros programas estatales, mediante una **capa modular de conectores**.
4. **Permitir seguimiento local del progreso** y volver a la oportunidad para **hablar directo** con la PYME o postular por el canal externo correspondiente.
5. **Ser honesto:** no prometer empleo, no inventar cursos, no estigmatizar a la persona y no presentar una condición laboral (renta, modalidad, jornada) como una deficiencia personal.

### 2.2 Usuario principal

Persona joven que busca su primer empleo en Chile, con o sin título, práctica o experiencia formal, que ya completó su perfil en PrimerPega y está revisando sus matches.

### 2.3 Principios de diseño

- **Explicable:** cada paso dice qué brecha atiende y por qué importa para ese rol.
- **Accionable:** cada paso tiene acciones concretas, entregable y tiempo estimado.
- **Realista:** se adapta a las horas semanales y al plazo declarado; si no alcanza el tiempo, lo dice y prioriza.
- **Modular:** las fuentes de programas estatales se agregan como conectores sin reescribir la UI ni el generador del plan.
- **Sin fricción:** la ruta se genera con un clic; los ajustes de tiempo son opcionales.
- **No dependiente de internet:** la generación base funciona localmente y sin claves de API; la IA remota es opcional y tiene fallback local.
- **No discriminatorio:** no usa edad, género, nacionalidad, situación socioeconómica ni otros datos sensibles.
- **Lenguaje respetuoso:** en la interfaz se habla de **«brechas»**, **«aspectos por reforzar»** o **«próximos pasos»**, no de «deficiencias personales» ni «no calificas».

### 2.4 Fuera de alcance (por ahora)

- Postulaciones, invitaciones o chat dentro de PrimerPega.
- Inscripción automática en cursos o certificaciones.
- Backend, autenticación, cuentas o sincronización entre dispositivos.
- Verificación de certificados o de identidad.
- Ranking de personas, scoring de empleabilidad o perfiles de riesgo.
- Mostrar la ruta al lado PYME (puede ser una evolución futura).
- Integración en vivo con APIs estatales sin documentación pública verificada.

---

## 3. Requerimientos funcionales

Las prioridades usan **Must** (imprescindible para esta entrega), **Should** (deseable, suma valor) y **Could** (opcional si sobra tiempo). La implementación debe cubrir todos los **Must** y, idealmente, los **Should**.

### 3.1 Diagnóstico de brechas

- **RF-01 · Must · Punto de entrada.**
  - Agregar en cada `CompanyMatchCard` una acción secundaria **«Preparar mi ruta»** (o «Crear mi ruta») que abra el módulo para esa PYME y su rol.
  - Debe convivir con **«Hablar directo»** sin reemplazarlo ni esconderlo; en móvil ambos botones deben envolver correctamente sin desbordar.
  - Debe estar disponible para toda tarjeta de PYME con perfil de talento cargado, incluida la publicación local si existe, porque en la demo ambos roles conviven en el mismo dispositivo.

- **RF-02 · Must · Diagnóstico estructurado.**
  - Crear una función pura y testeable (por ejemplo en `src/lib/roadmapGaps.ts`) que reciba `CompanyProfile`, `TalentProfile` y `MatchResult`, y devuelva un `GapAnalysis` tipado.
  - Debe usar los campos estructurados del match (`missingSkills`, `relatedSkills`, `breakdown`, `matchedSkills`) y los campos de ambos perfiles. **No parsear `narrative.gaps` ni textos libres de la narrativa** para detectar brechas.
  - Si alguna regla de condiciones ya existe en `src/lib/matching.ts`, reutilizarla o extraerla a un helper compartido; no dupliques tablas de scoring que puedan desincronizarse.
  - Cada brecha debe incluir: `id` estable, `type`, `key`, `label`, `severity`, `why` (explicación trazable), `trainable` y, si aplica, `relatedSkills`.

- **RF-03 · Must · Tipos de brecha y prioridad.**
  - **Habilidades (`skill`):** una entrada por cada habilidad faltante en `missingSkills`.
    - Severidad `alta` si no hay habilidad relacionada que sirva de puente.
    - Severidad `media` si existe una habilidad relacionada en `relatedSkills` (por ejemplo, Excel como base para Power BI); mencionar el puente en `why`.
  - **Evidencia (`evidence`):** se genera si `profile.achievements.length === 0` o `match.breakdown.evidence < 70`.
    - Severidad `alta` si no hay logros o el puntaje es `< 40`; `media` si está entre 40 y 69.
    - Debe explicar que no es un requisito de título, sino que falta hacer visible lo que la persona ya sabe hacer.
  - **Condiciones (`income`, `modality`, `journey`, `location`):** se generan cuando la condición aleja el encaje.
    - `income`: si la renta objetivo supera la ofrecida. Severidad `alta` si la supera en más de 25%; `media` si es mayor pero hasta 25%; no generar si la expectativa es menor o igual a la oferta.
    - `modality` / `journey`: si no coinciden según las reglas de compatibilidad del matching; severidad `media` o `baja` según el caso.
    - `location`: si no es remoto y la comuna/región no es compatible; severidad `baja` o `media`.
    - `trainable: false`: no son «deficiencias» de la persona y no deben resolverse con un curso. La ruta debe proponer una acción de negociación, ajuste de expectativa o conversación con la PYME.
  - **Intereses/cultura:** no tratar como deficiencia ni generar un paso formativo por ello. Puede mencionarse como contexto de encaje, pero no como brecha personal.

- **RF-04 · Must · Foco y límite.**
  - Ordenar las brechas por severidad (`alta` > `media` > `baja`) y luego por relevancia para el rol.
  - El plan final debe tener **3 a 5 pasos**. Si hay más brechas que pasos, priorizar las más importantes y resumir las restantes en un texto breve de «Para seguir explorando» dentro del resumen del plan, sin crear una lista abrumadora.
  - Si el match es fuerte y no hay brechas `alta` ni `media`, `strongFit` debe ser `true` y la ruta debe enfocarse en **potenciar evidencia, preparar el relato de la experiencia y preparar la conversación con la PYME**. No inventar carencias para justificar pasos.

- **RF-05 · Must · Explicación clara.**
  - Cada brecha debe redactarse en lenguaje simple y no culpabilizante: por ejemplo, «La PYME pide Power BI y aún no aparece en tus habilidades», «Tu renta objetivo ($X) está por sobre la oferta ($Y)», «Tu evidencia aún es breve; puedes mostrar un proyecto concreto».
  - No usar etiquetas como «no apto», «débil» o «deficiente».

- **RF-06 · Must · Determinismo y trazabilidad.**
  - El diagnóstico debe ser determinista para los mismos datos de entrada.
  - Debe ser posible identificar qué brecha originó cada paso de la ruta (`gapIds`) y qué explicación la respalda.

### 3.2 Generación de la ruta con IA

- **RF-07 · Must · Capa de IA con proveedores intercambiables.**
  - Definir una interfaz `RoadmapAiProvider` (ver contratos en la sección 5) con un método `generate(request)` que devuelva una `PreparationRoadmap` validada.
  - Implementar al menos un **proveedor local determinista** (`LocalRoadmapProvider`) que funcione sin internet, sin claves y sin costo.
  - La UI debe consumir el servicio a través de una fachada orquestadora, no llamar directamente a un SDK ni a `fetch`.

- **RF-08 · Must · Generador local.**
  - Debe construir un plan personalizado usando: diagnóstico de brechas, perfil de talento (sin datos de contacto), PYME, match, preferencias de tiempo y ofertas disponibles.
  - El plan debe mencionar el rol, la empresa, las habilidades fortaleza y las brechas priorizadas; no puede ser una plantilla genérica idéntica para todos los casos.
  - Debe variar según el tipo de brecha:
    - Habilidad faltante → aprender/practicar la habilidad + entregable concreto + recurso formativo.
    - Evidencia insuficiente → documentar un proyecto, pololo, voluntariado o aprendizaje con resultado medible; opcionalmente vincular un curso si aporta evidencia.
    - Condición laboral → preparar una conversación o ajustar expectativas; sin curso.
    - Match fuerte → reforzar evidencia, preparar presentación personal y preguntas para la PYME.
  - Debe incorporar las ofertas seleccionadas de los conectores (sección 3.3) y referenciarlas por `offerIds`.

- **RF-09 · Must · Estructura mínima de la ruta.**
  - Una `PreparationRoadmap` debe contener:
    - `id`, `companyId`, `companyName`, `roleTitle`.
    - `summary` breve (máximo ~280 caracteres) y `encouragement` positivo y realista.
    - `gapAnalysis` con brechas priorizadas y fortalezas.
    - `steps`: 3 a 5 pasos ordenados.
    - `estimatedTotalMinutes`, `preferences`, `source` (`local` o `remote`), `generatedAt`, `fingerprint`.
    - `capacityNotice` opcional cuando el tiempo declarado no alcanza para todo el plan.
  - Cada paso debe contener: `id`, `order`, `title`, `gapIds`, `objective`, `why`, `actions` (2 a 3 acciones concretas), `deliverable` (evidencia o resultado tangible), `estimatedMinutes`, `timeframe` (por ejemplo «Esta semana», «En 2–3 semanas»), `offerIds` (puede ser vacío) y `completed` o manejo separado de completados.

- **RF-10 · Must · Personalización por tiempo disponible.**
  - La ruta debe aceptar preferencias simples:
    - `hoursPerWeek`: horas disponibles por semana (por defecto 5; rango razonable 1–40).
    - `horizon`: `urgent` («Lo antes posible»), `month` («En 1 mes») o `flexible` («Sin apuro»).
  - Con esos datos, ordenar y estimar los pasos. Si la capacidad total (`hoursPerWeek` × semanas del horizonte) es menor que la estimación del plan, mostrar `capacityNotice` explicando que no alcanzará a cubrir todo antes del plazo y sugerir priorizar las primeras acciones mientras se avanza en el resto.
  - No falsear estimaciones para que «todo calce»: son estimaciones referenciales y deben presentarse como tales.

- **RF-11 · Must · Validación y sanitización del plan.**
  - Crear una función `validateRoadmapPlan` que verifique: 3–5 pasos, campos obligatorios no vacíos, longitudes máximas razonables, `gapIds` existentes, `offerIds` existentes en el catálogo/registro de ofertas permitidas.
  - Si una salida (especialmente de un proveedor remoto) referencia `offerIds` inexistentes, se eliminan esas referencias; nunca se aceptan URLs, enlaces ni ofertas inventadas por el modelo.
  - Si el plan remoto no cumple el esquema, se descarta y se usa el generador local.

- **RF-12 · Should · Proveedor remoto opcional.**
  - Dejar preparado un `RemoteRoadmapProvider` o adaptador equivalente, desactivado por defecto, configurable mediante variables de entorno documentadas.
  - Debe usar un endpoint tipo proxy/BFF o un servicio configurado; **nunca** incluir claves secretas reales en variables `EXPO_PUBLIC_*` ni en el repositorio.
  - Debe tener timeout (por ejemplo 12 s) y enviar solo los datos necesarios del perfil (sin `whatsapp`, `email`, `contactName` ni otros datos de contacto).
  - Si no está configurado, no debe hacer ninguna llamada de red ni mostrar errores.
  - Si falla, el plan se genera igualmente con el proveedor local y se muestra un aviso no bloqueante.

- **RF-13 · Must · Fallback y manejo de errores.**
  - Cualquier fallo del proveedor remoto, de un conector o de la validación debe terminar en un plan local válido o en un estado de error con opción de reintentar; nunca en una pantalla rota.
  - Si se usó el fallback local tras un fallo remoto, informar con un `Notice` discreto: «Generamos tu ruta localmente porque el servicio de IA no estaba disponible».

- **RF-14 · Should · Prompt de runtime documentado.**
  - Si se implementa el proveedor remoto, documentar el prompt de sistema y el esquema JSON esperado (ver Anexo A). El modelo solo puede usar las ofertas normalizadas entregadas por el backend; no puede buscar en internet ni inventar enlaces.

### 3.3 Oferta formativa y conectores modulares de programas estatales

- **RF-15 · Must · Modelo normalizado `LearningOffer`.**
  - Toda oferta formativa, sin importar su fuente, debe normalizarse al modelo de la sección 5: `id`, `sourceId`, `sourceName`, `sourceType`, `title`, `description`, `skillIds`, `keywords`, `modality`, `scope`, `cost`, `durationLabel`, `url`, `isDemo`, `availability`, `lastVerifiedAt`, etc.
  - `url` debe apuntar al portal oficial o a una ficha oficial verificada. En la demo se permiten enlaces a los portales oficiales, nunca URLs inventadas.

- **RF-16 · Must · Interfaz de conector.**
  - Definir `ProgramConnector` con metadatos (`id`, `name`, `sourceType`, `mode: 'demo' | 'live'`, `officialUrl`) y un método `search(query: OfferQuery): Promise<LearningOffer[]>`.
  - El conector es responsable de traducir su fuente al modelo normalizado. La UI y el generador del plan no deben conocer detalles de SENCE, Chile Valora ni de futuros programas.

- **RF-17 · Must · Registro modular y búsqueda agregada.**
  - Crear un registro de conectores (`src/lib/programs/registry.ts` o equivalente) con:
    - `registerConnector`, `getConnector`, `listConnectors`.
    - `searchOffers(query)`: consulta todos los conectores habilitados con `Promise.allSettled`, aplica timeout por fuente (sugerido 4 s), aísla fallos, deduplica por `id`, ordena por relevancia y limita resultados.
    - `getOfferById(id)` para resolver los `offerIds` de una ruta guardada.
  - Un conector caído o lento no debe impedir que aparezcan ofertas de los demás ni que se genere el plan.

- **RF-18 · Must · Conectores iniciales: SENCE y Chile Valora.**
  - **SENCE (`sence`):** cursos, becas y programas de capacitación; portal oficial `https://www.sence.cl/`. Los datos semilla deben representar ofertas formativas de ejemplo (por ejemplo, Excel, Power BI, redacción, atención de público, logística, contabilidad, inglés), marcadas con `isDemo: true` y `availability: 'por_confirmar'`.
  - **Chile Valora (`chileValora`):** certificación de competencias laborales y perfiles ocupacionales; portal oficial `https://www.chilevalora.cl/`. Los datos semilla deben representar rutas de certificación de ejemplo vinculadas a habilidades del catálogo, marcadas con `isDemo: true`.
  - **No afirmar afiliación, convenio ni respaldo oficial** de SENCE o Chile Valora por parte de PrimerPega.
  - Los nombres de cursos/certificaciones de ejemplo deben ser genéricos y claramente demostrativos; no inventar códigos oficiales, fechas de convocatoria, cupos ni montos.

- **RF-19 · Must · Cobertura del catálogo de habilidades.**
  - El catálogo demo debe cubrir, idealmente, **todas las habilidades del catálogo actual** (`python`, `sql`, `excel`, `powerbi`, `data`, `ml`, `react`, `soporte`, `redes`, `canva`, `figma`, `redaccion`, `atencion`, `ventas`, `inventario`, `logistica`, `contabilidad`, `admin`, `ingles`), ya sea con una oferta por habilidad o con ofertas grupales que listen varios `skillIds`.
  - Si alguna habilidad no tiene oferta, el flujo debe mostrar el fallback de RF-21 sin errores.
  - Incluir ofertas de ambos conectores y, al menos, una oferta para `redaccion` (brecha frecuente en el match de ejemplo Camila ↔ DataWise).

- **RF-20 · Must · Cruce brecha ↔ oferta.**
  - Al generar la ruta, consultar el registro con las habilidades faltantes (IDs y etiquetas) y, si aporta valor, con habilidades relacionadas.
  - Priorizar coincidencia exacta de `skillId`, luego habilidad relacionada, luego misma área; preferir modalidad compatible con el perfil (online/remota si la persona busca remoto o está fuera de la región), gratuidad cuando esté informada y ofertas con `availability` disponible sobre `por_confirmar`.
  - Asignar como máximo 1–2 ofertas por paso para no saturar; mostrar por qué se sugiere («Coincide con Redacción y copy»).
  - Las ofertas deben ser solo sugerencias: la persona decide si revisa el enlace oficial.

- **RF-21 · Must · Fallback cuando no hay oferta.**
  - Si no hay ofertas para una brecha, el paso debe incluir una acción de autoaprendizaje/práctica concreta y un enlace genérico al portal oficial de SENCE y/o Chile Valora, indicando explícitamente que no hay una ficha verificada para esa habilidad.
  - No dejar pasos vacíos, recursos falsos ni enlaces rotos.

- **RF-22 · Must · Extensión a nuevos programas estatales.**
  - Agregar un nuevo programa debe requerir solo: crear un archivo de conector, implementar `ProgramConnector`, registrarlo y agregar sus metadatos. No debe ser necesario modificar `RoadmapScreen`, el generador de la ruta ni el modelo `LearningOffer`.
  - Documentar el procedimiento y un esqueleto de conector en `docs/CONECTORES_PROGRAMAS.md` y enlazarlo desde `README.md`.
  - Dejar ejemplos de conectores futuros (por ejemplo OMIL, FOSIS, CORFO, programas regionales o ministeriales) solo como documentación/arquitectura, sin implementarlos si no hay datos verificados.

- **RF-23 · Must · Modo `demo` vs `live`.**
  - Los conectores semilla operan en modo `demo` usando catálogo local; no simulan respuestas en vivo.
  - Para modo `live`, documentar que se requiere una API pública documentada, RSS/JSON oficial o un proxy backend que evite CORS y proteja credenciales. No scrapear portales ni consumir endpoints no documentados desde el cliente.
  - La UI debe indicar si la oferta es «Dato de ejemplo» / `isDemo` y mostrar la fuente; para ofertas live, mostrar `lastVerifiedAt` si existe.

- **RF-24 · Must · Enlaces externos y transparencia.**
  - El botón de recurso («Ver en SENCE», «Ver en Chile Valora», «Ver ficha oficial») debe abrir el enlace con `openExternalLink` (o utilidad equivalente) y tener etiqueta accesible.
  - Mostrar un aviso claro: «PrimerPega no gestiona inscripciones, cupos ni fechas. Revisa requisitos y disponibilidad en el sitio oficial.»
  - No hay inscripción automática, ni formularios que envíen datos a esos portales.

### 3.4 Experiencia de usuario del roadmap

- **RF-25 · Must · Navegación a la ruta.**
  - Desde `CompanyMatchCard`, pulsar «Preparar mi ruta» debe abrir una vista de ruta para esa PYME dentro de `TalentScreen`.
  - Gestionar la subvista con estado local (por ejemplo `roadmapCompanyId: string | null`) y scroll al inicio al abrir/volver.
  - Si ya existe una ruta guardada para esa PYME, abrirla directamente con su progreso; si no existe, generarla (o mostrar el estado de generación).
  - Debe haber una acción visible **«Volver a mis matches»** arriba y al final.

- **RF-26 · Must · Encabezado y resumen.**
  - Encabezado con: retorno, etiqueta «RUTA DE PREPARACIÓN», título «Prepárate para [rol] en [empresa]», score/etiqueta del match y estado general.
  - Resumen con: fortalezas (chips de habilidades coincidentes), número de brechas priorizadas, tiempo total estimado, progreso (`pasos completados / total`) y barra de progreso.
  - Si hay `capacityNotice`, mostrarlo como `Notice` visible pero no alarmista.

- **RF-27 · Must · Ajustes del plan.**
  - Permitir ajustar `hoursPerWeek` y `horizon` con controles simples y accesibles (por ejemplo chips `3 h`, `5 h`, `8 h` y horizonte `Lo antes posible`, `En 1 mes`, `Sin apuro`).
  - Al cambiarlos, ofrecer **«Actualizar ruta»**; si ya hay progreso, pedir confirmación indicando que se recalculará el plan y se reiniciará el avance de pasos.
  - Los ajustes deben persistirse en el registro de la ruta.

- **RF-28 · Must · Brechas priorizadas.**
  - Mostrar una sección «Tus brechas para esta oportunidad» con las brechas priorizadas en lenguaje claro.
  - Distinguir visualmente habilidad/evidencia (accionable con formación/práctica) de condiciones laborales (conversación/negociación/expectativa), usando pills o etiquetas, no solo color.
  - Si `strongFit` es verdadero, mostrar un reconocimiento positivo: «Tu perfil ya cubre lo principal; esta ruta te ayuda a mostrarlo mejor».

- **RF-29 · Must · Tarjetas de pasos.**
  - Timeline o lista numerada de 3–5 pasos con: número, título, pill de prioridad/tiempo, objetivo, «Por qué este paso» (conexión con la brecha), acciones (2–3 bullets), entregable/evidencia esperada, tiempo estimado y recursos asociados.
  - Estado del paso: pendiente / completado; botón accesible **«Marcar como completado»** y **«Reabrir paso»**.
  - Al completar un paso, actualizar barra y contador; si se completan todos, mostrar un `Notice` de logro y sugerir actualizar el perfil con la nueva evidencia y/o hablar directo con la PYME.
  - No usar solo color para indicar estado; incluir icono/texto.

- **RF-30 · Must · Recursos sugeridos.**
  - Cada oferta se muestra en una tarjeta con: badge de fuente (SENCE / Chile Valora / otro), badge «Dato de ejemplo» si `isDemo`, título, descripción breve, modalidad, alcance (nacional/región), costo si está informado, duración, habilidad(es) relacionadas y botón «Ver ficha oficial» / «Ir al sitio oficial».
  - Si una oferta no tiene ficha específica, el botón lleva al portal oficial y el texto lo aclara.
  - Las tarjetas deben verse bien apiladas en móvil y en grilla/columna en escritorio.

- **RF-31 · Should · Hablar directo desde la ruta.**
  - Reutilizar `ContactModal`, `buildTalentMessage` y `contactCompany` para ofrecer «Hablar directo» por WhatsApp o correo desde el encabezado o al final de la ruta.
  - Debe registrar la conexión y abrir el enlace externo igual que en `TalentResults`, sin duplicar lógica.
  - Si no se implementa en esta iteración, dejar el botón «Volver a la oportunidad» y documentar la limitación.

- **RF-32 · Must · Actualización por cambios en perfil u oportunidad.**
  - Guardar un `fingerprint` determinista con los datos relevantes del perfil, la PYME y el match/preferencias.
  - Al volver a abrir una ruta guardada, si el fingerprint actual difiere, mostrar un banner: «Tu perfil o esta oportunidad cambiaron. Actualiza tu ruta para reflejar tus avances.»
  - No regenerar automáticamente ni borrar el progreso sin confirmación. Al confirmar «Actualizar ruta», generar un plan nuevo y reiniciar el progreso de pasos, informando antes.
  - Si el perfil ya no tiene la habilidad faltante, la nueva ruta no debe seguir mostrándola como brecha.

- **RF-33 · Must · Estados vacíos, carga y error.**
  - Estado de generación con indicador de carga y texto «Armando tu ruta…» (sin bloquear la navegación si es local).
  - Si la generación falla, mensaje claro y botón «Reintentar» / «Volver a mis matches».
  - Si no hay talento, no debe poder accederse a la vista.
  - Si no hay ofertas, mostrar el fallback de RF-21.
  - Si no hay brechas, mostrar el estado de match fuerte (RF-04) y pasos de preparación de evidencia/conversación.

- **RF-34 · Must · Responsive y accesibilidad.**
  - Breakpoints existentes (`useResponsive`): móvil `<720`, tablet `720–1079`, escritorio `≥1080`.
  - Probar a 390 px y 1440 px sin desbordamiento horizontal (`scrollWidth === clientWidth`).
  - Botones, chips y enlaces con `accessibilityRole`, `accessibilityLabel`, estados accesibles y foco visible en web.
  - Textos legibles, contraste adecuado, áreas táctiles cómodas; no depender solo del color.

### 3.5 Estado, persistencia y datos

- **RF-35 · Must · Extender persistencia sin romper lo existente.**
  - Agregar `roadmaps` (lista o mapa por `companyId`) al estado persistente. Si se usa una clave nueva, documentarla y mantener compatibilidad con los datos actuales.
  - Al hidratar, normalizar rutas antiguas o inválidas sin romper la carga; si no existe `roadmaps`, inicializar vacío.
  - `resetAll` («Borrar mis datos locales») debe borrar también las rutas y su progreso.

- **RF-36 · Must · Acciones de estado.**
  - Exponer en `AppContext` acciones tipadas equivalentes a:
    - `saveRoadmap(record)`
    - `toggleRoadmapStep(companyId, stepId, completed)` o `updateRoadmapProgress`
    - `clearRoadmap(companyId)` (opcional pero útil)
  - Las rutas deben quedar asociadas al `companyId` y al `candidateId`/perfil actual. Si cambia el perfil local de talento, una ruta de otro perfil no debe mostrarse como propia; como mínimo, invalidar/marcar stale por fingerprint y no mezclar progreso entre perfiles.

- **RF-37 · Must · Persistencia del progreso.**
  - Marcar/desmarcar un paso debe guardarse de inmediato en `AsyncStorage` y sobrevivir recarga de la página.
  - La hidratación no debe perder pasos completados ni duplicar registros.

- **RF-38 · Should · Historial ligero.**
  - Guardar `createdAt` y `updatedAt` de la ruta. No se requiere historial de versiones anterior; basta con la ruta vigente y su fecha de generación/actualización.

### 3.6 Privacidad, ética y comunicaciones

- **RF-39 · Must · Minimización de datos.**
  - El generador local y cualquier proveedor remoto reciben solo los datos necesarios: nombre o seudónimo, titular, comuna/región, modalidad/jornada/disponibilidad, renta objetivo, habilidades, intereses, prioridades, logros y preferencias de tiempo. **Nunca** enviar `whatsapp`, `email` ni `contactName` a un LLM.
  - No pedir RUT, fecha de nacimiento, dirección, datos de salud, género, nacionalidad ni situación socioeconómica.

- **RF-40 · Must · Sin promesas ni sesgos.**
  - No afirmar que la persona conseguirá empleo, que un curso o certificación garantiza contratación ni que la ruta es una evaluación de idoneidad.
  - No usar la ruta para desincentivar el contacto directo con la PYME por tener brechas. El mensaje debe ser que la preparación mejora las opciones, no que primero debe completar todo para poder hablar.
  - Aclarar que las estimaciones de tiempo son referenciales.

- **RF-41 · Must · Tono y consistencia de copy.**
  - Español chileno claro, cercano y respetuoso; tuteo consistente con la app.
  - Preferir «brecha», «por reforzar», «próximo paso», «puedes practicar», «te sugerimos».
  - Evitar «deficiencia», «no calificas», «insuficiente» como etiqueta personal.
  - No reintroducir estados de postulación/invitación. Si se usa la palabra «postular», debe quedar claro que es una acción externa o futura, no un estado interno de PrimerPega.

- **RF-42 · Must · Datos de ejemplo transparentes.**
  - Toda oferta demo debe llevar `isDemo: true` y mostrarse con badge «Dato de ejemplo» / «Oferta de ejemplo».
  - Actualizar `docs/DATOS_SINTETICOS.md` con el catálogo de programas demo, su origen ficticio y los enlaces oficiales utilizados.
  - Mantener las cifras de contexto del kit sin cambios.

- **RF-43 · Must · No regresiones.**
  - Mantener intactos los flujos existentes de talento y PYME, los contactos directos por WhatsApp/correo, la edición de perfiles, el matching y el borrado de datos locales.

- **RF-44 · Must · Documentación de entrega.**
  - Actualizar `README.md` con: funcionalidad, cómo probar la ruta, arquitectura del módulo, variables de entorno (si aplica), comando de ejecución y limitaciones.
  - Crear `docs/CONECTORES_PROGRAMAS.md` con la guía para agregar conectores estatales, el contrato `ProgramConnector`, el modelo `LearningOffer` y la diferencia entre modo `demo` y `live`.
  - Actualizar `docs/DATOS_SINTETICOS.md` con las ofertas ficticias.

---

## 4. Flujo de usuario esperado

1. **Talento** carga un perfil (por ejemplo, Camila) y ve sus PYMES ordenadas.
2. En una tarjeta de PYME (por ejemplo, DataWise Consultores) pulsa **«Preparar mi ruta»**.
3. Se abre la **Ruta de preparación** para ese rol. Se muestra el resumen: fortalezas, brechas priorizadas, tiempo estimado y progreso (inicialmente 0).
4. Si es la primera vez, la ruta se genera automáticamente (con indicador de carga). Si ya existía, se muestra con su progreso.
5. La persona revisa:
   - Una lista breve de brechas explicadas.
   - 3–5 pasos con acciones, entregable, tiempo y recursos sugeridos de SENCE / Chile Valora.
   - Ofertas con badge de fuente y «Dato de ejemplo», enlace externo oficial y aviso de verificación.
   - Un aviso honesto si el tiempo declarado no alcanza para todo.
6. Puede ajustar **horas por semana** y **horizonte**, y pulsar **«Actualizar ruta»**.
7. Marca un paso como completado y ve actualizarse la barra de progreso. Al recargar, el progreso se mantiene.
8. Si completa todos los pasos, ve un mensaje de cierre que sugiere sumar la nueva evidencia a su perfil y/o hablar directo con la PYME.
9. Puede volver a **«Mis matches»** o abrir **«Hablar directo»** (si está implementado en la ruta) para escribir por WhatsApp o correo.
10. Si edita su perfil y vuelve a una ruta guardada, ve el aviso de que la ruta puede estar desactualizada y puede regenerarla.

---

## 5. Contratos de datos sugeridos

> Son contratos de referencia. Pueden ajustarse nombres o ubicación, pero deben mantenerse la separación de responsabilidades, el tipado estricto y la compatibilidad con el modelo actual (`TalentProfile`, `CompanyProfile`, `MatchResult`, `Connection`).

```ts
export type GapType =
  | 'skill'
  | 'evidence'
  | 'income'
  | 'modality'
  | 'journey'
  | 'location';

export type GapSeverity = 'alta' | 'media' | 'baja';

export interface GapItem {
  id: string;                 // estable, ej: "skill:powerbi", "evidence", "income"
  type: GapType;
  key: string;                // skillId, "evidence", "salary", "modality", etc.
  label: string;              // texto corto para UI
  severity: GapSeverity;
  why: string;                // explicación trazable para la persona
  current?: string;
  target?: string;
  trainable: boolean;         // false para condiciones laborales
  relatedSkills?: string[];   // habilidades puente (labels o IDs)
}

export interface GapAnalysis {
  companyId: string;
  candidateId: string;
  gaps: GapItem[];
  strongFit: boolean;
  strengths: string[];
}

export type RoadmapHorizon = 'urgent' | 'month' | 'flexible';

export interface RoadmapPreferences {
  hoursPerWeek: number;       // 1..40; default 5
  horizon: RoadmapHorizon;    // default 'flexible'
}

export interface RoadmapStep {
  id: string;
  order: number;
  title: string;
  gapIds: string[];
  objective: string;
  why: string;
  actions: string[];          // 2..3 acciones concretas
  deliverable: string;        // evidencia o resultado tangible
  estimatedMinutes: number;
  timeframe: string;          // "Esta semana", "En 2-3 semanas", etc.
  offerIds: string[];         // IDs de LearningOffer; puede ser []
  completed?: boolean;
}

export type RoadmapSource = 'local' | 'remote';

export interface PreparationRoadmap {
  id: string;
  companyId: string;
  companyName: string;
  roleTitle: string;
  summary: string;
  encouragement: string;
  gapAnalysis: GapAnalysis;
  steps: RoadmapStep[];       // 3..5 pasos
  estimatedTotalMinutes: number;
  preferences: RoadmapPreferences;
  source: RoadmapSource;
  sourceLabel: string;
  generatedAt: string;        // ISO
  fingerprint: string;
  capacityNotice?: string;
}

export interface RoadmapRecord {
  companyId: string;
  candidateId: string;
  plan: PreparationRoadmap;
  completedStepIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface LearningOffer {
  id: string;                 // estable y único, ej: "sence-demo-excel"
  sourceId: string;           // "sence" | "chileValora" | futuro conector
  sourceName: string;         // "SENCE" | "Chile Valora"
  sourceType: 'course' | 'certification' | 'program' | 'guidance';
  title: string;
  description: string;
  providerName?: string;
  skillIds: string[];         // IDs del catálogo de habilidades
  keywords: string[];
  modality: 'Online' | 'Presencial' | 'Híbrida' | 'Autoformación';
  scope: 'Nacional' | string; // región, comuna o "Nacional"
  cost: 'Gratuito' | 'Cofinanciado' | 'No informado';
  durationLabel: string;
  durationHours?: number;
  requirements?: string;
  certification?: string;
  url: string;                // portal oficial o ficha oficial verificada
  isDemo: boolean;
  availability: 'disponible' | 'por_confirmar' | 'no_disponible';
  lastVerifiedAt?: string;    // ISO, cuando aplique
}

export interface OfferQuery {
  skillIds?: string[];
  skillLabels?: string[];
  keywords?: string[];
  region?: string;
  modality?: LearningOffer['modality'];
  limit?: number;
}

export interface ProgramConnector {
  id: string;
  name: string;
  sourceType: LearningOffer['sourceType'];
  mode: 'demo' | 'live';
  officialUrl: string;
  search(query: OfferQuery): Promise<LearningOffer[]>;
}

/** Versión saneada para IA: sin WhatsApp, email ni persona de contacto. */
export type RoadmapTalentInput = Omit<TalentProfile, 'whatsapp' | 'email'>;
export type RoadmapCompanyInput = Omit<CompanyProfile, 'whatsapp' | 'email' | 'contactName'>;

export interface RoadmapAiRequest {
  talent: RoadmapTalentInput;
  company: RoadmapCompanyInput;
  match: MatchResult;
  gapAnalysis: GapAnalysis;
  preferences: RoadmapPreferences;
  offers: LearningOffer[];
  fingerprint: string;
}

export interface RoadmapAiProvider {
  id: string;
  label: string;
  generate(request: RoadmapAiRequest): Promise<PreparationRoadmap>;
}
```

### 5.1 Reglas para el registro de conectores

- `searchOffers(query)` debe devolver siempre un arreglo, incluso si un conector falla (se registra el error internamente y se devuelven las ofertas de las demás fuentes).
- Cada oferta debe tener `id` único con prefijo de fuente (`sence-demo-*`, `chilevalora-demo-*`) para evitar colisiones al agregar conectores.
- El registro debe permitir activar/desactivar conectores por configuración sin tocar la UI.
- Los conectores en modo `live` deben manejar timeout, errores HTTP y respuestas inválidas; nunca romper la generación de la ruta.

### 5.2 Firma de la capa de orquestación

```ts
// src/lib/roadmapAi.ts (o equivalente)
export interface GenerateRoadmapInput {
  talent: TalentProfile;
  company: CompanyProfile;
  match: MatchResult;
  preferences: RoadmapPreferences;
  existingRecord?: RoadmapRecord | null;
}

export async function generateRoadmap(
  input: GenerateRoadmapInput,
): Promise<{ plan: PreparationRoadmap; record: RoadmapRecord; usedFallback: boolean }>;
```

La fachada debe: diagnosticar brechas → buscar ofertas en el registro → construir la request saneada → invocar el proveedor configurado (local por defecto) → validar el plan → crear/actualizar el `RoadmapRecord` → devolver el resultado.

---

## 6. Arquitectura y archivos sugeridos

La siguiente organización es una guía; se puede adaptar si se mantiene la separación de responsabilidades.

```text
src/
├── types.ts                              # Agregar tipos del roadmap o reexportar desde types/roadmap.ts
├── data/
│   ├── catalog.ts                        # Existente: habilidades y comunas
│   ├── synthetic.ts                      # Existente: talentos y PYMES
│   └── programCatalog.ts                 # NUEVO: ofertas demo SENCE / Chile Valora
├── lib/
│   ├── matching.ts                       # Existente (reutilizar reglas; no romper)
│   ├── contact.ts                        # Existente (reutilizar openExternalLink, mensajes)
│   ├── roadmapGaps.ts                    # NUEVO: diagnóstico de brechas
│   ├── roadmap.ts                        # NUEVO: generador local, validación y fingerprint
│   ├── roadmapAi.ts                      # NUEVO: interfaz de proveedor, fachada y proveedor remoto opcional
│   └── programs/
│       ├── types.ts                      # NUEVO: LearningOffer, OfferQuery, ProgramConnector
│       ├── registry.ts                   # NUEVO: registro y búsqueda agregada
│       ├── chileValora.ts                # NUEVO: conector Chile Valora (modo demo)
│       ├── sence.ts                      # NUEVO: conector SENCE (modo demo)
│       └── index.ts                      # NUEVO: registro inicial de conectores
├── state/
│   └── AppContext.tsx                    # Extender con roadmaps y acciones
├── screens/
│   ├── TalentScreen.tsx                  # Añadir subvista de ruta
│   └── talent/
│       ├── TalentResults.tsx             # Existente
│       ├── CompanyMatchCard.tsx          # Añadir entrada «Preparar mi ruta»
│       ├── RoadmapScreen.tsx             # NUEVO: pantalla de la ruta
│       └── roadmap/
│           ├── GapSummary.tsx            # NUEVO: brechas priorizadas y fortalezas
│           ├── RoadmapStepCard.tsx       # NUEVO: tarjeta de paso y estado
│           ├── ResourceCard.tsx          # NUEVO: oferta formativa con fuente
│           └── PlanControls.tsx          # NUEVO: horas, horizonte y actualización
├── components/
│   ├── ContactModal.tsx                  # Existente (reutilizar si se ofrece «Hablar directo»)
│   └── ui.tsx                            # Extender solo si hace falta; evitar duplicar UI
docs/
├── DATOS_SINTETICOS.md                   # Actualizar con ofertas demo
├── CONECTORES_PROGRAMAS.md               # NUEVO: guía modular de conectores estatales
└── REQUERIMIENTOS_ROADMAP_IA.md         # Este documento
README.md                                 # Actualizar funcionalidad, demo, arquitectura y límites
```

### 6.1 Decisiones de arquitectura esperadas

- **Diagnóstico separado del generador:** `roadmapGaps.ts` no conoce la UI ni los conectores; devuelve datos.
- **Proveedor de IA desacoplado:** el generador local y el remoto implementan la misma interfaz; la UI solo usa la fachada.
- **Conectores como plugins:** el registro es la única pieza que conoce todos los programas; el generador recibe ofertas ya normalizadas.
- **Ofertas inmutables en la demo:** las ofertas semilla viven en `programCatalog.ts`; los conectores demo las filtran y normalizan, sin llamadas de red.
- **Estado local:** las rutas se guardan igual que perfiles y conexiones; no hay backend.

---

## 7. Plan de implementación por fases

### Fase 0 — Preparación
- [ ] Leer los archivos relevantes y confirmar que `npm run typecheck` y `npm run build:web` pasan antes de empezar.
- [ ] Identificar helpers de matching reutilizables para condiciones (modalidad, ubicación, jornada, renta).

### Fase 1 — Núcleo de datos y diagnóstico
- [ ] Agregar los tipos del roadmap en `src/types.ts` (o archivo separado reexportado).
- [ ] Implementar `roadmapGaps.ts` con diagnóstico tipado, severidades y explicaciones.
- [ ] Implementar `programCatalog.ts` con ofertas demo de SENCE y Chile Valora, cubriendo el catálogo de habilidades.
- [ ] Implementar `programs/types.ts`, `registry.ts`, `chileValora.ts`, `sence.ts` e `index.ts`.
- [ ] Verificar búsqueda agregada, aislamiento de fallos y fallback sin ofertas.

### Fase 2 — Generador local y validación
- [ ] Implementar `roadmap.ts` con el generador local determinista (3–5 pasos, tono, tiempos, entregables, recursos).
- [ ] Implementar `validateRoadmapPlan` y el cálculo de `fingerprint`.
- [ ] Implementar `roadmapAi.ts` con interfaz de proveedor, fachada `generateRoadmap` y registro del proveedor local.
- [ ] Implementar `capacityNotice` y ajuste por horas/horizonte.

### Fase 3 — Persistencia
- [ ] Extender `PersistentState` con `roadmaps` y normalización al hidratar.
- [ ] Agregar acciones de guardado, actualización de progreso y borrado en `AppContext`.
- [ ] Asegurar que `resetAll` elimine las rutas.
- [ ] Verificar compatibilidad con datos existentes en `AsyncStorage`.

### Fase 4 — Interfaz y flujo
- [ ] Añadir el botón «Preparar mi ruta» en `CompanyMatchCard`.
- [ ] Crear `RoadmapScreen` y subcomponentes (`GapSummary`, `RoadmapStepCard`, `ResourceCard`, `PlanControls`).
- [ ] Integrar la subvista en `TalentScreen` con navegación de ida y vuelta.
- [ ] Implementar estados de carga, error, sin ofertas, match fuerte y ruta desactualizada.
- [ ] Implementar seguimiento de pasos y mensaje de ruta completada.
- [ ] Implementar «Hablar directo» desde la ruta reutilizando `ContactModal` si el tiempo lo permite (Should).
- [ ] Revisar responsive 390 / 1440, accesibilidad y textos.

### Fase 5 — IA remota opcional, documentación y QA
- [ ] Implementar o dejar documentado el proveedor remoto opcional con timeout, sanitización y fallback.
- [ ] Escribir `docs/CONECTORES_PROGRAMAS.md`.
- [ ] Actualizar `README.md` y `docs/DATOS_SINTETICOS.md`.
- [ ] Ejecutar QA funcional y visual; corregir bugs; ejecutar `npm run typecheck` y `npm run build:web`.

---

## 8. Criterios de aceptación y plan de QA

### 8.1 Pruebas funcionales mínimas

- [ ] **Ruta desde Camila a DataWise:** al pulsar «Preparar mi ruta» en la tarjeta de DataWise se abre la ruta con 3–5 pasos, resumen, al menos una brecha y recursos sugeridos. La brecha de `Redacción y copy` (si aparece como faltante) muestra al menos una oferta demo de SENCE o Chile Valora.
- [ ] **Trazabilidad:** cada paso indica al menos una brecha en `gapIds` y su texto «Por qué este paso» coincide con la brecha explicada.
- [ ] **Ofertas y enlaces:** las ofertas muestran fuente, badge de dato de ejemplo y enlace externo. Al pulsar el botón se invoca `openExternalLink` con una URL oficial; no hay URLs inventadas.
- [ ] **Progreso persistente:** marcar un paso como completado actualiza el contador y la barra; al recargar la página el estado se conserva. Reabrir el paso descuenta el progreso.
- [ ] **Completar ruta:** al completar todos los pasos se muestra el mensaje de cierre y la sugerencia de actualizar el perfil / hablar directo.
- [ ] **Match fuerte sin carencias:** con un perfil que cubre todo lo principal (por ejemplo, un match ≥80 sin brechas altas), la ruta no inventa brechas severas y propone pasos de evidencia/relato/conversación.
- [ ] **Ajuste de tiempo:** cambiar horas por semana u horizonte y pulsar «Actualizar ruta» recalcula el plan; si el tiempo no alcanza, aparece `capacityNotice` con lenguaje honesto.
- [ ] **Ruta desactualizada:** editar el perfil (por ejemplo, agregar una habilidad que faltaba) y volver a la ruta muestra el aviso de actualización; al regenerar, la brecha desaparece y el progreso se reinicia tras confirmación.
- [ ] **Fallback sin ofertas:** con una habilidad personalizada sin oferta (por ejemplo, «Soldadura submarina»), el paso muestra acción de práctica + enlace genérico al portal oficial, sin errores ni recursos falsos.
- [ ] **Fallo de conector:** si un conector lanza un error o se demora más que el timeout, la ruta se genera con los demás conectores y sin pantalla rota.
- [ ] **Modularidad:** se puede agregar un conector de prueba (por ejemplo, `omil-demo`) registrándolo y la búsqueda agregada lo incluye sin modificar `RoadmapScreen` ni el generador.
- [ ] **Borrar datos locales:** tras usar «Borrar mis datos locales», desaparecen perfiles, conexiones y rutas; al recargar no hay rutas huérfanas.
- [ ] **Regresiones:** los flujos existentes de talento, PYME, matching, formularios, renta flexible y contacto directo por WhatsApp/correo siguen funcionando.

### 8.2 Pruebas de IA y fallback

- [ ] El proveedor local genera una ruta válida sin conexión a internet y sin variables de entorno.
- [ ] `validateRoadmapPlan` rechaza o sanea: cantidad de pasos fuera de rango, campos vacíos, `gapIds` inexistentes y `offerIds` desconocidos.
- [ ] Si el proveedor remoto no está configurado, no hay peticiones de red ni errores en consola.
- [ ] Si el proveedor remoto falla, se usa el plan local y se muestra el aviso de fallback.
- [ ] La request enviada a un proveedor remoto no contiene `whatsapp`, `email` ni `contactName`.

### 8.3 Pruebas de responsive y accesibilidad

- [ ] A 390 px: la tarjeta con «Preparar mi ruta» y «Hablar directo» no desborda; la ruta, pasos, ofertas y controles se apilan y son utilizables; `document.documentElement.scrollWidth === clientWidth`.
- [ ] A 1440 px: la ruta aprovecha el ancho con jerarquía clara, sin columnas rotas ni textos cortados.
- [ ] Todos los botones e interruptores tienen rol, etiqueta accesible y foco visible; los estados no dependen solo del color.
- [ ] Los enlaces externos indican que abren un sitio externo y no expulsan de la app sin advertencia.

### 8.4 Comandos a ejecutar antes de entregar

```bash
npm run typecheck
npm run build:web
# Servir dist/ y probar en navegador a 1440 px y 390 px
python3 -m http.server 8099 --directory dist
```

Revisar también la consola del navegador: sin errores no controlados, sin advertencias de claves de React y sin peticiones inesperadas cuando no hay proveedor remoto configurado.

---

## 9. Ejemplo de tono y contenido esperado

Para Camila (Analista de datos junior) y DataWise Consultores (Trainee en análisis de datos), una ruta podría verse así (los textos son orientativos):

- **Resumen:** «Tu perfil ya calza fuerte con esta oportunidad. Esta ruta te ayuda a cerrar una habilidad por reforzar y a mostrar mejor tu evidencia.»
- **Brechas priorizadas:**
  - `Redacción y copy` · habilidad por reforzar · «La PYME pide redactar reportes y contenidos; aún no declaras esta habilidad.»
- **Paso 1 — «Refuerza tu redacción para reportes»**
  - Por qué: la PYME necesita comunicar hallazgos por escrito.
  - Acciones: completar un curso breve de redacción; reescribir el resumen de tu dashboard con foco en hallazgos y recomendaciones.
  - Entregable: resumen de una página con 3 hallazgos y 1 recomendación.
  - Tiempo estimado: 3 h · «Esta semana».
  - Recurso: oferta demo de SENCE o Chile Valora con badge «Dato de ejemplo».
- **Paso 2 — «Haz visible tu mejor evidencia»**
  - Por qué: tu dashboard es tu carta de presentación; conviene contarlo con resultado y contexto.
  - Acciones: actualizar la descripción del logro con métricas; preparar una explicación de 60 segundos.
  - Entregable: logro actualizado en tu perfil.
- **Paso 3 — «Prepara tu conversación con DataWise»**
  - Por qué: puedes llegar con preguntas concretas y una propuesta de valor clara.
  - Acciones: preparar 3 preguntas sobre el equipo y la mentoría; practicar tu presentación; revisar el mensaje de WhatsApp/correo antes de enviarlo.
  - Entregable: guion breve de conversación.

> Los textos finales deben generarse dinámicamente según el perfil, la PYME, el match y las ofertas disponibles. El ejemplo solo fija el nivel de personalización y tono esperado.

---

## 10. Anexo A — Prompt sugerido para un proveedor LLM remoto (opcional)

> Solo se usa si se implementa `RemoteRoadmapProvider`. El endpoint debe recibir este prompt y devolver exclusivamente JSON válido. Las ofertas y sus URLs siempre provienen del backend, nunca del modelo.

```text
Eres un orientador vocacional para personas que buscan su primer empleo en Chile.
Recibirás un perfil de talento (sin datos de contacto), una PYME con su rol, el resultado de un match explicable, un diagnóstico de brechas priorizadas, preferencias de tiempo y una lista cerrada de ofertas formativas normalizadas.

Tu tarea es crear una «Ruta de preparación» personalizada, realista y respetuosa para ayudar a la persona a prepararse para postular o contactar directo a esta oportunidad.

Reglas obligatorias:
1. Responde SOLO con JSON válido que cumpla el esquema entregado. No incluyas markdown, explicaciones ni texto fuera del JSON.
2. Genera entre 3 y 5 pasos ordenados por prioridad. Cada paso debe estar vinculado a una o más brechas por su id (gapIds).
3. No inventes brechas que no estén en el diagnóstico. Si no hay brechas severas, enfoca los pasos en fortalecer evidencia y preparar la conversación.
4. Las condiciones laborales no se resuelven con cursos: propone conversación, negociación o ajuste de expectativas.
5. Usa solo las ofertas de la lista `offers` y referencia sus ids en `offerIds`. No inventes cursos, instituciones, URLs, cupos, fechas ni códigos. Si ninguna oferta sirve para un paso, deja `offerIds` vacío y sugiere una acción de práctica concreta.
6. No prometas empleo, certificación garantizada, entrevistas ni resultados. No uses lenguaje discriminatorio, estigmatizante ni juicios sobre la persona.
7. No uses edad, género, nacionalidad, situación socioeconómica ni otros datos sensibles; si no están en la entrada, no los supongas.
8. Escribe en español de Chile, claro, cercano y breve. Títulos de pasos de hasta 90 caracteres; descripciones y explicaciones de hasta 280 caracteres; 2 o 3 acciones por paso; entregable concreto y verificable.
9. Ajusta la carga y los tiempos a `hoursPerWeek` y `horizon`. Si el tiempo no alcanza para todo, indícalo en `capacityNotice` y prioriza las acciones más importantes sin eliminar la posibilidad de contactar a la PYME.
10. No agregues campos fuera del esquema. Mantén exactamente los nombres de campos solicitados.
```

El esquema JSON de salida debe reflejar `PreparationRoadmap` (sin `gapAnalysis` si el backend la adjunta después): `summary`, `encouragement`, `capacityNotice?`, `steps[]`, `estimatedTotalMinutes`. El backend debe validar la salida con `validateRoadmapPlan` antes de mostrarla.

---

## 11. Anexo B — Checklist resumido para la IA implementadora

Antes de dar por terminada la tarea, confirma:

- [ ] Existe una capa de diagnóstico de brechas separada del generador y de la UI.
- [ ] La ruta tiene 3–5 pasos personalizados, explicables, con acciones, entregable y tiempo.
- [ ] La IA local funciona sin internet, sin claves y sin costo; la remota es opcional y tiene fallback.
- [ ] SENCE y Chile Valora están integrados mediante conectores demo con ofertas marcadas como ficticias y enlaces oficiales.
- [ ] El registro de conectores permite agregar un nuevo programa estatal sin tocar la UI ni el generador.
- [ ] Los datos de ofertas están normalizados y validados; nunca se aceptan URLs inventadas por un modelo.
- [ ] El progreso se guarda en `AsyncStorage` y se limpia con «Borrar mis datos locales».
- [ ] La ruta detecta cambios en perfil u oportunidad y ofrece actualizarse.
- [ ] La interfaz es responsive (390 px y 1440 px), accesible y respeta el lenguaje de PrimerPega.
- [ ] No se rompieron los flujos existentes de matching, formularios, contacto directo ni datos sintéticos.
- [ ] `npm run typecheck` y `npm run build:web` pasan.
- [ ] `README.md`, `docs/DATOS_SINTETICOS.md` y `docs/CONECTORES_PROGRAMAS.md` están actualizados.
