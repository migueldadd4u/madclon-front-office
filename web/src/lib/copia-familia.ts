// GENERADO por scripts/build-copia-familia.mjs en cada build. NO EDITAR A MANO.
// Fuente única: exporter/familia.md (el copy público de /clones, en ES y EN).
//
// Viaja con el build a propósito: un texto colgado de un JSON se queda guardado
// hasta 24 h en el navegador de quien ya nos había visitado.
export const FAMILIA_ORDEN: string[] = [
  "alcaldia",
  "secretaria",
  "ayuntamiento"
]

export type FichaFamilia = {
  icono: string
  color: 'primary' | 'info' | 'success' | 'warning'
  estado: 'naciendo' | 'ensayo' | 'en-uso'
  es_nombre: string
  es_para: string
  es_texto: string
  es_puntos: string[]
  en_nombre: string
  en_para: string
  en_texto: string
  en_puntos: string[]
}

export const FAMILIA_FICHAS = {
  "alcaldia": {
    "icono": "ri-government-line",
    "color": "primary",
    "estado": "ensayo",
    "es_nombre": "Clon de la Alcaldía",
    "es_para": "Para quien gobierna un ayuntamiento",
    "es_texto": "Pone en una sola mesa lo que una alcaldía tiene repartido: los compromisos de gobierno, las concejalías, el dinero y los plazos. Prepara y ordena; decide quien gobierna.",
    "en_nombre": "The Mayor's Office Clone",
    "en_para": "For whoever governs a town council",
    "en_texto": "It puts on a single desk what a mayor's office has scattered around: government commitments, departments, money and deadlines. It prepares and sorts; whoever governs decides.",
    "es_puntos": [
      "Compromisos de gobierno y concejalías",
      "Presupuesto, contratación y convocatorias de financiación",
      "Indicadores del municipio y normas que le aplican",
      "Vencimientos y empleo público"
    ],
    "en_puntos": [
      "Government commitments and council departments",
      "Budget, procurement and funding calls",
      "Municipal indicators and the rules that apply",
      "Deadlines and public employment"
    ]
  },
  "secretaria": {
    "icono": "ri-quill-pen-line",
    "color": "info",
    "estado": "ensayo",
    "es_nombre": "Clon de la Secretaría",
    "es_para": "Para quien da fe y asesora en un ayuntamiento",
    "es_texto": "Acompaña el trabajo de la secretaría municipal: prepara las sesiones, ayuda con las actas y los informes y lleva la cuenta de los plazos. La fe pública y la firma siguen siendo de la persona.",
    "en_nombre": "The Town Clerk's Clone",
    "en_para": "For whoever attests and advises in a town council",
    "en_texto": "It supports the work of the town clerk's office: it prepares sessions, helps with minutes and reports and keeps track of deadlines. Attestation and the signature remain the person's.",
    "es_puntos": [
      "Órganos colegiados: sesiones, mayorías y actas",
      "Fe pública e informes",
      "Seguimiento y cálculo de plazos en días hábiles",
      "Legislación, transparencia y empleo público"
    ],
    "en_puntos": [
      "Collegiate bodies: sessions, majorities and minutes",
      "Public attestation and reports",
      "Tracking and working-day deadline calculation",
      "Legislation, transparency and public employment"
    ]
  },
  "ayuntamiento": {
    "icono": "ri-building-4-line",
    "color": "success",
    "estado": "ensayo",
    "es_nombre": "Clon del Ayuntamiento",
    "es_para": "Para la institución entera: gobierno, servicios, personal y vecinos",
    "es_texto": "Los otros clones sirven a una persona; este sirve a la casa. Une en una sola memoria lo que entra por registro, los expedientes, los acuerdos y los datos públicos del municipio, y deja preparado lo que hay que hacer, cada cosa con su fuente. Actúa con los permisos de cada persona y deja rastro de todo.",
    "en_nombre": "The Town Council Clone",
    "en_para": "For the whole institution: government, services, staff and residents",
    "en_texto": "The other clones serve one person; this one serves the house. It joins in a single memory what comes in through the registry, the case files, the resolutions and the town's public data, and leaves ready what needs doing, each item with its source. It acts with each person's permissions and leaves a trace of everything.",
    "es_puntos": [
      "El parte de la mañana para la alcaldía: lo que entró, lo que vence y lo acordado sin ejecutar",
      "Avisos de plazos y resúmenes para cada servicio, con el expediente delante",
      "Respuestas al personal y a los vecinos con la información pública del ayuntamiento",
      "Sobre el gestor de expedientes que el ayuntamiento ya usa, sin aplicaciones nuevas"
    ],
    "en_puntos": [
      "The morning briefing for the mayor's office: what came in, what is due and what was agreed but not yet carried out",
      "Deadline alerts and summaries for each service, with the case file at hand",
      "Answers for staff and residents from the council's public information",
      "On top of the case management system the council already uses, with no new applications"
    ]
  }
} as Record<string, FichaFamilia>

