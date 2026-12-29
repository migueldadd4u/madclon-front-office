import type { Settings } from '@core/contexts/settingsContext'

export const MAX_SETTINGS_COOKIE_CHARS = 4096

const modos = new Set(['system', 'light', 'dark'])
const pieles = new Set(['default', 'bordered'])
const layouts = new Set(['vertical', 'collapsed', 'horizontal'])
const anchos = new Set(['compact', 'wide'])

function objetoJson(valor: string): Record<string, unknown> | null {
  try {
    const leido = JSON.parse(valor) as unknown

    return leido && typeof leido === 'object' && !Array.isArray(leido) ? (leido as Record<string, unknown>) : null
  } catch {
    return null
  }
}

/**
 * Interpreta la cookie tanto como la entrega Next (codificada) como la entrega
 * js-cookie (ya decodificada). Solo devuelve campos y valores del contrato UI.
 */
export function parseSettingsCookie(valor: string | null | undefined): Settings {
  if (!valor || valor.length > MAX_SETTINGS_COOKIE_CHARS) return {}

  const candidatos = [valor]

  try {
    const decodificado = decodeURIComponent(valor)

    if (decodificado !== valor && decodificado.length <= MAX_SETTINGS_COOKIE_CHARS) candidatos.push(decodificado)
  } catch {
    // Si ya era JSON legible, se prueba tal cual; si no, caerá al valor vacío.
  }

  const leido = candidatos.map(objetoJson).find((candidato): candidato is Record<string, unknown> => candidato !== null)

  if (!leido) return {}

  const settings: Settings = {}

  if (typeof leido.mode === 'string' && modos.has(leido.mode)) settings.mode = leido.mode as Settings['mode']
  if (typeof leido.skin === 'string' && pieles.has(leido.skin)) settings.skin = leido.skin as Settings['skin']
  if (typeof leido.semiDark === 'boolean') settings.semiDark = leido.semiDark
  if (typeof leido.layout === 'string' && layouts.has(leido.layout)) settings.layout = leido.layout as Settings['layout']

  for (const campo of ['navbarContentWidth', 'contentWidth', 'footerContentWidth'] as const) {
    const ancho = leido[campo]

    if (typeof ancho === 'string' && anchos.has(ancho)) settings[campo] = ancho as Settings[typeof campo]
  }

  if (typeof leido.primaryColor === 'string' && /^#[0-9a-f]{6}$/i.test(leido.primaryColor)) {
    settings.primaryColor = leido.primaryColor
  }

  return settings
}
