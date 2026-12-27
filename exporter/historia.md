# Historia pública del clon — fuente única de la línea de tiempo

Este fichero es la ÚNICA fuente de los hitos que se ven en `/historia`. El
exportador lo lee en cada refresco (`make data`) y lo publica dentro de
`overview.json`; la web ya no lleva ningún hito escrito en el código.

**Para añadir un capítulo**: copia un bloque, cámbialo y ya está. Sale publicado
en el refresco nocturno siguiente, sin tocar React ni desplegar a mano.

**Capítulo semanal automático** (desde el 24/09/2026, orden de MAD): cada domingo,
al cerrar la bitácora semanal, `cc` lee el handoff de la semana y añade aquí 0-2
capítulos (`services/automejora/orchestrator/historia_capitulo_semanal.sh`, que
llama `bitacora_semanal.sh`). Antes de un capítulo a mano en domingo, mira si ya
hay uno de esa semana. MAD recibe un Telegram y lo veta con `git revert` antes del
refresco de las 03:43. Log: `scratch/bitacora/historia.log`.

Reglas del contenido (es una web PÚBLICA):

- Nada de personas identificables, clientes, importes, rutas ni nombres internos.
- Nada de cifras a mano: las cifras vivas las pone la web desde los JSON.
- Un hito cuenta lo que pasó ESE día; no se reescribe después.
- `fuente:` es trazabilidad interna y NO se publica: queda en este fichero.

Formato de un bloque (el orden de las claves da igual, `fuente` es opcional):

```
### AAAA-MM-DD
icono: ri-<nombre>          ← clase Remix Icon (el bundle trae el set entero)
color: primary|success|info|warning|error|secondary
es_titulo: …
es_texto: …
en_titulo: …
en_texto: …
fuente: <bitácora o commit que lo respalda>   ← interno, no se publica
```

---

### 2026-04-14
icono: ri-seedling-line
color: success
es_titulo: Nace el proyecto
es_texto: Primeras notas de lo que será el segundo cerebro de MAD. Todo empieza como un experimento de memoria.
en_titulo: The project is born
en_texto: The first notes of what will become MAD's second brain. It all starts as a memory experiment.
fuente: handoff-v1_0-doc-readme-20260414.md

### 2026-04-16
icono: ri-team-line
color: primary
es_titulo: De un agente a varios
es_texto: El clon da el salto a multi-agente con memoria propia: ya no es un chatbot, es un equipo.
en_titulo: From one agent to many
en_texto: The clone leaps to multi-agent with its own memory: no longer a chatbot, but a team.
fuente: handoff-v1-nacimiento-v2-multi-agente-20260416.md

### 2026-04-19
icono: ri-heart-pulse-line
color: info
es_titulo: El motor Hermes arranca
es_texto: El corazón del sistema queda operativo: rutinas automáticas que laten solas, de día y de noche.
en_titulo: The Hermes engine starts
en_texto: The system's heart becomes operational: automatic routines beating on their own, day and night.
fuente: handoff-v2-cierre-fase-1-hermes-20260419.md

### 2026-04-22
icono: ri-safe-2-line
color: warning
es_titulo: Nace el clon Patrimonio
es_texto: El primer especialista con oficio: vigilar el patrimonio de la familia. La flota empieza a crecer.
en_titulo: The Assets clone is born
en_texto: The first specialist with a craft: watching over the family's assets. The fleet begins to grow.
fuente: bitácora del 22/04 (nacimiento del primer subclón)

### 2026-05-12
icono: ri-robot-2-line
color: primary
es_titulo: Ecosistema completo
es_texto: Siete bots orquestados trabajando en equipo y WhatsApp conectado como puerta de entrada.
en_titulo: Full ecosystem
en_texto: Seven orchestrated bots working as a team, with WhatsApp connected as an entry door.
fuente: bitácora del 12/05

### 2026-05-15
icono: ri-refresh-line
color: info
es_titulo: Cambio de motor en marcha
es_texto: Toda la flota migra de OpenClaw a Hermes sin perder un solo día de servicio.
en_titulo: Engine swap in motion
en_texto: The whole fleet migrates from OpenClaw to Hermes without losing a single day of service.
fuente: bitácora del 15/05

### 2026-05-24
icono: ri-mail-line
color: success
es_titulo: El correo entra en escena
es_texto: El clon empieza a leer y clasificar el correo, con reglas de privacidad desde el primer día.
en_titulo: Mail enters the scene
en_texto: The clone starts reading and sorting mail, with privacy rules from day one.
fuente: bitácora del 24/05

