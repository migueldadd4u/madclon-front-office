// build-copia-familia.mjs — hornea dentro del build las palabras de /clones.
//
// Por qué existe (25/12/2026, orden de MAD: «en el frontal público quiero un
// acceso a los nuevos clones que vayan naciendo»): del proyecto ya han nacido
// clones para otros cargos, y el escaparate solo contaba el de MAD. La página
// que los presenta necesita texto, y ese texto sigue la receta de siempre: UNA
// fuente curada (exporter/familia.md), horneada en el build, cero copy escrito
// en React y nada colgado de un JSON de datos.
//
// Añadir un clon es añadir un bloque a esa fuente. El generador se niega a
// hornear una ficha coja, un estado o un color fuera de lista, un icono que no
// es de la plantilla, una cifra o una dirección: la puerta va escrita en la
// página y declarada en public-safety, nunca en el copy.
//
//   node scripts/build-copia-familia.mjs             → regenera src/lib/copia-familia.ts
//   node scripts/build-copia-familia.mjs --comprobar → no escribe; sale 1 si está desfasado

import { readFileSync, writeFileSync } from 'node:fs'

const FAMILIA_MD = new URL('../../exporter/familia.md', import.meta.url)
const DESTINO = new URL('../src/lib/copia-familia.ts', import.meta.url)

const RE_CABECERA = /^###\s+([a-z0-9-]+)\s*$/
const RE_CAMPO = /^([a-z]+(?:_[a-z]+)?(?:_\d+)?):\s*(.+?)\s*$/

const CAMPOS_TEXTO = ['es_titulo', 'es_texto', 'en_titulo', 'en_texto']
const CAMPOS_CLON = ['icono', 'color', 'estado', 'es_nombre', 'es_para', 'es_texto', 'en_nombre', 'en_para', 'en_texto']

export const ESTADOS = ['naciendo', 'ensayo', 'en-uso']
export const COLORES = ['primary', 'info', 'success', 'warning']
export const TEXTOS_EXIGIDOS = ['intro', 'puerta', 'puerta-boton', 'separados', 'siguientes', 'salto-privado', 'salto-publico', 'salto-demo', 'salto-sin-publico', ...ESTADOS.map(e => `estado-${e}`)]
export const PUNTOS_MIN = 2
export const PUNTOS_MAX = 5

// Lo que no puede salir en una web pública desde este fichero.
const RE_DIRECCION = /https?:\/\/|\bwww\.|\.ts\.net|\b\d{1,3}(?:\.\d{1,3}){3}\b|@[a-z0-9-]+\.[a-z]/i
const RE_CIFRA = /\d/
const RE_PROMESA = /\b(ahorr\w*|garant\w*|certific\w+|guarantee\w*|saving\w*)\b/i

export function parsear(md) {
  const bloques = {}
  let actual = null

  for (const linea of md.split('\n')) {
    const cab = RE_CABECERA.exec(linea)

    if (cab) {
      actual = bloques[cab[1]] = {}
      continue
    }

    if (!actual) continue
    const campo = RE_CAMPO.exec(linea)

    if (campo) actual[campo[1]] = campo[2]
  }

  return bloques
}

const puntos = (bloque, lang) =>
  Object.keys(bloque)
    .filter(c => c.startsWith(`${lang}_punto_`))
    .sort((a, b) => Number(a.split('_')[2]) - Number(b.split('_')[2]))
    .map(c => bloque[c])

