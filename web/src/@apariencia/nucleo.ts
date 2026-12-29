// La apariencia que elige una persona: qué se puede elegir, cómo se lee lo
// guardado sin fiarse de ello y qué hoja de variables CSS sale de ahí.
// Puro, sin React ni navegador. Sin nada elegido la hoja está vacía: el frontal
// se ve exactamente como lo dejó su tema.

import { canales, mezclar, primarioLegible, tintaLegible } from './color.ts'
import type { Esquema } from './color.ts'

type Fondos = { fondo: string; papel: string; alterno: string; hundido: string; tinta: string }
type FichaEstilo = { radio: number; claro: Fondos; oscuro: Fondos }

/** Lo que pinta el tema de fábrica: contra estos fondos se mide un color elegido sin cambiar de estilo. */
const CASA: FichaEstilo = {
  radio: 10,
  claro: { fondo: '#F7F7F9', papel: '#FFFFFF', alterno: '#F5F5F7', hundido: '#F5F5F8', tinta: '#262B43' },
  oscuro: { fondo: '#282A42', papel: '#30334E', alterno: '#3A3E5B', hundido: '#3C3F59', tinta: '#EAEAFF' }
}

const ESTILOS = {
  neutro: {
    radio: 8,
    claro: { fondo: '#EFF2F6', papel: '#FFFFFF', alterno: '#F3F5F8', hundido: '#E9EDF2', tinta: '#1C2027' },
    oscuro: { fondo: '#1B1E24', papel: '#252931', alterno: '#2D323B', hundido: '#30353F', tinta: '#E9ECF2' }
  },
  papel: {
    radio: 10,
    claro: { fondo: '#F3EDE0', papel: '#FCFAF4', alterno: '#F1ECDF', hundido: '#EAE3D3', tinta: '#2C2A22' },
    oscuro: { fondo: '#24211B', papel: '#2F2B23', alterno: '#38332A', hundido: '#3C372D', tinta: '#F2ECDD' }
  },
  frio: {
    radio: 6,
    claro: { fondo: '#EAF0F6', papel: '#FFFFFF', alterno: '#EEF3F8', hundido: '#E2E9F1', tinta: '#1A2431' },
    oscuro: { fondo: '#16202B', papel: '#1F2B38', alterno: '#273544', hundido: '#2A3848', tinta: '#E3ECF6' }
  },
  blanco: {
    radio: 8,
    claro: { fondo: '#FFFFFF', papel: '#FFFFFF', alterno: '#F5F6F8', hundido: '#F1F2F5', tinta: '#16181D' },
    oscuro: { fondo: '#101114', papel: '#17191D', alterno: '#202328', hundido: '#24272D', tinta: '#F1F2F5' }
  }
} as const satisfies Record<string, FichaEstilo>

const PILAS = {
  sistema: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  legible: 'Verdana, "DejaVu Sans", Geneva, sans-serif',
  geometrica: '"Avenir Next", Avenir, Montserrat, Corbel, "URW Gothic", sans-serif',
  humanista: 'Optima, Candara, "Noto Sans", sans-serif',
  redondeada: 'ui-rounded, "SF Pro Rounded", "Hiragino Maru Gothic ProN", Quicksand, Nunito, system-ui, sans-serif',
  serifa: 'ui-serif, Georgia, Cambria, "Times New Roman", serif',
  clasica: '"Iowan Old Style", "Palatino Linotype", Palatino, "URW Palladio L", serif',
  mono: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace'
} as const

const TRAZOS = ['cursiva', 'negrita'] as const
const ESPACIADOS = ['ajustado', 'amplio'] as const

export type Estilo = keyof typeof ESTILOS
export type Letra = keyof typeof PILAS
export type Trazo = (typeof TRAZOS)[number]
export type Espaciado = (typeof ESPACIADOS)[number]

export const ids = {
  estilos: Object.keys(ESTILOS) as Estilo[],
  letras: Object.keys(PILAS) as Letra[],
  trazos: TRAZOS,
  espaciados: ESPACIADOS
}

export const pilaDeLetra = (letra: Letra): string => PILAS[letra]

/** Los que se ofrecen de un toque; cualquier otro se escribe o se elige con el selector del aparato. */
export const COLORES = {
  indigo: '#5B5BD6',
  azul: '#1E88E5',
  turquesa: '#00A896',
  verde: '#3E9B4F',
  ambar: '#E8A317',
  naranja: '#EF6C2F',
  granate: '#C2314B',
  violeta: '#8E44AD'
} as const

export type NombreColor = keyof typeof COLORES

export const TAMANO = { minimo: 85, maximo: 140, paso: 5, normal: 100 } as const

/** Solo lo que la persona ha cambiado: lo que falta es lo de la casa. */
export type Apariencia = {
  color?: string
  estilo?: Estilo
  letra?: Letra
  tamano?: number
  trazo?: Trazo
  espaciado?: Espaciado
  colorTexto?: string
  colorTitulos?: string
  cabecera?: 'suelta'
  pie?: 'oculto'
  orden?: string[]
  escondidos?: string[]
}

export type Menu = 'vertical' | 'collapsed' | 'horizontal'