### 2026-06-02
icono: ri-mind-map
color: primary
es_titulo: El cerebro se interconecta
es_texto: Las notas de la memoria privada (el «vault») dejan de ser islas: todo queda enlazado y localizable en segundos.
en_titulo: The brain interconnects
en_texto: The private memory («vault») notes stop being islands: everything gets linked and findable in seconds.
fuente: handoff-v0_0-indice-historia-completa-20260603.md

### 2026-06-20
icono: ri-arrow-up-double-line
color: warning
es_titulo: Nace la automejora
es_texto: El clon empieza a proponer y aplicar mejoras sobre sí mismo. Cada noche, un poco mejor.
en_titulo: Self-improvement is born
en_texto: The clone starts proposing and applying improvements on itself. Every night, a little better.
fuente: handoff-v6_33-loop-tareas-reales-dedup-indice-20260620.md

### 2026-07-07
icono: ri-dashboard-3-line
color: info
es_titulo: La flota se organiza
es_texto: Panel de dirección para los subclones: cada uno con oficio, canales y responsabilidades claras.
en_titulo: The fleet gets organized
en_texto: A management panel for the subclones: each with a craft, channels and clear responsibilities.
fuente: handoff-dashboard-coo-subclones-20260707.md

### 2026-07-26
icono: ri-ruler-line
color: success
es_titulo: El clon se mide a sí mismo
es_texto: Se congela la línea base de eficiencia y nace este Front Office: los números del clon, abiertos.
en_titulo: The clone measures itself
en_texto: The efficiency baseline is frozen and this Front Office is born: the clone's numbers, in the open.
fuente: handoff-v6_53-medida-de-mejora-del-clon-linea-base-20260726.md

### 2026-07-28
icono: ri-shape-line
color: primary
es_titulo: Marca propia
es_texto: El Front Office estrena logotipo MAD Clon: la M constelación, cinco nodos trabajando como uno.
en_titulo: A brand of its own
en_texto: The Front Office unveils the MAD Clon logo: the constellation M, five nodes working as one.
fuente: handoff-v6_56-frontmatter-yaml-del-vault-20260728.md

### 2026-07-31
icono: ri-phone-line
color: info
es_titulo: El teléfono también entra
es_texto: Las llamadas recibidas y las perdidas pasan a ser una entrada más: lo que suena y nadie coge deja de perderse.
en_titulo: The phone comes in too
en_texto: Received and missed calls become just another inbox: what rings and goes unanswered stops getting lost.
fuente: handoff-v6_62-canal-llamadas-entrantes-20260731.md

### 2026-08-01
icono: ri-window-2-line
color: secondary
es_titulo: Sala de máquinas propia
es_texto: El clon estrena su panel privado de dirección: el sitio donde MAD ve en un vistazo lo que su equipo de IA está haciendo.
en_titulo: An engine room of its own
en_texto: The clone gets its private control panel: the place where MAD sees at a glance what his AI team is up to.
fuente: handoff-v6_65-panel-mad-construido-f0-f6-20260801.md

### 2026-08-02
icono: ri-contacts-book-3-line
color: success
es_titulo: La memoria de personas, al día
es_texto: Las cuatro colas de fichas pendientes llegan a cero: el clon recuerda a quién conoce sin acumular atrasos.
en_titulo: People memory, caught up
en_texto: The four queues of pending records reach zero: the clone remembers who it knows without piling up a backlog.
fuente: handoff-v6_66-memoria-de-personas-cuatro-colas-a-cero-y-capacidad-clonable-20260802.md

### 2026-08-03
icono: ri-global-line
color: primary
es_titulo: El clon sale a la calle
es_texto: Se publica una web abierta que se refresca sola varias veces al día, en veintiún idiomas. Lo que era un experimento privado ya tiene escaparate.
en_titulo: The clone goes public
en_texto: An open website goes live, refreshing itself several times a day, in twenty-one languages. What was a private experiment now has a shop window.
fuente: handoff-v6_68/69/70-loquedigalaia-*-20260803.md

### 2026-08-05
icono: ri-auction-line
color: warning
es_titulo: Nace el clon licitador
es_texto: Un especialista nuevo se pone a vigilar los concursos públicos y a puntuarlos cada mañana antes del desayuno.
en_titulo: The bidding clone is born
en_texto: A new specialist starts watching public tenders and scoring them every morning before breakfast.
fuente: handoff-v6_71-clon-licitador-nace-el-radar-de-licitaciones-20260805.md

