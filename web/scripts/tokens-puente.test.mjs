// T-02 (loop de frontales, 02/12/2026): /tokens pone la cifra de CodexBar (miles de millones) junto al
// registro del clon (cientos de millones). La frase puente tiene que estar en los dos idiomas y salir
// justo detrás de «Mayor registro disponible de 30 días», con la misma condición.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const i18n = readFileSync(new URL('../src/lib/i18n.tsx', import.meta.url), 'utf8')
const pagina = readFileSync(new URL('../src/app/(dashboard)/tokens/page.tsx', import.meta.url), 'utf8')

const entrada = clave => {
  const m = i18n.match(new RegExp(`\\n  ${clave}: \\{([\\s\\S]*?)\\n?  \\},?\\n`)) ?? i18n.match(new RegExp(`\\n  ${clave}: \\{(.*?)\\},\\n`))

  assert.ok(m, `falta ${clave} en i18n.tsx`)
  
return {
    es: m[1].match(/es: '([^']*)'/)?.[1] ?? '',
    en: m[1].match(/en: '([^']*)'/)?.[1] ?? ''
  }
}

test('la frase puente existe en español e inglés y nombra las dos fuentes', () => {
  const p = entrada('consumo_puente')

  for (const texto of [p.es, p.en]) {
    assert.match(texto, /CodexBar/)
    assert.match(texto, /Codex and Claude Code|Codex y Claude Code/)
    assert.doesNotMatch(texto, /\d/, 'sin cifras escritas a mano (eje 7)')
  }

  assert.match(p.es, /registro del clon/)
  assert.match(p.en, /clone register/)
})

test('la etiqueta inglesa dice que la cifra es de 30 días, como la española', () => {
  const m = entrada('consumo_mayor')

  assert.match(m.es, /30 días/)
  assert.match(m.en, /30 days/)
})

test('/tokens enseña la frase puente detrás de la cifra mayor y con la misma condición', () => {
  const iMayor = pagina.indexOf("t('consumo_mayor')")
  const iPuente = pagina.indexOf("t('consumo_puente')")

  assert.ok(iMayor > 0 && iPuente > iMayor, 'consumo_puente tiene que ir detrás de consumo_mayor')
  const tramo = pagina.slice(iMayor, iPuente)

  assert.ok(!tramo.includes('observaciones.map'), 'la frase puente va antes del desglose por fuente')
  assert.match(pagina.slice(iPuente - 120, iPuente), /observaciones\.length > 0 &&/)
})
