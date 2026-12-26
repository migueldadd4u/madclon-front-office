# Los clones que nacen del proyecto — fuente única del copy público de /clones

Este fichero es la ÚNICA fuente de las palabras de la página `/clones` del escaparate: qué
clones han nacido del proyecto además del de MAD, para quién es cada uno, qué lleva y en qué
punto está. Se hornea en el build (`web/scripts/build-copia-familia.mjs` →
`web/src/lib/copia-familia.ts`), igual que `historia.md`, `misiones.md`, `retos.md` y
`casos.md`: **el contenido que no cambia viaja con el build.**

Reglas del contenido (es una web PÚBLICA):

- **Ni personas ni instituciones.** Un clon se nombra por el cargo al que sirve («la alcaldía»,
  «la secretaría»), nunca por su titular, su municipio ni su organismo.
- **Solo lo que el clon ya tiene en pantalla.** Los puntos de cada ficha salen de su menú real,
  no de lo que está previsto.
- **El estado dice la verdad de hoy** y sale de una lista cerrada: `naciendo` (se está
  especificando), `ensayo` (funciona con datos públicos o de prueba) y `en-uso` (lo usa su
  titular con sus datos). Subir un clon de estado es cambiar esa línea.
- **Ninguna promesa de resultado y ninguna cifra.**
- **La puerta no va aquí.** La dirección de entrada está escrita en la página y declarada en
  `web/scripts/public-safety.mjs`; este fichero no lleva direcciones.

Formato: bloques `### <clave>` con campos `campo: valor`, una línea por campo.

**Añadir un clon = copiar un bloque `clon-…`, cambiarle la clave y añadirla a `orden` en el
bloque `familia`.** Después, `node scripts/build-copia-familia.mjs` (o cualquier build). Para
que además se pueda entrar en él, se da de alta en el selector privado; eso no pasa por aquí.

---

## La página

### familia
orden: alcaldia, secretaria, ayuntamiento

### intro
es_titulo: Los clones que nacen del proyecto
es_texto: El Clon de MAD fue el primero. Con lo aprendido están naciendo otros, cada uno hecho para un cargo: con su propia memoria, sus propias pantallas y su propia puerta. Aquí están los que ya existen, y aquí aparecerán los siguientes.
en_titulo: The clones born from the project
en_texto: The MAD Clone came first. What we learned is now giving birth to others, each one built for a role: with its own memory, its own screens and its own door. Here are the ones that already exist, and the next ones will show up here.

### puerta
es_titulo: Entrar en los clones
es_texto: La puerta común enseña todos los clones y si están en marcha; cada ficha lleva además el salto directo a sus frontales. El frontal público del Clon del Ayuntamiento se abre desde cualquier sitio. Lo demás abre solo desde la red privada del proyecto y para quien está invitado: cada clon decide quién entra y qué ve. Si no estás en esa red, la dirección no responde.
en_titulo: Enter the clones
en_texto: The shared door shows every clone and whether it is running; each card also carries a direct jump to its front ends. The public front end of the Town Council Clone opens from anywhere. Everything else opens only from the project's private network and for those who are invited: each clone decides who gets in and what they see. If you are not on that network, the address will not respond.

### puerta-boton
es_titulo: Abrir la puerta de los clones
es_texto: Se abre en la red privada del proyecto
en_titulo: Open the door to the clones
en_texto: Opens on the project's private network

### salto-privado
es_titulo: Frontal privado
es_texto: El trabajo del día a día. Pide identificarse.
en_titulo: Private front end
en_texto: The day-to-day work. Asks you to sign in.

### salto-publico
es_titulo: Frontal público
es_texto: Lo que el clon contesta a cualquiera, con su fuente.
en_titulo: Public front end
en_texto: What the clone answers to anyone, with its source.

### salto-demo
es_titulo: Demo guiada
es_texto: El recorrido del clon paso a paso. Pide identificarse.
en_titulo: Guided demo
en_texto: The clone walkthrough, step by step. Asks you to sign in.

### salto-sin-publico
es_titulo: Frontal público
es_texto: Todavía no tiene frontal público.
en_titulo: Public front end
en_texto: It has no public front end yet.

### separados
es_titulo: Cada clon, en su sitio
es_texto: Los clones no comparten memoria. Lo que guarda uno no lo lee otro, y la puerta común solo enseña cuáles hay y si están en marcha: nunca su contenido.
en_titulo: Each clone in its own place
en_texto: The clones do not share memory. What one keeps, another cannot read, and the shared door only shows which ones exist and whether they are running: never their content.