### 2026-08-10
icono: ri-alarm-warning-line
color: error
es_titulo: El día que la web se quedó quieta
es_texto: El refresco nocturno dejó de llegar y esta web estuvo un día entera enseñando cifras viejas sin avisar. Se reparó el mismo día, y la lección quedó escrita: nada puede morir en silencio.
en_titulo: The day the site stood still
en_texto: The nightly refresh stopped arriving and this site spent a full day showing old figures without saying so. It was fixed the same day, and the lesson was written down: nothing may die in silence.
fuente: .gauntlet/BITACORA.md (ronda frescura) + commit 1d8d589

### 2026-08-12
icono: ri-book-open-line
color: success
es_titulo: La historia se cuenta sola
es_texto: Esta línea de tiempo deja de estar escrita a mano dentro de la web: los capítulos y las cifras salen del refresco nocturno, y si un capítulo se retrasa la propia página lo dice.
en_titulo: The story tells itself
en_texto: This timeline stops being hand-written inside the site: chapters and figures now come from the nightly refresh, and if a chapter runs late the page says so itself.
fuente: .gauntlet/BITACORA.md (ronda R7 — la historia se cuenta sola)

### 2026-09-05
icono: ri-focus-3-line
color: primary
es_titulo: Nace el reto
es_texto: El clon deja de ordenar la vida en listas y empieza a ordenarla en retos: cosas que se empiezan para terminarlas, con su plan, sus pasos y un avance que se ve. Cuando le llega su momento, el panel privado enseña uno solo y aparta todo lo demás.
en_titulo: The challenge is born
en_texto: The clone stops arranging life as lists and starts arranging it as challenges: things you begin in order to finish them, with a plan, steps and progress you can see. When its moment comes, the private panel shows one and sets everything else aside.
fuente: panel-mad/sdd/retos-v0.01 (SDD del arco «EL RETO» v0.01) + commits c761526 y 2754f94

### 2026-09-03
icono: ri-parent-line
color: success
es_titulo: El clon tiene un hijo
es_texto: Nace el primer clon derivado: otra persona de la familia estrena el suyo, con su propia casa, su propia memoria y su propio canal. Sale del mismo molde que el Clon de MAD, pero no hereda ni una sola llave.
en_titulo: The clone has a child
en_texto: The first derived clone is born: another family member gets their own, with its own home, its own memory and its own channel. It comes from the same mould as MAD's clone, but does not inherit a single key.
fuente: 2026-09-13_handoff_v6-87-bitacora-2026-08-24-a-2026-09-13.md (BLUF punto 1, ClonMiguel contesta el 03/09 ~21:40)

### 2026-09-06
icono: ri-flashlight-line
color: warning
es_titulo: Se va la luz, y el clon sigue
es_texto: No fue un simulacro: hubo un corte de luz de verdad y el clon lo aguantó. El apagón real enseñó lo que la prueba en seco no ve: un vigilante que no se enteraba del corte y un apagado ordenado que se atascaba esperando permiso. Las dos cosas quedaron arregladas ese mismo día.
en_titulo: The power goes out, and the clone carries on
en_texto: It was not a drill: there was a real power cut and the clone rode it out. The real outage taught what a dry run cannot: a watchdog that did not notice the cut and an orderly shutdown that got stuck waiting for permission. Both were fixed that same day.
fuente: 2026-09-13_handoff_v6-87-bitacora-2026-08-24-a-2026-09-13.md §4.6 (commits 5954ef53, cbbe5fc4, 0ff51f51, 38af8378)

### 2026-09-13
icono: ri-search-eye-line
color: error
es_titulo: El clon se pilla en una mentira
es_texto: El clon descubre que su propia memoria daba por hecho algo que nunca había pasado, y que llevaba tiempo repitiéndolo. Se corrige en la fuente y la lección queda escrita: lo que el clon recuerda también hay que comprobarlo.
en_titulo: The clone catches itself in a lie
en_texto: The clone discovers that its own memory took for granted something that never happened, and had been repeating it for a while. It is corrected at the source and the lesson is written down: what the clone remembers must be checked too.
fuente: 2026-09-13_handoff_v6-87-bitacora-2026-08-24-a-2026-09-13.md (BLUF punto 2, commits a43044c3 y 59ffcf20)

