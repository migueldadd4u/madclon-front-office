// Textos del cajón. El inglés solo lo pide el frontal que tiene dos idiomas.

import type { Espaciado, Estilo, Letra, Menu, NombreColor, Trazo } from './nucleo'

export type Idioma = 'es' | 'en'

type Textos = {
  titulo: string
  entrada: string
  cerrar: string
  color: string
  letra: string
  distribucion: string
  portada: string
  modo: string
  modos: Record<'light' | 'dark' | 'system', string>
  estilo: string
  casa: string
  estilos: Record<Estilo, string>
  principal: string
  colores: Record<NombreColor, string>
  otro: string
  codigo: string
  codigoMal: string
  ajustado: (claro: string, oscuro: string) => string
  tarjetas: string
  sombra: string
  borde: string
  menuOscuro: string
  preajustes: string
  comoda: string
  contraste: string
  altoContraste: string
  familia: string
  letras: Record<Letra, string>
  tamano: string
  trazo: string
  normal: string
  trazos: Record<Trazo, string>
  espaciado: string
  espaciados: Record<Espaciado, string>
  colorTexto: string
  colorTitulos: string
  quitar: string
  menu: string
  menus: Record<Menu, string>
  ancho: string
  centrado: string
  completo: string
  cabecera: string
  fija: string
  suelta: string
  verPie: string
  portadaAyuda: string
  ver: (bloque: string) => string
  subir: (bloque: string) => string
  bajar: (bloque: string) => string
  movido: (bloque: string, puesto: number, total: number) => string
  restablecer: string
  restablecido: string
}

export const TEXTOS: Record<Idioma, Textos> = {
  es: {
    titulo: 'Apariencia',
    entrada: 'Los cambios se ven al momento y se guardan solos en este navegador.',
    cerrar: 'Cerrar Apariencia',
    color: 'Color y estilo',
    letra: 'Letra',
    distribucion: 'Distribución',
    portada: 'Tu portada',
    modo: 'Modo',
    modos: { light: 'Claro', dark: 'Oscuro', system: 'Sistema' },
    estilo: 'Estilo',
    casa: 'De la casa',
    estilos: { neutro: 'Neutro', papel: 'Papel', frio: 'Frío', blanco: 'Blanco' },
    principal: 'Color principal',
    colores: { indigo: 'Índigo', azul: 'Azul', turquesa: 'Turquesa', verde: 'Verde', ambar: 'Ámbar', naranja: 'Naranja', granate: 'Granate', violeta: 'Violeta' },
    otro: 'Otro color',
    codigo: 'Código del color',
    codigoMal: 'Escribe # y seis cifras o letras de la A a la F.',
    ajustado: (claro, oscuro) => `Para que se lea bien se usa ${claro} en claro y ${oscuro} en oscuro.`,
    tarjetas: 'Tarjetas',
    sombra: 'Con sombra',
    borde: 'Con borde',
    menuOscuro: 'Menú lateral oscuro',
    preajustes: 'Ajustes hechos',
    comoda: 'Lectura cómoda',
    contraste: 'Más contraste',
    altoContraste: 'Alto contraste',
    familia: 'Tipo de letra',
    letras: { sistema: 'La del aparato', legible: 'Ancha y clara', geometrica: 'Geométrica', humanista: 'Suave', redondeada: 'Redondeada', serifa: 'Con serifa', clasica: 'De libro', mono: 'De máquina' },
    tamano: 'Tamaño',
    trazo: 'Trazo',
    normal: 'Normal',
    trazos: { cursiva: 'Cursiva', negrita: 'Negrita' },
    espaciado: 'Espacio entre letras',
    espaciados: { ajustado: 'Ajustado', amplio: 'Amplio' },
    colorTexto: 'Color del texto',
    colorTitulos: 'Color de los títulos',
    quitar: 'Volver al de la casa',
    menu: 'Menú',
    menus: { vertical: 'Abierto', collapsed: 'Plegado', horizontal: 'Arriba' },
    ancho: 'Ancho del contenido',
    centrado: 'Centrado',
    completo: 'Completo',
    cabecera: 'Cabecera',
    fija: 'Siempre a la vista',
    suelta: 'Se va al bajar',
    verPie: 'Ver el pie de página',
    portadaAyuda: 'Elige qué bloques ves y en qué orden.',
    ver: b => `Ver ${b}`,
    subir: b => `Subir ${b}`,
    bajar: b => `Bajar ${b}`,
    movido: (b, p, t) => `${b}, puesto ${p} de ${t}`,
    restablecer: 'Volver a lo de la casa',
    restablecido: 'Todo como venía de la casa.'
  },
  en: {
    titulo: 'Appearance',
    entrada: 'Changes show at once and are saved in this browser.',
    cerrar: 'Close Appearance',
    color: 'Colour and style',
    letra: 'Type',
    distribucion: 'Layout',
    portada: 'Your home page',
    modo: 'Mode',
    modos: { light: 'Light', dark: 'Dark', system: 'System' },
    estilo: 'Style',
    casa: 'Default',
    estilos: { neutro: 'Neutral', papel: 'Paper', frio: 'Cool', blanco: 'White' },
    principal: 'Main colour',
    colores: { indigo: 'Indigo', azul: 'Blue', turquesa: 'Teal', verde: 'Green', ambar: 'Amber', naranja: 'Orange', granate: 'Crimson', violeta: 'Violet' },
    otro: 'Another colour',
    codigo: 'Colour code',
    codigoMal: 'Type # and six digits or letters from A to F.',
    ajustado: (claro, oscuro) => `To keep it readable, ${claro} is used in light mode and ${oscuro} in dark mode.`,
    tarjetas: 'Cards',
    sombra: 'With shadow',
    borde: 'With border',
    menuOscuro: 'Dark side menu',
    preajustes: 'Ready-made settings',
    comoda: 'Comfortable reading',
    contraste: 'More contrast',
    altoContraste: 'High contrast',
    familia: 'Typeface',
    letras: { sistema: 'Device default', legible: 'Wide and clear', geometrica: 'Geometric', humanista: 'Soft', redondeada: 'Rounded', serifa: 'Serif', clasica: 'Book', mono: 'Typewriter' },
    tamano: 'Size',
    trazo: 'Style',
    normal: 'Normal',
    trazos: { cursiva: 'Italic', negrita: 'Bold' },
    espaciado: 'Letter spacing',
    espaciados: { ajustado: 'Tight', amplio: 'Wide' },
    colorTexto: 'Text colour',
    colorTitulos: 'Heading colour',
    quitar: 'Back to default',
    menu: 'Menu',
    menus: { vertical: 'Open', collapsed: 'Collapsed', horizontal: 'On top' },
    ancho: 'Content width',
    centrado: 'Centred',
    completo: 'Full',
    cabecera: 'Header',
    fija: 'Always visible',
    suelta: 'Scrolls away',
    verPie: 'Show the footer',
    portadaAyuda: 'Choose which blocks you see and in what order.',
    ver: b => `Show ${b}`,
    subir: b => `Move ${b} up`,
    bajar: b => `Move ${b} down`,
    movido: (b, p, t) => `${b}, position ${p} of ${t}`,
    restablecer: 'Back to default',
    restablecido: 'Everything is back to default.'
  }
}
