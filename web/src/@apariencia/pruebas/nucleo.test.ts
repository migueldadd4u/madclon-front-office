// Pruebas del maestro. Se siembran con el código: cada frontal comprueba también su copia.
import assert from 'node:assert/strict'
import { test } from 'node:test'

import { contraste, mezclar } from '../color.ts'
import {
  COLORES,
  coloresUsados,
  escribirApariencia,
  hojaDeApariencia,
  ids,
  leerApariencia,
  limpiar,
  moverBloque
} from '../nucleo.ts'
import type { Apariencia, ConfigApariencia } from '../nucleo.ts'
import { ordenarBloques } from '../orden.ts'

const CONFIG: ConfigApariencia = {
  id: 'prueba-apariencia',
  dias: 365,
  casa: { claro: '#5556E7', oscuro: '#96A3FE' },
  menus: ['vertical', 'collapsed', 'horizontal'],
  pie: true
}

const ESQUEMAS = ['claro', 'oscuro'] as const
const AA = 4.5

// Los ofrecidos y una rejilla de colores libres con los extremos.
const PASOS = ['00', '55', 'AA', 'FF']
const LIBRES = PASOS.flatMap(r => PASOS.flatMap(g => PASOS.map(b => `#${r}${g}${b}`)))
const TODOS = [...Object.values(COLORES), ...LIBRES]

test('sin nada elegido no hay hoja: el frontal se queda como estaba', () => {
  assert.equal(hojaDeApariencia({}, CONFIG), '')
  assert.equal(escribirApariencia({}), '')
})

test('todo color elegido se lee como relleno y como texto, en cada estilo y modo', () => {
  for (const estilo of [undefined, ...ids.estilos]) {
    for (const color of TODOS) {
      const usados = coloresUsados({ color, estilo }, CONFIG)

      for (const esquema of ESQUEMAS) {
        const { primario, fondos } = usados[esquema]
        const caso = `${color} · ${estilo ?? 'casa'} · ${esquema}`

        assert.ok(primario, caso)
        assert.ok(contraste(primario.contrastText, primario.main) >= AA, `relleno ${caso} ${primario.main}`)
        assert.ok(contraste(primario.contrastText, primario.dark) >= AA, `relleno al pasar por encima ${caso}`)

        for (const f of [fondos.fondo, fondos.papel]) {
          assert.ok(contraste(primario.main, f) >= AA, `texto ${caso} ${primario.main} sobre ${f}`)
          assert.ok(contraste(primario.main, mezclar(primario.main, f, 0.16)) >= AA, `texto sobre su tinte ${caso}`)
        }
      }
    }
  }
})

test('los textos de cada estilo se leen, también el secundario y los avisos del tema', () => {
  const avisos = { claro: ['#C62828', '#8A5300', '#13637C', '#397014', '#CF0F1F'], oscuro: ['#FF716D', '#FDB528', '#26C6F9', '#72E128', '#FE857B'] }

  for (const estilo of ids.estilos) {
    for (const esquema of ESQUEMAS) {
      const { fondos, tinta } = coloresUsados({ estilo }, CONFIG)[esquema]

      for (const f of [fondos.fondo, fondos.papel, fondos.alterno, fondos.hundido]) {
        assert.ok(contraste(mezclar(tinta, f, 0.7), f) >= AA, `secundario ${estilo} ${esquema} ${f}`)
      }

      for (const f of [fondos.fondo, fondos.papel]) {
        for (const aviso of avisos[esquema]) assert.ok(contraste(aviso, f) >= AA, `${aviso} ${estilo} ${esquema} sobre ${f}: ${contraste(aviso, f).toFixed(2)}`)
      }
    }
  }
})

test('un color de texto o de título ilegible se corrige', () => {
  for (const c of TODOS) {
    const usados = coloresUsados({ colorTexto: c, colorTitulos: c }, CONFIG)

    for (const esquema of ESQUEMAS) {
      const { fondos, tinta, titulos } = usados[esquema]

      for (const f of [fondos.fondo, fondos.papel]) {
        assert.ok(contraste(mezclar(tinta, f, 0.7), f) >= AA, `texto ${c} ${esquema}`)
        assert.ok(contraste(titulos as string, f) >= AA, `título ${c} ${esquema}`)
      }
    }
  }
})

test('un color que ya se lee sale tal cual', () => {
  assert.equal(coloresUsados({ color: '#1A237E' }, CONFIG).claro.primario?.main, '#1A237E')
})

test('lo guardado va y vuelve, codificado o no', () => {
  const a: Apariencia = { color: '#1E88E5', estilo: 'papel', letra: 'serifa', tamano: 115, orden: ['uno', 'dos'], escondidos: ['dos'] }

  assert.deepEqual(leerApariencia(escribirApariencia(a)), a)
  assert.deepEqual(leerApariencia(encodeURIComponent(escribirApariencia(a))), a)
})

test('lo roto, lo ajeno y lo hostil se ignora campo a campo', () => {
  for (const t of [undefined, null, '', '{', 'null', '[]', '"x"', '%E0%A4%A', '{"v":2,"color":"#123456"}', '{"mode":"dark","primaryColor":"#666CFF"}', `{"v":1,"color":"${'#'.repeat(4000)}"}`]) {
    assert.deepEqual(leerApariencia(t), {}, String(t).slice(0, 40))
  }

  const hostil = limpiar({
    color: 'red;}</style><script>',
    estilo: 'constructor',
    letra: '__proto__',
    tamano: 900,
    trazo: 1,
    colorTexto: '#12345',
    orden: ['Mayuscula', 'con espacio', '</style>', 7],
    escondidos: 'todos',
    otra: true
  })

  assert.deepEqual(hostil, {})
  assert.deepEqual(limpiar({ color: '#abcdef', tamano: 100, estilo: 'raro' }), { color: '#ABCDEF' })
})

test('la hoja solo lleva lo elegido y nada que abra la página', () => {
  const todo: Apariencia = {
    color: '#1E88E5', estilo: 'frio', letra: 'mono', tamano: 120, trazo: 'negrita', espaciado: 'amplio',
    colorTexto: '#1A237E', colorTitulos: '#4A148C', cabecera: 'suelta', pie: 'oculto'
  }

  const hoja = hojaDeApariencia(todo, CONFIG)

  assert.doesNotMatch(hoja, /<|url\(|@import|undefined|NaN/)
  assert.equal((hoja.match(/\{/g) ?? []).length, (hoja.match(/\}/g) ?? []).length)
  assert.match(hoja, /font-size:120%/)
  assert.doesNotMatch(hojaDeApariencia({ tamano: 120 }, CONFIG), /primary|background|clon-letra/)
  assert.doesNotMatch(hojaDeApariencia(todo, { ...CONFIG, pie: false }), /footer/)
})

test('los bloques: orden propio, bloque nuevo en su sitio y bloque retirado fuera', () => {
  const casa = ['a', 'b', 'c', 'd']

  assert.deepEqual(ordenarBloques(casa, undefined), casa)
  assert.deepEqual(ordenarBloques(casa, ['d', 'a', 'viejo']), ['d', 'a', 'b', 'c'])
  assert.deepEqual(ordenarBloques(casa, ['c', 'b', 'd']), ['a', 'c', 'b', 'd'])
  assert.deepEqual(moverBloque(casa, 'b', -1), ['b', 'a', 'c', 'd'])
  assert.deepEqual(moverBloque(casa, 'a', -1), casa)
  assert.deepEqual(moverBloque(casa, 'd', 1), casa)
})