/** Lo propio de cada frontal (`src/configs/apariencia.ts`). */
export type ConfigApariencia = {
  id: string // Nombre con el que se guarda. Único por frontal: las cookies no distinguen puertos.

  /** Cuánto dura la preferencia en el navegador. */
  dias: number

  /** El primario de su tema, para rehacerlo sobre los fondos de otro estilo. */
  casa: Record<Esquema, string>

  /** Menús que este frontal sabe pintar enteros. Con uno solo no se pregunta. */
  menus: readonly Menu[]

  /** false cuando el pie lleva avisos que no se pueden esconder. */
  pie: boolean
}

const VERSION = 1
const MAXIMO = 3000
const HEX = /^#[0-9a-f]{6}$/i
const ID_BLOQUE = /^[a-z][a-z0-9-]{0,39}$/
const MAXIMO_BLOQUES = 40

const deLista = <T extends string>(valor: unknown, lista: readonly T[]): T | undefined => lista.find(v => v === valor)
const hex = (valor: unknown): string | undefined => (typeof valor === 'string' && HEX.test(valor) ? valor.toUpperCase() : undefined)

const bloques = (valor: unknown): string[] | undefined => {
  if (!Array.isArray(valor)) return undefined

  const limpios = [...new Set(valor)].filter((v): v is string => typeof v === 'string' && ID_BLOQUE.test(v))

  return limpios.length ? limpios.slice(0, MAXIMO_BLOQUES) : undefined
}

const tamano = (valor: unknown): number | undefined =>
  typeof valor === 'number' && Number.isInteger(valor) && valor !== TAMANO.normal && valor >= TAMANO.minimo && valor <= TAMANO.maximo
    ? valor
    : undefined

/** Deja solo campos y valores conocidos, sin los que valen lo mismo que lo de la casa. */
export function limpiar(suelto: unknown): Apariencia {
  if (!suelto || typeof suelto !== 'object' || Array.isArray(suelto)) return {}

  const s = suelto as Record<string, unknown>

  const a: Apariencia = {
    color: hex(s.color),
    estilo: deLista(s.estilo, ids.estilos),
    letra: deLista(s.letra, ids.letras),
    tamano: tamano(s.tamano),
    trazo: deLista(s.trazo, TRAZOS),
    espaciado: deLista(s.espaciado, ESPACIADOS),
    colorTexto: hex(s.colorTexto),
    colorTitulos: hex(s.colorTitulos),
    cabecera: deLista(s.cabecera, ['suelta'] as const),
    pie: deLista(s.pie, ['oculto'] as const),
    orden: bloques(s.orden),
    escondidos: bloques(s.escondidos)
  }

  return Object.fromEntries(Object.entries(a).filter(([, v]) => v !== undefined)) as Apariencia
}

/** Lee lo guardado, venga codificado (cookie en el servidor) o no. Ante la duda, lo de la casa. */
export function leerApariencia(texto: string | null | undefined): Apariencia {
  if (!texto || texto.length > MAXIMO) return {}

  for (const intento of [() => texto, () => decodeURIComponent(texto)]) {
    try {
      const leido = JSON.parse(intento()) as { v?: unknown } | null

      return leido?.v === VERSION ? limpiar(leido) : {}
    } catch {
      // No era eso: se prueba lo siguiente.
    }
  }

  return {}
}

const estaVacia = (a: Apariencia): boolean => Object.keys(a).length === 0

/** Lo que se guarda. '' cuando no hay nada elegido: entonces se borra. */
export const escribirApariencia = (a: Apariencia): string => (estaVacia(a) ? '' : JSON.stringify({ v: VERSION, ...a }))

const ficha = (a: Apariencia): FichaEstilo => (a.estilo ? ESTILOS[a.estilo] : CASA)

/** Opacidad del texto secundario en el tema: la tinta tiene que leerse también así. */
const SECUNDARIO = 0.7

const fondosDe = (f: Fondos): string[] => [f.fondo, f.papel]

/** Los colores que se pintan de verdad con esta elección, para poder contarlo. */
export function coloresUsados(a: Apariencia, config: ConfigApariencia) {
  const de = (esquema: Esquema) => {
    const f = ficha(a)[esquema]
    const fondos = fondosDe(f)
    const papelContrario = ficha(a)[esquema === 'claro' ? 'oscuro' : 'claro'].papel
    const elegido = a.color ?? (a.estilo ? config.casa[esquema] : undefined)

    return {
      fondos: f,
      primario: elegido ? primarioLegible(elegido, esquema, fondos, CASA.oscuro.fondo) : null,
      tinta: a.colorTexto ? tintaLegible(a.colorTexto, esquema, fondos, SECUNDARIO, papelContrario) : f.tinta,
      titulos: a.colorTitulos ? tintaLegible(a.colorTitulos, esquema, fondos, 1, papelContrario) : null
    }
  }

  return { claro: de('claro'), oscuro: de('oscuro') }
}

const regla = (selector: string, declaraciones: readonly string[]): string =>
  declaraciones.length ? `${selector}{${declaraciones.join(';')}}` : ''

const PALETA = '--mui-palette-'