export const FAMILIA_TEXTOS: Record<string, { es_titulo: string; es_texto: string; en_titulo: string; en_texto: string }> = {
  "intro": {
    "es_titulo": "Los clones que nacen del proyecto",
    "es_texto": "El Clon de MAD fue el primero. Con lo aprendido están naciendo otros, cada uno hecho para un cargo: con su propia memoria, sus propias pantallas y su propia puerta. Aquí están los que ya existen, y aquí aparecerán los siguientes.",
    "en_titulo": "The clones born from the project",
    "en_texto": "The MAD Clone came first. What we learned is now giving birth to others, each one built for a role: with its own memory, its own screens and its own door. Here are the ones that already exist, and the next ones will show up here."
  },
  "puerta": {
    "es_titulo": "Entrar en los clones",
    "es_texto": "La puerta común enseña todos los clones y si están en marcha; cada ficha lleva además el salto directo a sus frontales. El frontal público del Clon del Ayuntamiento se abre desde cualquier sitio. Lo demás abre solo desde la red privada del proyecto y para quien está invitado: cada clon decide quién entra y qué ve. Si no estás en esa red, la dirección no responde.",
    "en_titulo": "Enter the clones",
    "en_texto": "The shared door shows every clone and whether it is running; each card also carries a direct jump to its front ends. The public front end of the Town Council Clone opens from anywhere. Everything else opens only from the project's private network and for those who are invited: each clone decides who gets in and what they see. If you are not on that network, the address will not respond."
  },
  "puerta-boton": {
    "es_titulo": "Abrir la puerta de los clones",
    "es_texto": "Se abre en la red privada del proyecto",
    "en_titulo": "Open the door to the clones",
    "en_texto": "Opens on the project's private network"
  },
  "separados": {
    "es_titulo": "Cada clon, en su sitio",
    "es_texto": "Los clones no comparten memoria. Lo que guarda uno no lo lee otro, y la puerta común solo enseña cuáles hay y si están en marcha: nunca su contenido.",
    "en_titulo": "Each clone in its own place",
    "en_texto": "The clones do not share memory. What one keeps, another cannot read, and the shared door only shows which ones exist and whether they are running: never their content."
  },
  "siguientes": {
    "es_titulo": "Los siguientes",
    "es_texto": "Cada clon nuevo empieza por lo mismo: escribir con quien ocupa el cargo qué necesita, ensayarlo con datos públicos y abrirlo solo cuando esa persona lo da por bueno. Cuando nazca otro, tendrá aquí su ficha.",
    "en_titulo": "The next ones",
    "en_texto": "Every new clone starts the same way: writing down, with whoever holds the role, what they need, rehearsing it with public data and opening it only when that person signs it off. When another one is born, it will get its card here."
  },
  "salto-privado": {
    "es_titulo": "Frontal privado",
    "es_texto": "El trabajo del día a día. Pide identificarse.",
    "en_titulo": "Private front end",
    "en_texto": "The day-to-day work. Asks you to sign in."
  },
  "salto-publico": {
    "es_titulo": "Frontal público",
    "es_texto": "Lo que el clon contesta a cualquiera, con su fuente.",
    "en_titulo": "Public front end",
    "en_texto": "What the clone answers to anyone, with its source."
  },
  "salto-demo": {
    "es_titulo": "Demo guiada",
    "es_texto": "El recorrido del clon paso a paso. Pide identificarse.",
    "en_titulo": "Guided demo",
    "en_texto": "The clone walkthrough, step by step. Asks you to sign in."
  },
  "salto-sin-publico": {
    "es_titulo": "Frontal público",
    "es_texto": "Todavía no tiene frontal público.",
    "en_titulo": "Public front end",
    "en_texto": "It has no public front end yet."
  },
  "estado-naciendo": {
    "es_titulo": "Naciendo",
    "es_texto": "Se está escribiendo con quien ocupa el cargo qué tiene que hacer.",
    "en_titulo": "Being born",
    "en_texto": "What it must do is being written down with whoever holds the role."
  },
  "estado-ensayo": {
    "es_titulo": "En ensayo",
    "es_texto": "Funciona con datos públicos o de prueba, todavía sin los de su titular.",
    "en_titulo": "In rehearsal",
    "en_texto": "It works with public or test data, not yet with its holder's own."
  },
  "estado-en-uso": {
    "es_titulo": "En uso",
    "es_texto": "Lo usa su titular, con sus datos.",
    "en_titulo": "In use",
    "en_texto": "Its holder uses it, with their own data."
  }
}
