// Guardias de la fuente de /clones (exporter/familia.md, 25/12/2026).
//
// La página presenta en una web pública clones hechos para otros cargos. Lo que impide
// que una ficha salga coja, sin traducir, con un estado inventado, con una dirección,
// una cifra o una promesa es el generador. Cada regla se prueba inyectando su defecto
// sobre la fuente real.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { generar } from './build-copia-familia.mjs'

const FUENTE = readFileSync(new URL('../../exporter/familia.md', import.meta.url), 'utf8')

/** Sustituye la primera aparición exacta; si no está, la prueba no mide nada y lo dice. */
const cambia = (viejo, nuevo) => {
  assert.ok(FUENTE.includes(viejo), `la fuente ya no contiene «${viejo.slice(0, 50)}»: actualiza esta prueba`)

  return FUENTE.replace(viejo, nuevo)
}

const avisa = (md, trozo) => {
  const { avisos } = generar(md)

  assert.ok(avisos.some(a => a.includes(trozo)), `debía avisar «${trozo}» y avisó: ${JSON.stringify(avisos)}`)
}

test('la fuente real cumple sus reglas y lo horneado es lo que dice', () => {
  const { avisos, orden, fichas, cuerpo } = generar(FUENTE)

  assert.deepEqual(avisos, [])
  assert.deepEqual(orden, Object.keys(fichas))
  assert.ok(orden.length >= 3)
  assert.equal(readFileSync(new URL('../src/lib/copia-familia.ts', import.meta.url), 'utf8'), cuerpo, 'regenera con node scripts/build-copia-familia.mjs')
})

test('un clon nuevo entra con solo añadir su bloque y su clave al orden', () => {
  const bloque = FUENTE.slice(FUENTE.indexOf('### clon-secretaria'), FUENTE.indexOf('### clon-ayuntamiento')).replace('### clon-secretaria', '### clon-rectorado')
  const { avisos, orden, fichas } = generar(cambia('orden: alcaldia, secretaria, ayuntamiento', 'orden: alcaldia, secretaria, ayuntamiento, rectorado') + '\n' + bloque)

  assert.deepEqual(avisos, [])
  assert.deepEqual(orden, ['alcaldia', 'secretaria', 'ayuntamiento', 'rectorado'])
  assert.equal(fichas.rectorado.es_puntos.length, fichas.secretaria.es_puntos.length)
})

test('una ficha coja, huérfana o sin bloque no se hornea', () => {
  avisa(cambia('es_para: Para quien gobierna un ayuntamiento\n', ''), 'faltan es_para')
  avisa(cambia('orden: alcaldia, secretaria, ayuntamiento', 'orden: alcaldia, ayuntamiento'), 'no está en `orden`')
  avisa(cambia('orden: alcaldia, secretaria, ayuntamiento', 'orden: alcaldia, secretaria, ayuntamiento, rectorado'), 'no tiene bloque')
  avisa(cambia('en_punto_4: Deadlines and public employment\n', ''), 'puntos en español')
})

test('estado, color e icono salen de sus listas', () => {
  avisa(cambia('estado: ensayo', 'estado: produccion'), 'fuera de lista')
  avisa(cambia('color: primary', 'color: #ff0000'), 'fuera de lista')
  avisa(cambia('icono: ri-government-line', 'icono: mdi-city'), 'no es de la plantilla')
})

test('ni direcciones, ni cifras, ni promesas en el copy', () => {
  avisa(cambia('decide quien gobierna.', 'decide quien gobierna. Entra en https://ejemplo.invalid/'), 'lleva una dirección')
  avisa(cambia('decide quien gobierna.', 'decide quien gobierna en 8447.'), 'lleva una cifra')
  avisa(cambia('decide quien gobierna.', 'decide quien gobierna, con ahorro de tiempo.'), 'promete un resultado')
})

test('sin los textos de la página o de un estado no se hornea', () => {
  avisa(cambia('### puerta\n', '### puerta-vieja\n'), 'texto «puerta»')
  avisa(cambia('### estado-naciendo\n', '### estado-otro\n'), 'texto «estado-naciendo»')
})
