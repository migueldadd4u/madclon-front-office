// Public projection of the Aduana: closed list of flows, numbers and states only.
// Names are baked here, never read from the data batch (see exporter/aduana_publica.py).
export const ADUANA_ZONAS = ['entra', 'procesa', 'sale']
export const ADUANA_ESTADOS = ['verde', 'ambar', 'rojo', 'gris', 'quieto', 'pendiente']
export const ADUANA_NODOS = {
  'wa-entra': { zona: 'entra', es: 'WhatsApp recibido', en: 'WhatsApp received' },
  'telegram-entra': { zona: 'entra', es: 'Telegram: mensajes al clon', en: 'Telegram: messages to the clone' },
  'correo-entra': { zona: 'entra', es: 'Correo vigilado', en: 'Monitored email' },
  'agenda-entra': { zona: 'entra', es: 'Agendas', en: 'Calendars' },
  'llamadas-entra': { zona: 'entra', es: 'Llamadas recibidas', en: 'Calls received' },
  'sms-entra': { zona: 'entra', es: 'SMS recibidos', en: 'Text messages received' },
  'plaud-entra': { zona: 'entra', es: 'Grabaciones de reuniones', en: 'Meeting recordings' },
  'wasintesis-entra': { zona: 'entra', es: 'Síntesis de WhatsApp', en: 'WhatsApp summaries' },
  'licitaciones-entra': { zona: 'entra', es: 'Licitaciones públicas detectadas', en: 'Public tenders detected' },
  'bandeja-entra': { zona: 'entra', es: 'Capturas y avisos del sistema', en: 'Captures and system notices' },
  'registro-entra': { zona: 'entra', es: 'Encargos con número de registro', en: 'Numbered assignments' },
  'canales': { zona: 'procesa', es: 'Lectores automáticos de canales', en: 'Automatic channel readers' },
  'launchagents': { zona: 'procesa', es: 'Tareas programadas', en: 'Scheduled jobs' },
  'agentes': { zona: 'procesa', es: 'Trabajo de los agentes', en: 'Agent work' },
  'registro-mov': { zona: 'procesa', es: 'Movimiento de encargos', en: 'Assignment updates' },
  'crons-hermes': { zona: 'procesa', es: 'Rutinas de los subclones', en: 'Sub-clone routines' },
  'modelos-locales': { zona: 'procesa', es: 'Modelos locales (Mac, DGX)', en: 'Local models (Mac, DGX)' },
  'modelos-nube': { zona: 'procesa', es: 'Modelos en la nube', en: 'Cloud models' },
  'puerto-lecturas': { zona: 'procesa', es: 'Lecturas de correo y WhatsApp', en: 'Email and WhatsApp reads' },
  'kpi-tokens': { zona: 'procesa', es: 'Medida de consumo', en: 'Usage metering' },
  'telegram-sale': { zona: 'sale', es: 'Telegram enviado', en: 'Telegram sent' },
  'wa-puerto-sale': { zona: 'sale', es: 'WhatsApp enviado por el clon', en: 'WhatsApp sent by the clone' },
  'correo-sale': { zona: 'sale', es: 'Correo enviado por el clon', en: 'Email sent by the clone' },
  'espera-aprobacion': { zona: 'sale', es: 'Peticiones de aprobación', en: 'Approval requests' },
  'cola-aprobacion': { zona: 'sale', es: 'Esperando la aprobación de MAD', en: 'Awaiting MAD’s approval' },
  'avisos-mad': { zona: 'sale', es: 'Avisos a MAD', en: 'Notices to MAD' },
  'envios-fallidos': { zona: 'sale', es: 'Envíos que fallaron', en: 'Failed sends' },
  'hermes-sale': { zona: 'sale', es: 'Respuestas de los subclones', en: 'Sub-clone replies' },
  'wa-sale': { zona: 'sale', es: 'WhatsApp escrito (MAD y el clon)', en: 'WhatsApp written (MAD and the clone)' },
  'llamadas-sale': { zona: 'sale', es: 'Llamadas hechas', en: 'Calls made' },
  'sms-sale': { zona: 'sale', es: 'SMS enviados', en: 'Text messages sent' },
  'agenda-sale': { zona: 'sale', es: 'Citas creadas o borradas', en: 'Appointments created or deleted' },
  'commits-vault': { zona: 'sale', es: 'Guardado de la memoria', en: 'Memory saves' },
  'commits-codigo': { zona: 'sale', es: 'Cambios de código guardados', en: 'Code changes saved' },
  'despliegue-panel': { zona: 'sale', es: 'Despliegue del panel privado', en: 'Private panel deployment' }
}

const TOPE = 1e7
const record = v => v !== null && typeof v === 'object' && !Array.isArray(v)
const exact = (v, keys) => record(v) && Object.keys(v).length === keys.length && keys.every(k => Object.hasOwn(v, k))
const count = v => Number.isSafeInteger(v) && v >= 0 && v <= TOPE
const iso = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(v) && Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0, 19) === v.slice(0, 19)

export function isPublicAduana(value) {
  if (!exact(value, ['version', 'sampled_at', 'totales', 'horas', 'cuenta', 'nodos']) || value.version !== 1 || !iso(value.sampled_at)) return false
  if (!exact(value.totales, ADUANA_ZONAS) || !ADUANA_ZONAS.every(z => count(value.totales[z]))) return false
  if (!exact(value.horas, ADUANA_ZONAS) || !ADUANA_ZONAS.every(z => Array.isArray(value.horas[z]) && value.horas[z].length === 24 && value.horas[z].every(count))) return false
  if (!exact(value.cuenta, ADUANA_ESTADOS) || !ADUANA_ESTADOS.every(e => count(value.cuenta[e]))) return false
  if (!Array.isArray(value.nodos) || value.nodos.length === 0 || value.nodos.length > Object.keys(ADUANA_NODOS).length) return false
  const ids = new Set()

  for (const n of value.nodos) {
    if (!exact(n, ['id', 'zona', 'estado', 'h24', 'd7', 'aparte']) || !Object.hasOwn(ADUANA_NODOS, n.id) || ids.has(n.id)) return false
    ids.add(n.id)
    if (n.zona !== ADUANA_NODOS[n.id].zona || !ADUANA_ESTADOS.includes(n.estado) || typeof n.aparte !== 'boolean') return false
    if ((n.h24 !== null && !count(n.h24)) || (n.d7 !== null && !count(n.d7))) return false
  }

  return true
}