### 2026-09-20
icono: ri-ruler-line
color: info
es_titulo: Medir al que mide
es_texto: Tres agentes trabajan a la vez y cada uno revisa el trabajo del otro. Salen a la luz comprobaciones que daban verde midiendo algo distinto de lo que decían medir, y ninguna la cazó quien la había escrito: las cazó el vecino. Lo que funcionó no fue coordinarse, fue medirse entre ellos.
en_titulo: Measuring the measurer
en_texto: Three agents work at once and each one reviews the others' work. Checks come to light that came back green while measuring something other than what they claimed to measure, and none was caught by whoever wrote it: the neighbour caught them. What worked was not coordinating, it was measuring each other.
fuente: 2026-09-20_handoff_v6-88-bitacora-2026-09-14-a-2026-09-20.md (BLUF punto 1) + 2026-09-20_handoff_verificacion-cruzada-tres-agentes-y-el-contrato-que-falta.md

### 2026-09-27
icono: ri-git-merge-line
color: warning
es_titulo: La memoria se parte, y se vuelve a unir
es_texto: El robot que sincroniza la memoria privada del clon se paraba sin avisar en cuanto un agente reservaba un fichero, fuera cual fuera. Durante días, la copia de casa y la de fuera siguieron caminos distintos, y cada una creía ser la memoria entera. No lo vio el robot: lo cazó otro agente. Se unieron sin perder nada, y el robot aprendió a apartar solo lo reservado y seguir. La lección: la sincronización se vigila comparando las copias, no mirando si el robot corrió.
en_titulo: The memory splits, and comes back together
en_texto: The robot that syncs the clone's private memory would stop without a word whenever an agent reserved any file at all. For days, the home copy and the outside copy went separate ways, and each believed it was the whole memory. The robot did not notice: another agent caught it. They were joined back without losing anything, and the robot learned to set aside only what is reserved and carry on. The lesson: syncing is watched by comparing the copies, not by checking whether the robot ran.
fuente: 2026-09-27_handoff_v6-89-bitacora-2026-09-21-a-2026-09-27.md §4.2 (commits c225bc6e y 99313f47)

### 2026-09-27
icono: ri-user-unfollow-line
color: error
es_titulo: El clon confunde a su dueño con otro
es_texto: Al poner nombre a contactos de los que solo sabía el teléfono y una conversación, el clon propuso a MAD como la otra persona: en cada chat, el nombre que más se repite es el del dueño. Se deshizo y quedó una guardia. La regla vale para cualquier clon: el dueño nunca es candidato a ser un tercero.
en_titulo: The clone mistakes its owner for someone else
en_texto: While naming contacts it only knew by phone number and a conversation, the clone proposed MAD as the other person: in every chat, the name that appears most is the owner's. It was undone and a guard was put in place. The rule holds for any clone: the owner is never a candidate to be someone else.
fuente: 2026-09-27_handoff_v6-89-bitacora-2026-09-21-a-2026-09-27.md §4.5 (commit 33a8b07f)

### 2026-10-01
icono: ri-file-damage-line
color: error
es_titulo: Un carácter de más deja ciega una pantalla
es_texto: Algunos ficheros de la memoria privada los lee una máquina estricta: ante cualquier cosa fuera de formato, rechaza el fichero entero y no avisa. Esta semana pasó varias veces. Un salto de línea que faltaba al final dejó el resumen nocturno de los mensajes sin generarse noches seguidas. Una cabecera incompleta y una nota pegada donde no tocaba vaciaron secciones del panel privado. Ninguna la vio quien escribió: las cazaron las comprobaciones de otro agente. La lección quedó en regla: si el lector rechaza en silencio, la comprobación va en la mano del que escribe, antes de guardar.
en_titulo: One stray character blinds a screen
en_texto: Some files in the private memory are read by a strict machine: anything out of format and it rejects the whole file without a word. This week it happened several times. A missing line break at the end left the nightly summary of messages ungenerated for nights in a row. An incomplete heading and a note pasted where it did not belong emptied sections of the private panel. None was spotted by whoever wrote it: another agent's checks caught them. The lesson became a rule: if the reader rejects in silence, the check belongs in the writer's hand, before saving.
fuente: 2026-10-04_handoff_v6-90-bitacora-2026-09-28-a-2026-10-04.md §4.2 (commits 4f4d517d, ddf5ef80, 29015bb3, 7bbc0174, cce21ae5)

