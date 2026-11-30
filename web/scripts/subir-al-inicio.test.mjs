// I-01 del recorrido del 22/11/2026 (acta escaparate-para-quien-decide): en el móvil
// el botón «Volver al principio» flotaba sobre el texto mientras se leía. Arreglo del
// loop de mejora de los frontales (23/11/2026): en pantalla estrecha se aparta mientras
// se baja y vuelve al subir; en escritorio se queda como estaba.
//
// Esta prueba lee el componente y comprueba que las tres piezas del arreglo siguen
// ahí. La prueba de comportamiento (Chromium y WebKit, 390 y 1440 px) quedó en el
// punto vivo loop-mejora-frontales; si alguien cambia el patrón a propósito, que
// actualice esta prueba en el mismo commit.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const fuente = readFileSync(new URL('../src/@core/components/scroll-to-top/index.tsx', import.meta.url), 'utf8')
const codigo = fuente.replace(/\/\/.*$/gm, '')

test('en pantalla estrecha el botón se aparta mientras se lee hacia abajo', () => {
  assert.match(codigo, /useMediaQuery\([^;]*breakpoints\.down\('sm'\)/, 'falta distinguir la pantalla estrecha')
  // Un disparador SIN disableHysteresis: MUI devuelve true mientras el último movimiento fue hacia abajo.
  const disparadores = codigo.match(/useScrollTrigger\(\{[^}]*\}\)/g) || []
  assert.ok(disparadores.some(d => !/disableHysteresis/.test(d)), 'falta el disparador con histéresis (dirección del desplazamiento)')
  assert.match(codigo, /<Zoom in=\{visible\}>/, 'la visibilidad tiene que salir del cálculo, no solo de la distancia')
})

test('el botón no se esconde con el foco dentro ni a quien navega con teclado', () => {
  assert.match(codigo, /onFocus=/)
  assert.match(codigo, /onBlur=/)
  // P02 del gate baja con el teclado hasta el gráfico y pulsa el botón: tiene que estar.
  assert.match(codigo, /addEventListener\('keydown'/)
  assert.match(codigo, /conTeclado\)/)
})

test('respeta la zona segura de la pantalla', () => {
  assert.match(codigo, /env\(safe-area-inset-bottom/)
  assert.match(codigo, /env\(safe-area-inset-right/)
})
