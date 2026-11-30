// E-01 (acta del 22/11/2026): /eficiencia se contradecía sobre la fecha de la línea base.
// La entradilla decía que la fecha «no viene en los datos de hoy» (leía tokens.json) y el
// comparador rotulaba «antes 26/07» (leía serie.json). Esta prueba fija que las dos piezas
// beben de la misma fecha y que la página no vuelve a leer la fuente que falta.

import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { fechaCorta, fechaLarga, fechaLineaBase } from '../src/lib/linea-base.mjs'

const leer = ruta => readFileSync(new URL(ruta, import.meta.url), 'utf8')

test('manda serie.json; tokens.json solo de respaldo', () => {
  assert.equal(fechaLineaBase({}, { linea_base: { congelada: '2026-07-26' } }), '2026-07-26')
  assert.equal(
    fechaLineaBase({ linea_base_fecha: '2026-07-01' }, { linea_base: { congelada: '2026-07-26' } }),
    '2026-07-26'
  )
  assert.equal(fechaLineaBase({ linea_base_fecha: '2026-07-01' }, { linea_base: {} }), '2026-07-01')
  assert.equal(fechaLineaBase({}, { linea_base: { congelada: 'ayer' } }), null)
  assert.equal(fechaLineaBase(null, null), null)
})

test('formato de calendario, sin pasar por Date (no se corre un día al oeste de UTC)', () => {
  assert.equal(fechaCorta('2026-07-26'), '26/07')
  assert.equal(fechaLarga('2026-07-26'), '26/07/2026')
  assert.equal(fechaCorta(null), '')
  assert.equal(fechaLarga('26/07'), '')
  assert.doesNotMatch(leer('../src/lib/linea-base.mjs'), /new Date|Date\.parse/)
})

test('con los datos publicados, la entradilla tiene fecha (el caso del acta)', () => {
  const tokens = JSON.parse(leer('../public/data/tokens.json'))
  const serie = JSON.parse(leer('../public/data/serie.json'))

  // Cuando serie.json trae la línea base, la página no puede caer al texto «sin fecha».
  if (serie.linea_base?.congelada) assert.notEqual(fechaLineaBase(tokens, serie), null)
})

test('entradilla y comparador usan la misma fuente, no cada uno la suya', () => {
  const pagina = leer('../src/app/(dashboard)/eficiencia/page.tsx')
  const comparador = leer('../src/components/dashboard/AntesDespues.tsx')

  assert.match(pagina, /fechaLineaBase\(tokens, serie\)/)
  assert.match(pagina, /<AntesDespues serie=\{serie\} fechaBase=\{fechaBase\} \/>/)
  assert.doesNotMatch(pagina, /tokens\.linea_base_fecha/)
  assert.doesNotMatch(comparador, /linea_base\?\.congelada/)
})