### 2026-10-01
icono: ri-door-lock-line
color: primary
es_titulo: Nace la puerta de producción, y lo primero que suspende es lo propio
es_texto: Desde hoy nada sale del clon hacia fuera sin pasar ante un tribunal de jueces adversariales. No puntúan gusto ni limpieza: puntúan si el resultado sirve a quien lo recibe. La nota que cuenta es la más baja, no la media. Lo primero que examinó fue su propia instalación, y la suspendió. Lo segundo, un documento que estaba a punto de firmarse: tampoco pasó, y el fallo no estaba en el código, sino en lo que el texto no decía. Cada suspenso deja escrita una guardia para que no se repita.
en_titulo: The production gate is born, and the first thing it fails is its own
en_texto: From today nothing leaves the clone for the outside without facing a panel of adversarial judges. They do not score taste or tidiness: they score whether the result serves the person receiving it. The grade that counts is the lowest, not the average. The first thing it examined was its own installation, and it failed it. The second, a document about to be signed: it did not pass either, and the flaw was not in the code but in what the text left unsaid. Every fail leaves a written guard so it does not happen again.
fuente: 2026-10-04_handoff_v6-90-bitacora-2026-09-28-a-2026-10-04.md §4.1 (commits 57b7bc5e, fdba939c, 7d7d28f2)

### 2026-10-09
icono: ri-calendar-close-line
color: warning
es_titulo: La noche que la máquina se paró, y el recuento dijo que no faltaba nada
es_texto: Una noche, el ordenador donde vive el clon dejó de trabajar hasta media mañana del día siguiente. No corrió ninguna de las tareas de madrugada, y ese día se quedó sin su apunte en el diario. Al cerrar la semana, el recuento la dio por completa: contaba los apuntes que había, no los días que debía haber. Lo cazó quien escribía el resumen, no el recuento. Por qué se paró aún no se sabe. La lección sí quedó escrita: lo completo se mide contra el calendario, no contra lo que llegó.
en_titulo: The night the machine stopped, and the tally said nothing was missing
en_texto: One night, the computer the clone lives on stopped working until mid-morning the next day. None of the overnight tasks ran, and that day was left without its entry in the logbook. When the week was closed, the tally called it complete: it counted the entries that were there, not the days that should have been. It was caught by whoever was writing the summary, not by the tally. Why it stopped is still unknown. The lesson was written down all the same: completeness is measured against the calendar, not against what arrived.
fuente: 2026-10-11_handoff_v6-91-bitacora-2026-10-05-a-2026-10-11.md §3 (sin commits entre bd6d3448 09/10 22:30 y d73c2f2f 10/10 10:22) + commit 60fe169b

### 2026-10-15
icono: ri-checkbox-circle-line
color: info
es_titulo: Las comprobaciones que nunca podían dar rojo
es_texto: Al añadir una comprobación nueva a las que el clon pasa al empezar cada sesión, se probó con un fallo a propósito, y salió verde. No era la nueva: ninguna de las de antes podía fallar nunca, por un error en cómo se leía su resultado. Ese mismo día, la voz del clon dejó de cambiar en silencio a una voz de reserva cuando la suya fallaba: ahora lo apunta y, si se le exige su voz, falla en vez de fingir. La lección: un comprobador que nunca ha dado rojo no está comprobado.
en_titulo: The checks that could never turn red
en_texto: While adding a new check to the ones the clone runs at the start of every session, it was tested with a deliberate failure, and it came back green. It was not the new one: none of the earlier checks could ever fail, because of a mistake in how their result was read. That same day, the clone's voice stopped silently switching to a backup voice when its own failed: now it writes it down and, if its own voice is required, it fails instead of pretending. The lesson: a checker that has never turned red has not been checked.
fuente: 2026-10-25_handoff_v6-92-bitacora-2026-10-12-a-2026-10-25.md §4.6 (commits 7b4287833, bae92cef7, 5f01bc6c0)

