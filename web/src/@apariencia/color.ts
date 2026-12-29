// Color que se lee: conserva el tono que elige la persona y mueve solo la luz
// hasta que el contraste llega. Puro, sin React: sirve en servidor y en pruebas.

type Terna = [number, number, number]

/** Contraste pedido: el 4,5 de AA con un margen por el redondeo a 8 bits. */
const CONTRASTE_MINIMO = 4.55

const BLANCO = '#FFFFFF'

const aTerna = (hex: string): Terna => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255) as Terna

const aHex = (rgb: Terna): string =>
  `#${rgb.map(v => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('')}`.toUpperCase()

const aLineal = (v: number): number => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
const deLineal = (v: number): number => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)

function luminancia(hex: string): number {
  const [r, g, b] = aTerna(hex).map(aLineal)

  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contraste(a: string, b: string): number {
  const [clara, oscura] = [luminancia(a), luminancia(b)].sort((x, y) => y - x)

  return (clara + 0.05) / (oscura + 0.05)
}

/** `tinta` con opacidad `alfa` sobre `fondo`, como la compone el navegador. */
export function mezclar(tinta: string, fondo: string, alfa: number): string {
  const t = aTerna(tinta)
  const f = aTerna(fondo)

  return aHex(t.map((v, i) => v * alfa + f[i] * (1 - alfa)) as Terna)
}

/** «85 86 231», la forma que esperan las variables `*Channel` de MUI. */
export const canales = (hex: string): string => aTerna(hex).map(v => Math.round(v * 255)).join(' ')

const oscurecer = (hex: string, cuanto: number): string => mezclar('#000000', hex, cuanto)
const aclarar = (hex: string, cuanto: number): string => mezclar(BLANCO, hex, cuanto)

function aOklch(hex: string): Terna {
  const [r, g, b] = aTerna(hex).map(aLineal)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s

  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(a, bb), Math.atan2(bb, a)]
}

function deOklch([luz, croma, tono]: Terna): Terna {
  const a = croma * Math.cos(tono)
  const b = croma * Math.sin(tono)
  const l = (luz + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (luz - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (luz - 0.0894841775 * a - 1.291485548 * b) ** 3

  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
  ]
}

const cabe = (rgb: Terna): boolean => rgb.every(v => v >= -0.0005 && v <= 1.0005)

/** El mismo tono con otra luz; si no cabe en pantalla, baja la saturación lo justo. */
function conLuz([, croma, tono]: Terna, luz: number): string {
  let rgb = deOklch([luz, croma, tono])

  if (!cabe(rgb)) {
    let bajo = 0
    let alto = croma

    for (let i = 0; i < 14; i++) {
      const medio = (bajo + alto) / 2

      if (cabe(deOklch([luz, medio, tono]))) bajo = medio
      else alto = medio
    }

    rgb = deOklch([luz, bajo, tono])
  }

  return aHex(rgb.map(v => deLineal(Math.max(0, v))) as Terna)
}

/** Mueve la luz de `hex` en un sentido hasta que `sirve`. Si ya sirve, lo deja igual. */
function ajustar(hex: string, sentido: 1 | -1, sirve: (c: string) => boolean): string {
  if (sirve(hex)) return hex.toUpperCase()

  const base = aOklch(hex)

  for (let luz = base[0] + sentido * 0.005; luz > 0 && luz < 1; luz += sentido * 0.005) {
    const candidato = conLuz(base, luz)

    if (sirve(candidato)) return candidato
  }

  return sentido === 1 ? BLANCO : '#000000'
}

export type Esquema = 'claro' | 'oscuro'
export type Primario = { main: string; light: string; dark: string; contrastText: string }

/**
 * El primario para un esquema. Tiene que valer de relleno (con su texto encima) y
 * de tinta (enlaces, botones de texto) sobre cada fondo y sobre su propio tinte.
 */
export function primarioLegible(hex: string, esquema: Esquema, fondos: readonly string[], tintaOscura: string): Primario {
  const encima = esquema === 'claro' ? BLANCO : tintaOscura

  const main = ajustar(hex, esquema === 'claro' ? -1 : 1, c =>
    contraste(encima, c) >= CONTRASTE_MINIMO &&
    contraste(encima, oscurecer(c, 0.1)) >= CONTRASTE_MINIMO &&
    fondos.every(f => contraste(c, f) >= CONTRASTE_MINIMO && contraste(c, mezclar(c, f, 0.16)) >= CONTRASTE_MINIMO)
  )

  return { main, light: aclarar(main, 0.2), dark: oscurecer(main, 0.1), contrastText: encima }
}

/**
 * Una tinta de texto que se lee sobre cada fondo incluso con la opacidad del texto
 * secundario. Si no vale en este modo se le da la fuerza que tiene en el otro: el
 * negro del claro pasa a blanco en el oscuro, no a un gris que apenas llega.
 */
export function tintaLegible(hex: string, esquema: Esquema, fondos: readonly string[], opacidad: number, papelContrario: string): string {
  const seLee = (c: string) => fondos.every(f => contraste(mezclar(c, f, opacidad), f) >= CONTRASTE_MINIMO)

  if (seLee(hex)) return hex.toUpperCase()

  const fuerza = contraste(hex, papelContrario)

  return ajustar(hex, esquema === 'claro' ? -1 : 1, c => seLee(c) && fondos.every(f => contraste(c, f) >= fuerza))
}