function variablesDeEsquema(a: Apariencia, esquema: Esquema, c: ReturnType<typeof coloresUsados>[Esquema]): string[] {
  const v: string[] = []
  const poner = (nombre: string, valor: string) => v.push(`${PALETA}${nombre}:${valor}`)

  if (c.primario) {
    for (const tono of ['main', 'light', 'dark', 'contrastText'] as const) {
      poner(`primary-${tono}`, c.primario[tono])
      poner(`primary-${tono}Channel`, canales(c.primario[tono]))
    }

    poner('Slider-primaryTrack', mezclar(c.primario.main, c.fondos.papel, 0.38))
    if (esquema === 'claro') poner('customColors-textoMarca', c.primario.dark)
  }

  if (a.estilo) {
    const { fondo, papel, alterno, hundido } = c.fondos

    poner('background-default', fondo)
    poner('background-defaultChannel', canales(fondo))
    poner('background-paper', papel)
    poner('background-paperChannel', canales(papel))
    poner('customColors-bodyBg', fondo)
    poner('customColors-chatBg', alterno)
    poner('customColors-greyLightBg', alterno)
    poner('customColors-tableHeaderBg', alterno)
    poner('customColors-trackBg', hundido)
    poner('Avatar-defaultBg', hundido)
    if (esquema === 'oscuro') poner('customColors-tooltipText', papel)
  }

  if (c.titulos) v.push(`--clon-titulos:${c.titulos}`)

  return v
}

/** Textos sobre los que MUI escribe el grosor a mano y no lo heredan. */
const CON_GROSOR = ':is(.MuiTypography-root,.MuiButtonBase-root,.MuiInputBase-root,.MuiTableCell-root)'

const TITULOS =
  ':where(h1,h2,h3,h4,h5,h6,.MuiTypography-h1,.MuiTypography-h2,.MuiTypography-h3,.MuiTypography-h4,.MuiTypography-h5,.MuiTypography-h6):not(:where([data-color-propio] *))'

/**
 * La hoja: cambia las variables del tema con un selector de más peso que el suyo.
 * Todo lo que entra viene de listas cerradas o de un `#rrggbb` ya validado.
 */
export function hojaDeApariencia(a: Apariencia, config: ConfigApariencia): string {
  if (estaVacia(a)) return ''

  const { claro, oscuro } = coloresUsados(a, config)
  const raiz: string[] = []

  if (a.estilo) raiz.push(`--mui-shape-borderRadius:${ESTILOS[a.estilo].radio}px`)

  if (a.estilo || a.colorTexto) {
    raiz.push(`--mui-mainColorChannels-light:${canales(claro.tinta)}`, `--mui-mainColorChannels-dark:${canales(oscuro.tinta)}`)
  }

  if (a.letra) raiz.push(`--clon-letra:${PILAS[a.letra]}`)
  if (a.tamano) raiz.push(`font-size:${a.tamano}%`)

  const cuerpo: string[] = []

  if (a.trazo === 'cursiva') cuerpo.push('font-style:italic')
  if (a.trazo === 'negrita') cuerpo.push('font-weight:600')
  if (a.espaciado === 'ajustado') cuerpo.push('letter-spacing:-.012em')
  if (a.espaciado === 'amplio') cuerpo.push('letter-spacing:.03em', 'word-spacing:.08em')

  return [
    regla(':root:root', raiz),
    regla(':root:root,:root [data-light][data-light]', variablesDeEsquema(a, 'claro', claro)),
    regla(':root[data-dark][data-dark],:root [data-dark][data-dark]', variablesDeEsquema(a, 'oscuro', oscuro)),
    regla(':root:root body', cuerpo),
    a.trazo === 'negrita' ? regla(`:root:root ${CON_GROSOR}`, ['font-weight:600']) : '',

    // Sin peso (`:where`): un título que ya trae su color, o que vive en una isla marcada
    // con `data-color-propio`, se queda con el suyo. Los de MUI lo toman de la variable.
    a.colorTitulos ? regla(TITULOS, ['--mui-palette-text-primary:var(--clon-titulos)', 'color:var(--clon-titulos)']) : '',
    a.cabecera ? regla(':root:root :is(.ts-vertical-layout-header,.ts-horizontal-layout-header)', ['position:static']) : '',
    a.pie && config.pie ? regla(':root:root :is(.ts-vertical-layout-footer,.ts-horizontal-layout-footer)', ['display:none']) : ''
  ].join('')
}

/** La elección con lo que sale de ella: lo que se guarda y la hoja que la pinta. */
export const componer = (apariencia: Apariencia, config: ConfigApariencia) => ({
  apariencia,
  texto: escribirApariencia(apariencia),
  hoja: hojaDeApariencia(apariencia, config)
})

/** Mueve un bloque un puesto. Devuelve el orden entero, listo para guardar. */
export function moverBloque<T extends string>(orden: readonly T[], id: T, paso: 1 | -1): T[] {
  const desde = orden.indexOf(id)
  const hasta = desde + paso

  if (desde < 0 || hasta < 0 || hasta >= orden.length) return [...orden]

  return orden.with(desde, orden[hasta]).with(hasta, id)
}