### 2026-10-15
icono: ri-alarm-warning-line
color: error
es_titulo: El vigilante que gritaba sin motivo
es_texto: Esa tarde, el vigilante del clon empezó a avisar de que unas piezas lanzaban programas que ya no existían. Existían todos. El aviso falso se repitió cada pocos minutos, día y noche, durante el resto de la quincena, y acabó llenando casi toda la lista de avisos. Debajo quedaron enterrados avisos de verdad: la mensajería del clon desconectada y el correo del trabajo caído. Se comprobó que era falso al cerrar la quincena, mirando lo que el aviso decía que faltaba. Por qué se equivoca aún no está comprobado. La lección quedó escrita: un aviso nuevo se prueba contra una instalación sana antes de encenderlo, y un aviso que se repite idéntico sin parar es un fallo del propio vigilante.
en_titulo: The watchdog that cried wolf
en_texto: That afternoon, the clone's watchdog started warning that some parts were launching programs that no longer existed. They all existed. The false warning repeated every few minutes, day and night, for the rest of the fortnight, and ended up filling almost the whole list of alerts. Real alerts were buried underneath: the clone's messaging disconnected and the work mail down. It was found to be false when the fortnight was closed, by looking at what the warning said was missing. Why it gets it wrong is not yet confirmed. The lesson was written down: a new alert is tested against a healthy setup before it is switched on, and an alert that repeats identically without end is a failure of the watchdog itself.
fuente: 2026-10-25_handoff_v6-92-bitacora-2026-10-12-a-2026-10-25.md §4.3 (ALERTS.md:1132, primer aviso 2026-10-15 18:40:26; hooks en 265e348ea y 516ee95d0)

### 2026-10-31
icono: ri-hard-drive-2-line
color: success
es_titulo: Una copia que nadie ha restaurado no es una copia
es_texto: El clon estrena un respaldo diario de lo que necesita para volver a arrancar: su motor, su código y sus bases de datos, copiadas aunque estén en uso. Con él queda escrita la receta para reconstruirlo desde cero en un ordenador nuevo. Esa misma tarde se hizo la prueba que casi nunca se hace: se restauró la copia entera en un disco aparte, y salió completa. La lección: un respaldo vale cuando se ha devuelto a la vida, no cuando se ha guardado.
en_titulo: A backup nobody has restored is not a backup
en_texto: The clone gets a daily backup of everything it needs to start up again: its engine, its code and its databases, copied even while in use. Alongside it, the recipe for rebuilding it from scratch on a new computer is written down. That same afternoon came the test that almost never gets done: the whole backup was restored onto a separate disk, and it came back complete. The lesson: a backup counts once it has been brought back to life, not once it has been stored.
fuente: 2026-11-01_handoff_v6-93-bitacora-2026-10-26-a-2026-11-01.md §4.2 (commits 545f3a6b9 31/10 16:33 y 1458c7d53 31/10 19:16)

### 2026-11-01
icono: ri-user-search-line
color: warning
es_titulo: Una cuenta compartida no dice quién escribió
es_texto: El clon rescata conversaciones antiguas que solo vivían en la cuenta de otro asistente de IA y las ordena en su memoria privada. Daba por hecho que todo lo de esa cuenta era de MAD. No lo era. Un proyecto que se le había atribuido por el tema apareció junto al trabajo de otra persona de las mismas fechas, y salió de la memoria. Unas expresiones que MAD supuestamente tenía vetadas entraron en las normas de escritura del clon y salieron poco después: la cuenta la usaba más gente, y las frases venían de conversaciones que no eran suyas. La lección: lo que sale de una cuenta compartida entra con la autoría en duda, y nunca habla en nombre del dueño.
en_titulo: A shared account does not say who wrote it
en_texto: The clone rescues old conversations that only lived in the account of another AI assistant and files them into its private memory. It took for granted that everything in that account was MAD's. It was not. A project credited to MAD because of its topic turned up next to someone else's work from the same dates, and it left the memory. Some expressions MAD had supposedly banned went into the clone's writing rules and came out shortly after: more people used the account, and the phrases came from other people's conversations. The lesson: whatever comes out of a shared account goes in with its authorship in doubt, and never speaks for the owner.
fuente: 2026-11-01_handoff_v6-93-bitacora-2026-10-26-a-2026-11-01.md §4.5 (commits 8971e2b39 19:41, revertido por 249220f4e 20:08, y bbc1cb82d 22:44)

