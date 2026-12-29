// Lo que cada frontal comprueba de su copia. Lo llama su prueba con su configuración.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

import type { ConfigApariencia } from '../nucleo.ts'

const COPIA = fileURLToPath(new URL('..', import.meta.url))

const huellasReales = () =>
  Object.fromEntries(
    readdirSync(COPIA, { recursive: true, withFileTypes: true })
      .filter(f => f.isFile() && f.name !== 'huellas.json' && f.name !== '.DS_Store')
      .map(f => join(f.parentPath, f.name))
      .map(ruta => [relative(COPIA, ruta), createHash('sha256').update(readFileSync(ruta)).digest('hex')])
  )

export function probarFrontal(config: ConfigApariencia, cookieDeAjustes: string) {
  test('apariencia: la copia es la del maestro, sin retoques', () => {
    assert.deepEqual(huellasReales(), JSON.parse(readFileSync(join(COPIA, 'huellas.json'), 'utf8')))
  })

  test('apariencia: la configuración de este frontal vale', () => {
    assert.match(config.id, /^[a-z][a-z0-9-]+$/)
    assert.notEqual(config.id, cookieDeAjustes)
    assert.ok(config.dias >= 1 && config.dias <= 400)
    assert.ok(config.menus.length > 0)
    for (const color of Object.values(config.casa)) assert.match(color, /^#[0-9A-F]{6}$/)
  })
}
