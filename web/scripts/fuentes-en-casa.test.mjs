// El build no puede depender de Google: con next/font/google, si la descarga falla, el deploy sale en rojo
// (5 veces en diciembre de 2026). Esta prueba impide que vuelva a entrar.
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const SRC = fileURLToPath(new URL('../src', import.meta.url))

const ficheros = readdirSync(SRC, { recursive: true, withFileTypes: true })
  .filter(e => e.isFile() && /\.(?:[cm]?[jt]sx?|css)$/.test(e.name))
  .map(e => join(e.parentPath, e.name))

test('ningún fichero de src pide fuentes a Google', () => {
  const culpables = ficheros.filter(f =>
    /from ['"]next\/font\/google|fonts\.(?:googleapis|gstatic)\.com/.test(readFileSync(f, 'utf8'))
  )

  assert.ok(ficheros.length > 50, 'no se han encontrado los fuentes')
  assert.deepEqual(culpables, [])
})

test('Inter está en el repo, con su licencia', () => {
  for (const f of ['inter-latin.woff2', 'inter-latin-ext.woff2']) {
    assert.equal(readFileSync(join(SRC, 'assets/fuentes/inter', f)).subarray(0, 4).toString('latin1'), 'wOF2')
  }

  assert.ok(existsSync(join(SRC, 'assets/fuentes/inter/OFL.txt')))
})