### siguientes
es_titulo: Los siguientes
es_texto: Cada clon nuevo empieza por lo mismo: escribir con quien ocupa el cargo qué necesita, ensayarlo con datos públicos y abrirlo solo cuando esa persona lo da por bueno. Cuando nazca otro, tendrá aquí su ficha.
en_titulo: The next ones
en_texto: Every new clone starts the same way: writing down, with whoever holds the role, what they need, rehearsing it with public data and opening it only when that person signs it off. When another one is born, it will get its card here.

## Los estados

### estado-naciendo
es_titulo: Naciendo
es_texto: Se está escribiendo con quien ocupa el cargo qué tiene que hacer.
en_titulo: Being born
en_texto: What it must do is being written down with whoever holds the role.

### estado-ensayo
es_titulo: En ensayo
es_texto: Funciona con datos públicos o de prueba, todavía sin los de su titular.
en_titulo: In rehearsal
en_texto: It works with public or test data, not yet with its holder's own.

### estado-en-uso
es_titulo: En uso
es_texto: Lo usa su titular, con sus datos.
en_titulo: In use
en_texto: Its holder uses it, with their own data.

## Los clones

### clon-alcaldia
icono: ri-government-line
color: primary
estado: ensayo
es_nombre: Clon de la Alcaldía
es_para: Para quien gobierna un ayuntamiento
es_texto: Pone en una sola mesa lo que una alcaldía tiene repartido: los compromisos de gobierno, las concejalías, el dinero y los plazos. Prepara y ordena; decide quien gobierna.
es_punto_1: Compromisos de gobierno y concejalías
es_punto_2: Presupuesto, contratación y convocatorias de financiación
es_punto_3: Indicadores del municipio y normas que le aplican
es_punto_4: Vencimientos y empleo público
en_nombre: The Mayor's Office Clone
en_para: For whoever governs a town council
en_texto: It puts on a single desk what a mayor's office has scattered around: government commitments, departments, money and deadlines. It prepares and sorts; whoever governs decides.
en_punto_1: Government commitments and council departments
en_punto_2: Budget, procurement and funding calls
en_punto_3: Municipal indicators and the rules that apply
en_punto_4: Deadlines and public employment

### clon-secretaria
icono: ri-quill-pen-line
color: info
estado: ensayo
es_nombre: Clon de la Secretaría
es_para: Para quien da fe y asesora en un ayuntamiento
es_texto: Acompaña el trabajo de la secretaría municipal: prepara las sesiones, ayuda con las actas y los informes y lleva la cuenta de los plazos. La fe pública y la firma siguen siendo de la persona.
es_punto_1: Órganos colegiados: sesiones, mayorías y actas
es_punto_2: Fe pública e informes
es_punto_3: Seguimiento y cálculo de plazos en días hábiles
es_punto_4: Legislación, transparencia y empleo público
en_nombre: The Town Clerk's Clone
en_para: For whoever attests and advises in a town council
en_texto: It supports the work of the town clerk's office: it prepares sessions, helps with minutes and reports and keeps track of deadlines. Attestation and the signature remain the person's.
en_punto_1: Collegiate bodies: sessions, majorities and minutes
en_punto_2: Public attestation and reports
en_punto_3: Tracking and working-day deadline calculation
en_punto_4: Legislation, transparency and public employment

### clon-ayuntamiento
icono: ri-building-4-line
color: success
estado: ensayo
es_nombre: Clon del Ayuntamiento
es_para: Para la institución entera: gobierno, servicios, personal y vecinos
es_texto: Los otros clones sirven a una persona; este sirve a la casa. Une en una sola memoria lo que entra por registro, los expedientes, los acuerdos y los datos públicos del municipio, y deja preparado lo que hay que hacer, cada cosa con su fuente. Actúa con los permisos de cada persona y deja rastro de todo.
es_punto_1: El parte de la mañana para la alcaldía: lo que entró, lo que vence y lo acordado sin ejecutar
es_punto_2: Avisos de plazos y resúmenes para cada servicio, con el expediente delante
es_punto_3: Respuestas al personal y a los vecinos con la información pública del ayuntamiento
es_punto_4: Sobre el gestor de expedientes que el ayuntamiento ya usa, sin aplicaciones nuevas
en_nombre: The Town Council Clone
en_para: For the whole institution: government, services, staff and residents
en_texto: The other clones serve one person; this one serves the house. It joins in a single memory what comes in through the registry, the case files, the resolutions and the town's public data, and leaves ready what needs doing, each item with its source. It acts with each person's permissions and leaves a trace of everything.
en_punto_1: The morning briefing for the mayor's office: what came in, what is due and what was agreed but not yet carried out
en_punto_2: Deadline alerts and summaries for each service, with the case file at hand
en_punto_3: Answers for staff and residents from the council's public information
en_punto_4: On top of the case management system the council already uses, with no new applications
