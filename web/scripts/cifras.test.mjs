// T-03 (30/11/2026): /tokens en inglés enseñaba las cifras con formato español
// («909.391.252 tokens», «49,1 M», «655 mil»). Las cifras de la página salen con el
// formato del idioma de quien lee; en español no cambia nada.

import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { fmtCifra, fmtCifraCorta } from '../src/lib/cifras.mjs'

test('en español la salida es la de antes', () => {
  assert.equal(fmtCifra(909391252, 'es'), '909.391.252')
  assert.equal(fmtCifra(28168), '28.168')
  assert.equal(fmtCifra(4368, 'es'), '4368')
  assert.equal(fmtCifraCorta(451208022), '451 M')
  assert.equal(fmtCifraCorta(49_100_000, 'es'), '49,1 M')
  assert.equal(fmtCifraCorta(655_000, 'es'), '655 mil')
  assert.equal(fmtCifraCorta(9_999, 'es'), '9999')
})

test('en inglés el separador de miles, el decimal y el sufijo son los del inglés', () => {
  assert.equal(fmtCifra(909391252, 'en'), '909,391,252')
  assert.equal(fmtCifra(28168, 'en'), '28,168')
  assert.equal(fmtCifraCorta(49_100_000, 'en'), '49.1 M')
  assert.equal(fmtCifraCorta(655_000, 'en'), '655 K')
  assert.equal(fmtCifraCorta(451208022, 'en'), '451 M')
})

test('sin dato, una raya; idioma desconocido o un índice de .map, español', () => {
  for (const lang of ['es', 'en']) {
    assert.equal(fmtCifra(null, lang), '—')
    assert.equal(fmtCifra(Number.NaN, lang), '—')
    assert.equal(fmtCifraCorta(undefined, lang), '—')
  }

  assert.equal(fmtCifra(28168, 'fr'), '28.168')
  assert.equal(fmtCifraCorta(49_100_000, 2), '49,1 M')
})

test('/tokens pasa el idioma a todas sus cifras', () => {
  const ruta = fileURLToPath(new URL('../src/app/(dashboard)/tokens/page.tsx', import.meta.url))
  const fuente = readFileSync(ruta, 'utf8')

  assert.doesNotMatch(fuente, /\bfmt(?:Corto)?\((?![^()]*,\s*lang\))[^()]*\)/, 'una llamada a fmt/fmtCorto sin lang')
  assert.doesNotMatch(fuente, /format=\{fmtCorto\}/, 'un contador sin idioma')
})
