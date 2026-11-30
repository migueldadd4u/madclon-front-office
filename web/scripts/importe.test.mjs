// T-01 (28/11/2026): /tokens enseñaba «~ 478,325 €». Son unos 478 euros, pero en inglés
// la coma es separador de miles y se lee 478 mil. Los importes de la página van en
// unidades enteras y con el separador del idioma de quien lee.

import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { fmtImporte } from '../src/lib/importe.mjs'

test('un importe con decimales se enseña en unidades enteras, en los dos idiomas', () => {
  assert.equal(fmtImporte(478.325, 'es'), '478')
  assert.equal(fmtImporte(478.325, 'en'), '478')
  assert.equal(fmtImporte(450.263829, 'en'), '450')
})

test('ningún importe menor de mil lleva separador que el otro idioma lea como miles', () => {
  for (const lang of ['es', 'en']) {
    for (const n of [0.4, 9.99, 99.5, 478.325, 999.4]) {
      assert.match(fmtImporte(n, lang), /^\d{1,4}$/, `${n} en ${lang}`)
    }
  }
})

test('el separador de miles es el del idioma', () => {
  assert.equal(fmtImporte(4367.908597720001, 'es'), '4.368')
  assert.equal(fmtImporte(4367.908597720001, 'en'), '4,368')
  assert.equal(fmtImporte(6051.596649799997, 'en'), '6,052')
  assert.equal(fmtImporte(1234567.2, 'es'), '1.234.567')
})

test('sin dato no inventa un cero', () => {
  assert.equal(fmtImporte(null, 'es'), '—')
  assert.equal(fmtImporte(undefined, 'en'), '—')
  assert.equal(fmtImporte(Number.NaN, 'es'), '—')
  assert.equal(fmtImporte(-0.2, 'es'), '0')
})

test('un idioma desconocido cae al español, sin romper', () => {
  assert.equal(fmtImporte(4367.9, 'fr'), '4.368')
})

test('/tokens no pinta ningún importe con el formato fijo en español', () => {
  const pagina = readFileSync(fileURLToPath(new URL('../src/app/(dashboard)/tokens/page.tsx', import.meta.url)), 'utf8')

  assert.doesNotMatch(pagina, /fmt\(n\)\} €/, 'el importe grande sigue con fmt')
  assert.doesNotMatch(pagina, /fmt\(o\.amount\)/, 'las observaciones siguen con fmt')
  assert.match(pagina, /fmtImporte\(n, lang\)/)
  assert.match(pagina, /fmtImporte\(o\.amount, lang\)/)
})