### 2026-11-12
icono: ri-alarm-warning-line
color: error
es_titulo: La avería que se pagaba en silencio
es_texto: El clon tiene sondas que miran cada poco si ha llegado algo nuevo. A finales de octubre, la fuente de una de ellas estuvo averiada varios días. Cada intento fallido despertaba al modelo de IA, y cada despertar era una sesión de trabajo gastada en una avería. No se pagó en avisos: se pagó en trabajo del modelo. Hoy la sonda aprende a fallar callada: sale con «nada que hacer» y solo avisa cuando lleva varios fallos seguidos. Se probó con una racha larga de fallos seguidos. La lección: despertar al modelo es para cuando hay trabajo, no para cuando algo falla.
en_titulo: The fault that was paid for in silence
en_texto: The clone has probes that check every so often whether something new has arrived. In late October, the source behind one of them was down for several days. Every failed attempt woke the AI model up, and every wake-up was a work session spent on a fault. It was not paid for in alerts: it was paid for in the model's work. Today the probe learns to fail quietly: it exits with «nothing to do» and only raises an alert after several failures in a row. It was tested with a long run of failures in a row. The lesson: waking the model is for when there is work, not for when something fails.
fuente: 2026-11-22_handoff_v6-94-bitacora-2026-11-02-a-2026-11-22.md §4.5 (commit 28bbf813d, 12/11 08:24)

### 2026-11-15
icono: ri-draft-line
color: success
es_titulo: El molde queda escrito
es_texto: Levantar un clon nuevo queda hoy escrito como un proceso repetible, destilado del clon que se acababa de levantar. Es lo que el proyecto buscaba desde julio: que lo aprendido con un clon sirva de receta para el siguiente.
en_titulo: The mould is written down
en_texto: Bringing up a new clone is written down today as a repeatable process, distilled from the clone that had just been brought up. It is what the project had been after since July: that what is learned with one clone serves as the recipe for the next.
fuente: 2026-11-22_handoff_v6-94-bitacora-2026-11-02-a-2026-11-22.md §4.3 (commit 1447fb63c, 15/11 13:23)

### 2026-11-30
icono: ri-hard-drive-2-line
color: warning
es_titulo: La copia que no salía de casa
es_texto: El robot que sube la memoria privada del clon a su copia de fuera llevaba días sin subir nada. Lo paraba la guardia que vigila que no se escape ningún dato sensible: apartaba los ficheros dudosos, y con ellos a medio apartar la subida se negaba entera. Mientras tanto, la memoria vivía solo en el ordenador de casa, y los apuntes diarios de esos días no lo vieron. Se arregló hoy. La lección: una copia que no sube no es una copia, y quien protege también puede ser quien bloquea.
en_titulo: The copy that never left home
en_texto: The robot that uploads the clone's private memory to its outside copy had gone days without uploading anything. It was being stopped by the guard that makes sure nothing sensitive slips out: it set the doubtful files aside, and with them half set aside the whole upload refused to go. Meanwhile, the memory lived only on the computer at home, and the daily notes from those days did not see it. It was fixed today. The lesson: a copy that does not upload is not a copy, and the one who protects can also be the one who blocks.
fuente: 2026-12-13_handoff_v6-95-bitacora-2026-11-23-a-2026-12-13.md §4.5 (commit 7d8916a3e, 30/11 18:26; c0a99995a, 30/11 19:25)

### 2026-12-05
icono: ri-checkbox-circle-line
color: success
es_titulo: Lo prometido, venga por donde venga
es_texto: El clon ya recogía lo que MAD prometía en una llamada grabada. Hoy entran también el correo y la mensajería. Todo va al mismo registro, con su origen y su hora, y sale en el mismo resumen al final del día. Lo que solo puede hacer MAD va a su lista; lo que el clon puede hacer sin él, lo hace. Y queda escrita una norma: lo que el clon no sepa de una conversación, lo pregunta en vez de dejarlo sin nombre. La lección: cada canal con su propia lista es otro sitio donde se pierde algo.
en_titulo: What was promised, wherever it came from
en_texto: The clone already picked up what MAD promised on a recorded call. Today mail and messaging come in too. Everything goes into the same register, with its origin and its time, and comes out in the same summary at the end of the day. What only MAD can do goes to his list; what the clone can do without him, it does. And a rule is written down: whatever the clone does not know about a conversation, it asks instead of leaving it unnamed. The lesson: every channel with its own list is another place where something gets lost.
fuente: 2026-12-13_handoff_v6-95-bitacora-2026-11-23-a-2026-12-13.md §4.1 (commits 11915b11e 05/12 00:23, d31fc3602 05/12 00:38, caeca6cc8 05/12 00:41)

