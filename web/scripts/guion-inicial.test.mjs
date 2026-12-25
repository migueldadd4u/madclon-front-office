// El guion inicial («1, haz clic aquí; 2, haz clic aquí») — orden de MAD del 25/12/2026.
// Sale a quien entra hasta que pulsa «No volver a mostrar». Especificación: sdd/guion-inicial/ (repo del panel privado).
// La prueba en navegador (aparece, avanza al pulsar, recuerda la decisión, móvil y escritorio)
// es el check del gate; aquí va lo que se puede vigilar sin navegador.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

import {
  CLAVE,
  NO_MAS,
  conNumeros,
  debeAbrirSola,
  escribirSesion,
  estadoDelDestino,
  leerSesion,
  numeracion,
  pasoQueExiste
} from '../src/components/guion-inicial/guion-logica.mjs'

const leer = ruta => readFileSync(new URL(`../src/${ruta}`, import.meta.url), 'utf8')

// Las cinco piezas comunes. La misma lista, con las mismas huellas, está en la prueba de los
// otros dos frontales (escaparate, panel y Clon-Admin): si cambia una pieza, cambia en los tres.
const COMUNES = {
  'guion-logica.mjs': 'd99ae0e49495794c1f340a5d4b330d72ff82b7d58e45a4252b899fd5cadc1abe',
  'guion-logica.d.mts': '2c8fd16dc4b7548addcf9efeab3f4485ccd263887cd58297d060d153cba0b394',
  'GuionInicial.tsx': '1dbec14c5feb8ff6e72a5b82820c74ee0f551858dd16b6115e772fcede10871b',
  'GuionInicial.module.css': '8a6ca82ef198d3bb316ce7d63afc4d620474426346929a03afc350e948d547d7',
  'VerGuion.tsx': '4cd0da04ce4a7927e9a2bc769dc949daecba7bc8d1b4b17060c2adfab947c79d'
}

test('las piezas comunes del guion son las mismas en los tres frontales', () => {
  for (const [fichero, huella] of Object.entries(COMUNES)) {
    const real = createHash('sha256').update(leer(`components/guion-inicial/${fichero}`)).digest('hex')

    assert.equal(real, huella, `${fichero} ha cambiado: llévalo a los otros dos frontales y pon la huella nueva en las tres pruebas`)
  }
})

test('sale sola hasta que alguien dice «no volver a mostrar»', () => {
  const nueva = { permanente: null, sesionOculta: false, automatizado: false, forzado: false }

  assert.equal(debeAbrirSola(nueva), true, 'a quien llega de nuevas le sale')
  assert.equal(debeAbrirSola({ ...nueva, permanente: 'cualquier otra cosa' }), true, 'solo el valor exacto la apaga')
  assert.equal(debeAbrirSola({ ...nueva, permanente: NO_MAS }), false, '«no volver a mostrar» es para siempre')
  assert.equal(debeAbrirSola({ ...nueva, sesionOculta: true }), false, '«ahora no» la quita en esta visita')
  assert.equal(debeAbrirSola({ ...nueva, automatizado: true }), false, 'no se cruza en las pruebas automáticas')
  assert.equal(debeAbrirSola({ ...nueva, automatizado: true, forzado: true }), true, 'salvo que la prueba la pida')
  assert.equal(debeAbrirSola({ permanente: NO_MAS, sesionOculta: false, automatizado: true, forzado: true }), false, 'forzar no salta el «no volver a mostrar»')
  assert.equal(CLAVE, 'clon-guion-inicial', 'cambiar la clave le devuelve la guía a quien ya la apagó')
})

test('la sesión aguanta cualquier cosa guardada', () => {
  for (const roto of [null, undefined, '', 'no es json', '{"paso":-3}', '{"paso":"2"}', '[]', 'null']) {
    assert.deepEqual(leerSesion(roto), { oculto: false, paso: 0 }, String(roto))
  }

  assert.deepEqual(leerSesion(escribirSesion({ oculto: true, paso: 3 })), { oculto: true, paso: 3 })
})

