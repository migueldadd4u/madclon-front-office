// T-05 (04/12/2026, visto al cerrar T-03): /tokens ya daba sus cifras con el formato
// del idioma de quien lee, pero el resto de las páginas seguían en español también en
// inglés. Esta prueba cubre la PORTADA, que es la que más se mira: el 07/12/2026 la
// portada en inglés enseñaba «161.780.301 tokens», «36,8 M tokens thought»,
// «2726 calls between models» y «a usual pace of 29,8 M» — formato español dentro de
// una frase inglesa. En español nada cambia.
//
// Qué vigila:
//   1. Las cifras que se vieron ese día salen bien en cada idioma (lib/cifras.mjs).
//   2. Ninguna llamada a fmt/fmtCorto de los cinco ficheros de la portada se queda sin
//      idioma, y ningún contador animado recibe el formateador sin idioma.

import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { fmtCifra, fmtCifraCorta } from '../src/lib/cifras.mjs'

// Los cinco ficheros que pintan la portada: la página y los cuatro componentes que
// solo ella usa. Si mañana la portada estrena otro componente con cifras, se añade aquí.
const FICHEROS_PORTADA = [
  'src/app/(dashboard)/page.tsx',
  'src/components/dashboard/EstaNoche.tsx',
  'src/components/dashboard/ClonOpina.tsx',
  'src/components/dashboard/ProgresoDia.tsx',
  'src/components/dashboard/ConsolaClon.tsx'
]

const IDIOMA_VALIDO = /^(lang|'es'|'en')$/

/** Llamadas a fmt()/fmtCorto() con sus argumentos, aunque lleven paréntesis dentro. */
const llamadas = fuente => {
  const encontradas = []
  const re = /\bfmt(?:Corto)?\(/g
  let m

  while ((m = re.exec(fuente)) !== null) {
    const inicio = m.index + m[0].length
    let i = inicio
    let profundidad = 1

    while (i < fuente.length && profundidad > 0) {
      if (fuente[i] === '(') profundidad++
      else if (fuente[i] === ')') profundidad--
      i++
    }

    encontradas.push({
      nombre: m[0].slice(0, -1),
      argumentos: fuente.slice(inicio, i - 1),
      linea: fuente.slice(0, m.index).split('\n').length
    })
  }

  return encontradas
}

/** Último argumento de la lista, partiendo solo por las comas de primer nivel. */
const ultimoArgumento = argumentos => {
  const partes = []
  let actual = ''
  let profundidad = 0

  for (const c of argumentos) {
    if ('([{'.includes(c)) profundidad++
    else if (')]}'.includes(c)) profundidad--
    if (c === ',' && profundidad === 0) {
      partes.push(actual)
      actual = ''
    } else actual += c
  }

  partes.push(actual)

  return partes.at(-1).trim()
}

test('las cifras que enseñaba la portada el 07/12/2026 salen en el formato de cada idioma', () => {
  // StatCard «trabajo de IA en 30 días» y su detalle
  assert.equal(fmtCifra(161_780_301, 'es'), '161.780.301')
  assert.equal(fmtCifra(161_780_301, 'en'), '161,780,301')
  assert.equal(fmtCifraCorta(161_780_301, 'es'), '162 M')
  assert.equal(fmtCifraCorta(161_780_301, 'en'), '162 M')

  // «El clon te cuenta su noche»: tokens pensados y llamadas entre modelos
  assert.equal(fmtCifraCorta(36_800_000, 'es'), '36,8 M')
  assert.equal(fmtCifraCorta(36_800_000, 'en'), '36.8 M')
  assert.equal(fmtCifra(2726, 'es'), '2726')
  assert.equal(fmtCifra(2726, 'en'), '2,726')

  // Progreso del día: el ritmo habitual
  assert.equal(fmtCifraCorta(29_800_000, 'es'), '29,8 M')
  assert.equal(fmtCifraCorta(29_800_000, 'en'), '29.8 M')
})

test('la portada pasa el idioma a todas sus cifras', () => {
  for (const relativo of FICHEROS_PORTADA) {
    const fuente = readFileSync(fileURLToPath(new URL(`../${relativo}`, import.meta.url)), 'utf8')
    const sinIdioma = llamadas(fuente).filter(l => !IDIOMA_VALIDO.test(ultimoArgumento(l.argumentos)))

    assert.deepEqual(
      sinIdioma.map(l => `${relativo}:${l.linea} ${l.nombre}(${l.argumentos})`),
      [],
      'cifras sin idioma'
    )
  }
})

test('ningún contador animado de la portada recibe el formateador sin idioma', () => {
  for (const relativo of FICHEROS_PORTADA) {
    const fuente = readFileSync(fileURLToPath(new URL(`../${relativo}`, import.meta.url)), 'utf8')

    assert.doesNotMatch(fuente, /(countFormat|format)=\{fmt(Corto)?\}/, `${relativo}: contador sin idioma`)
  }
})

test('la guardia ve de verdad una cifra sin idioma', () => {
  const malo = 'const x = fmtCorto(a.b ?? 0)\nconst y = fmt(Math.round(v / 500), lang)\n'
  const sinIdioma = llamadas(malo).filter(l => !IDIOMA_VALIDO.test(ultimoArgumento(l.argumentos)))

  assert.equal(sinIdioma.length, 1)
  assert.equal(sinIdioma[0].argumentos, 'a.b ?? 0')
})