### 2026-12-15
icono: ri-truck-line
color: warning
es_titulo: La mudanza que el diario no vio
es_texto: El motor del clon vivía dentro de su memoria privada, mezclado con las notas. Hoy se muda a una casa propia: las notas se quedan en la memoria, y el motor y su estado, aparte. Las guardias que lo vigilaban se reapuntan a la casa nueva ese mismo día, y en la casa vieja queda una nota que dice dónde vive ahora cada cosa. El apunte diario no contó la mudanza. Tenía un tope, y lo llenó por orden de llegada con una ristra de cambios casi iguales: lo importante no cupo. Lo cazó el resumen de la semana. La lección: un resumen con tope agrupa lo repetido antes de cortar, o corta por orden y no por importancia.
en_titulo: The move the logbook missed
en_texto: The clone's engine lived inside its private memory, mixed in with the notes. Today it moves to a home of its own: the notes stay in the memory, and the engine and its state, apart. The guards that watched over it are pointed at the new home that same day, and the old home keeps a note saying where everything lives now. The daily entry did not mention the move. It had a cap, and it filled it in order of arrival with a string of nearly identical changes: the important thing did not fit. The weekly summary caught it. The lesson: a capped summary groups what repeats before cutting, or it cuts by order and not by importance.
fuente: 2026-12-20_handoff_v6-96-bitacora-2026-12-14-a-2026-12-20.md §3 y §4.1 (commits 385a572c7 15/12 10:59, fe790e303 15/12 11:16, 22b6b4c9d 15/12 11:16)

### 2026-12-24
icono: ri-checkbox-circle-line
color: info
es_titulo: Ordenar por la mañana, desordenar por la tarde
es_texto: Cada nota de la memoria privada lleva una etiqueta que dice en qué estado está. Había etiquetas que eran una frase entera, o que mezclaban cosas distintas. Hoy la etiqueta se queda en una lista corta y cerrada. Las notas se pasan por tandas, cada tanda con su camino de vuelta. Lo dudoso no se adivina: va a un cajón aparte, con su texto de origen guardado, y se decide nota a nota. Esa misma tarde, otro agente escribió notas con una etiqueta de fuera de la lista. Se recogieron antes de acabar el día. La lección: un vocabulario se cierra cambiando a la vez las notas, a quien las escribe y a quien las vigila; si falta algo de eso, el desorden vuelve en horas.
en_titulo: Tidy in the morning, untidy by the afternoon
en_texto: Every note in the private memory carries a label saying what state it is in. Some labels were a whole sentence, or mixed different things together. Today the label is cut down to a short, closed list. The notes are moved over in batches, each batch with its way back. What is doubtful is not guessed: it goes to a separate drawer, with its original text kept, and is decided note by note. That same afternoon, another agent wrote notes with a label from outside the list. They were picked up before the day was over. The lesson: a vocabulary is closed by changing the notes, whoever writes them and whoever watches them all at once; if any of that is missing, the mess is back within hours.
fuente: 2026-12-27_handoff_v6-97-bitacora-2026-12-21-a-2026-12-27.md §4.2 (commits cb269e8cf 24/12 11:16, c7eda0e63 24/12 11:12, 2f1bb29fe 24/12 11:10, 4f5b1e84d 24/12 11:56, ac0d65233 24/12 20:43)

### 2026-12-25
icono: ri-government-line
color: primary
es_titulo: Nace el Clon del Ayuntamiento
es_texto: Hoy nace un clon pensado para un ayuntamiento, levantado con el método escrito para los clones nuevos. En el día pasa de ficha a versión inicial, ensayada solo con datos públicos, y su cuenta de partida lleva el papel de la alcaldía. Esa misma tarde estrena una página pública, enlazada desde esta web; al día siguiente se abre a internet. Lo que falta también queda apuntado: el ensayo con reloj no se hizo, y todavía no vive en una cuenta propia.
en_titulo: The Town Hall clone is born
en_texto: Today a clone designed for a town hall is born, brought up with the method written down for new clones. Within the day it goes from a record card to an initial version, rehearsed only with public data, and its starting account carries the role of the mayor's office. That same afternoon it gets a public page, linked from this site; the next day it is opened to the internet. What is missing is written down too: the timed rehearsal was not done, and it does not yet live in an account of its own.
fuente: 2026-12-27_handoff_v6-97-bitacora-2026-12-21-a-2026-12-27.md §4.4 (commits 6fb4f7d53 25/12 14:05, 8e92b243b 25/12 14:36, 00ada7bbe 25/12 15:02, ede9f6517 25/12 16:26, 15d4b2bde 26/12 22:36, 89e056f7c 26/12 19:57)