test('el menú plegado del móvil cuenta como «fuera», no como «ausente»', () => {
  const caja = (left, width = 200, height = 40) => ({ left, right: left + width, width, height })

  assert.equal(estadoDelDestino(null, 375), 'ausente')
  assert.equal(estadoDelDestino(caja(10, 0, 0), 375), 'ausente', 'dentro de un grupo plegado no ocupa sitio')
  assert.equal(estadoDelDestino(caja(-260), 375), 'fuera')
  assert.equal(estadoDelDestino(caja(400), 375), 'fuera')
  assert.equal(estadoDelDestino(caja(12), 375), 'visible')
})

test('los pasos que no existen para quien mira se saltan y no se cuentan', () => {
  // Un invitado del panel: de cinco pasos solo tiene el tercero y el quinto.
  const existe = i => i === 2 || i === 4

  assert.equal(pasoQueExiste(5, 0, 1, existe), 2)
  assert.equal(pasoQueExiste(5, 3, 1, existe), 4)
  assert.equal(pasoQueExiste(5, 5, 1, existe), -1, 'tras el último viene el cierre')
  assert.equal(pasoQueExiste(5, 3, -1, existe), 2)
  assert.equal(pasoQueExiste(5, 1, -1, existe), -1, 'antes del primero no hay nada')
  assert.deepEqual(numeracion(5, 2, existe), { n: 1, total: 2 })
  assert.deepEqual(numeracion(5, 4, existe), { n: 2, total: 2 })
  assert.equal(conNumeros('paso {n} de {total}', 2, 5), 'paso 2 de 5')
})

test('la tarjeta cumple la guía persistent-app-tours', () => {
  const codigo = leer('components/guion-inicial/GuionInicial.tsx')
  const css = leer('components/guion-inicial/GuionInicial.module.css')

  assert.match(codigo, /role='dialog'/, 'es un diálogo con nombre')
  assert.match(codigo, /aria-labelledby=\{idTitulo\}/)
  assert.doesNotMatch(codigo, /aria-modal|<Dialog|<Modal|<Backdrop/, 'no es modal: no tapa ni bloquea la página')
  assert.doesNotMatch(codigo, /autoFocus/, 'no roba el foco al cargar')
  assert.match(codigo, /destino\?\.focus\(\)/, 'al cerrar, el foco vuelve al control señalado')
  assert.match(codigo, /navigator\.webdriver/)
  assert.match(css, /prefers-reduced-motion: reduce/, 'el pulso se apaga con movimiento reducido')
  assert.match(css, /pointer-events: none/, 'el marco no se come el clic')
})

test('el guion está montado, se puede reabrir y sus pasos apuntan a sitios que existen', () => {
  assert.match(leer('app/(dashboard)/layout.tsx'), /<GuionDelSitio \/>/, 'montado en el layout de todas las pantallas')
  assert.match(leer('components/layout/vertical/FooterContent.tsx'), /<VerGuion /, 'el pie lo vuelve a abrir')
  assert.match(leer('components/layout/vertical/NavToggle.tsx'), /data-abre-menu/, 'en móvil, el guion señala el botón del menú')

  const sitio = leer('components/guion-inicial/GuionDelSitio.tsx')
  const menu = leer('components/layout/vertical/VerticalMenu.tsx')
  const rutas = [...sitio.matchAll(/ruta: '(\/[^']*)'/g)].map(m => m[1])

  assert.ok(rutas.length >= 3, `pocos pasos con ruta: ${rutas.join(', ')}`)

  for (const ruta of rutas) {
    assert.ok(menu.includes(`href='${ruta}'`) || menu.includes(`href='${ruta}/'`), `el paso de ${ruta} señala una entrada que ya no está en el menú`)
  }

  // Cada texto del guion existe en los dos idiomas (el tipo lo exige; aquí, que no falte ninguno).
  const i18n = leer('lib/i18n.tsx')

  for (const clave of sitio.match(/guion_[a-z_]+/g) ?? []) {
    assert.match(i18n, new RegExp(`\\n  ${clave}: \\{`), `falta ${clave} en i18n`)
  }
})