export function generar(md = readFileSync(FAMILIA_MD, 'utf8')) {
  const bloques = parsear(md)
  const avisos = []

  // Los valores para humanos: ni direcciones, ni cifras, ni promesas.
  for (const [clave, bloque] of Object.entries(bloques)) {
    for (const [campo, valor] of Object.entries(bloque)) {
      if (!/^(es|en)_/.test(campo)) continue
      if (RE_DIRECCION.test(valor)) avisos.push(`«${clave}» · ${campo}: lleva una dirección`)
      if (RE_CIFRA.test(valor)) avisos.push(`«${clave}» · ${campo}: lleva una cifra`)
      if (RE_PROMESA.test(valor)) avisos.push(`«${clave}» · ${campo}: promete un resultado`)
    }
  }

  const textos = {}

  for (const clave of TEXTOS_EXIGIDOS) {
    const bloque = bloques[clave]
    const faltan = CAMPOS_TEXTO.filter(c => !bloque?.[c])

    if (faltan.length) avisos.push(`texto «${clave}»: faltan ${faltan.join(', ')}`)
    else textos[clave] = Object.fromEntries(CAMPOS_TEXTO.map(c => [c, bloque[c]]))
  }

  const orden = (bloques.familia?.orden ?? '').split(',').map(c => c.trim()).filter(Boolean)

  if (!orden.length) avisos.push('bloque «familia»: falta `orden` o está vacío')
  if (new Set(orden).size !== orden.length) avisos.push('bloque «familia»: `orden` repite un clon')

  const declarados = Object.keys(bloques).filter(c => c.startsWith('clon-')).map(c => c.slice(5))

  for (const clave of declarados) {
    if (!orden.includes(clave)) avisos.push(`clon «${clave}»: tiene ficha pero no está en \`orden\``)
  }

  const fichas = {}

  for (const clave of orden) {
    const bloque = bloques[`clon-${clave}`]

    if (!bloque) {
      avisos.push(`clon «${clave}»: está en \`orden\` pero no tiene bloque \`clon-${clave}\``)
      continue
    }

    const faltan = CAMPOS_CLON.filter(c => !bloque[c])

    if (faltan.length) avisos.push(`clon «${clave}»: faltan ${faltan.join(', ')}`)
    if (bloque.estado && !ESTADOS.includes(bloque.estado)) avisos.push(`clon «${clave}»: estado «${bloque.estado}» fuera de lista (${ESTADOS.join(', ')})`)
    if (bloque.color && !COLORES.includes(bloque.color)) avisos.push(`clon «${clave}»: color «${bloque.color}» fuera de lista (${COLORES.join(', ')})`)
    if (bloque.icono && !/^ri-[a-z0-9-]+$/.test(bloque.icono)) avisos.push(`clon «${clave}»: el icono «${bloque.icono}» no es de la plantilla (ri-*)`)

    const es = puntos(bloque, 'es')
    const en = puntos(bloque, 'en')

    if (es.length !== en.length) avisos.push(`clon «${clave}»: ${es.length} puntos en español y ${en.length} en inglés`)
    if (es.length < PUNTOS_MIN || es.length > PUNTOS_MAX) avisos.push(`clon «${clave}»: lleva ${es.length} puntos (entre ${PUNTOS_MIN} y ${PUNTOS_MAX})`)

    fichas[clave] = {
      ...Object.fromEntries(CAMPOS_CLON.map(c => [c, bloque[c] ?? ''])),
      es_puntos: es,
      en_puntos: en
    }
  }

  const cuerpo =
    '// GENERADO por scripts/build-copia-familia.mjs en cada build. NO EDITAR A MANO.\n' +
    '// Fuente única: exporter/familia.md (el copy público de /clones, en ES y EN).\n' +
    '//\n' +
    '// Viaja con el build a propósito: un texto colgado de un JSON se queda guardado\n' +
    '// hasta 24 h en el navegador de quien ya nos había visitado.\n' +
    `export const FAMILIA_ORDEN: string[] = ${JSON.stringify(orden.filter(c => fichas[c]), null, 2)}\n\n` +
    'export type FichaFamilia = {\n' +
    '  icono: string\n' +
    "  color: 'primary' | 'info' | 'success' | 'warning'\n" +
    "  estado: 'naciendo' | 'ensayo' | 'en-uso'\n" +
    '  es_nombre: string\n  es_para: string\n  es_texto: string\n  es_puntos: string[]\n' +
    '  en_nombre: string\n  en_para: string\n  en_texto: string\n  en_puntos: string[]\n' +
    '}\n\n' +
    `export const FAMILIA_FICHAS = ${JSON.stringify(fichas, null, 2)} as Record<string, FichaFamilia>\n\n` +
    `export const FAMILIA_TEXTOS: Record<string, { es_titulo: string; es_texto: string; en_titulo: string; en_texto: string }> = ${JSON.stringify(textos, null, 2)}\n`

  return { cuerpo, fichas, textos, orden, avisos }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { cuerpo, fichas, avisos } = generar()
  const resumen = `${Object.keys(fichas).length} clones`

  avisos.forEach(a => console.log(`  AVISO copia de la familia · ${a}`))

  if (process.argv.includes('--comprobar')) {
    const actual = (() => {
      try {
        return readFileSync(DESTINO, 'utf8')
      } catch {
        return ''
      }
    })()

    if (actual !== cuerpo || avisos.length) {
      console.log('  FALLO · src/lib/copia-familia.ts no coincide con exporter/familia.md, o la fuente no cumple sus reglas')
      console.log('          arréglalo con: node scripts/build-copia-familia.mjs')
      process.exit(1)
    }

    console.log(`build-copia-familia · ${resumen} · al día`)
  } else if (avisos.length) {
    console.log('  FALLO · exporter/familia.md no cumple sus reglas: no se hornea')
    process.exit(1)
  } else {
    writeFileSync(DESTINO, cuerpo)
    console.log(`build-copia-familia · ${resumen} horneados`)
  }
}
