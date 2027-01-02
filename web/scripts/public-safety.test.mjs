import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import {
  APP_PINNED_ASSET_FILES,
  PUBLIC_DATA_FILES,
  PUBLIC_PINNED_ASSET_FILES,
  PUBLIC_SCHEMA,
  SALIDA_NAVEGABLE_DECLARADA,
  SALIDA_PUERTA_CLONES,
  SALIDAS_FRONTALES_CLONES,
  SALIDAS_NAVEGABLES_DECLARADAS,
  auditOutputTree,
  auditPublicAssetTree,
  auditPublicDataDirectory,
  auditRuntimeSource,
  auditServiceWorkerSource,
  cargarTerminosVetados,
  validatePublicDocument
} from './public-safety.mjs'

const SAFE_DOCUMENTS = {
  'manifest.json': { schema: PUBLIC_SCHEMA, generated_at: '2026-08-02T22:00:00Z' },
  'overview.json': { schema: PUBLIC_SCHEMA, status: 'withheld' },
  'clones.json': { schema: PUBLIC_SCHEMA, status: 'withheld' },
  'tokens.json': { schema: PUBLIC_SCHEMA, status: 'withheld' },
  'serie.json': { schema: PUBLIC_SCHEMA, status: 'withheld', points: [] },
  'pulso.json': { schema: PUBLIC_SCHEMA, status: 'withheld' }
}

// Sólo conserva la forma mínima de los seis formatos encontrados, nunca sus valores.
// (Las formas legadas saneadas ahora son superficie aprobada: ver test de proyección.)

const SAFE_SW = `
const DIA_MS = 24 * 60 * 60 * 1000
if (req.method !== 'GET') return
const url = new URL(req.url)
if (url.origin !== self.location.origin) return
if (esDatos(url.pathname)) {
  const fecha = Number(guardada.headers.get('sw-fecha'))
  if (guardada && fecha && Date.now() - fecha < DIA_MS) return guardada
  return
}
await caches.delete(vieja)
`

const SAFETY_CLI = fileURLToPath(new URL('./public-safety.mjs', import.meta.url))

const FIXTURE_PUBLIC_ASSETS = {
  'identidad/avatar.png': 'fixture-identidad-avatar',
  'identidad/retrato.png': 'fixture-identidad-retrato',
  'images/avatars/1.png': 'fixture-avatar',
  'images/hero-ambiental.png': 'fixture-hero',
  'images/logo-192.png': 'fixture-logo-192',
  'images/logo-512.png': 'fixture-logo-512',
  'images/noche-ambiental.png': 'fixture-noche',
  'images/og-madclon.png': 'fixture-og',
  'manifest.webmanifest': '{}',
  'media/README.md': 'fixture-media-readme',
  'media/hero-loop.mp4': 'fixture-hero-mp4',
  'media/hero-loop.webm': 'fixture-hero-webm',
  'media/manifest.json': '{"hero":true,"noche":true}',
  'media/noche-loop.mp4': 'fixture-noche-mp4',
  'media/noche-loop.webm': 'fixture-noche-webm',
  'sw.js': SAFE_SW
}

const FIXTURE_APP_ASSETS = {
  'src/app/apple-icon.png': { output: 'apple-icon.png', content: 'fixture-apple-icon' },
  'src/app/favicon.ico': { output: 'favicon.ico', content: 'fixture-favicon' },
  'src/app/icon.svg': { output: 'icon.svg', content: '<svg></svg>' }
}

function metadata(content, output) {
  return {
    ...(output ? { output } : {}),
    size: Buffer.byteLength(content),
    sha256: createHash('sha256').update(content).digest('hex')
  }
}

function writeFixtureFile(root, name, content) {
  const path = join(root, name)

  mkdirSync(join(path, '..'), { recursive: true })
  writeFileSync(path, content)
}

function withFixture(fn) {
  const root = mkdtempSync(join(tmpdir(), 'public-safety-test-'))

  try {
    assert.deepEqual(Object.keys(FIXTURE_PUBLIC_ASSETS).sort(), [...PUBLIC_PINNED_ASSET_FILES].sort())
    assert.deepEqual(Object.keys(FIXTURE_APP_ASSETS).sort(), [...APP_PINNED_ASSET_FILES].sort())

    for (const [name, content] of Object.entries(FIXTURE_PUBLIC_ASSETS)) {
      writeFixtureFile(join(root, 'public'), name, content)
      writeFixtureFile(join(root, 'out'), name, content)
    }

    for (const [name, asset] of Object.entries(FIXTURE_APP_ASSETS)) {
      writeFixtureFile(root, name, asset.content)
      writeFixtureFile(join(root, 'out'), asset.output, asset.content)
    }

    mkdirSync(join(root, 'scripts'), { recursive: true })
    writeFileSync(
      join(root, 'scripts', 'public-assets-v1.json'),
      JSON.stringify({
        schema: 'madclon.public-assets.v1',
        assets: Object.fromEntries(
          Object.entries(FIXTURE_PUBLIC_ASSETS).map(([name, content]) => [name, metadata(content)])
        ),
        app_assets: Object.fromEntries(
          Object.entries(FIXTURE_APP_ASSETS).map(([name, asset]) => [name, metadata(asset.content, asset.output)])
        )
      })
    )

    return fn(root)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
}

function writeDocuments(directory, documents) {
  mkdirSync(directory, { recursive: true })

  for (const [name, value] of Object.entries(documents)) {
    writeFileSync(join(directory, name), `${JSON.stringify(value)}\n`)
  }
}

test('la allowlist acepta únicamente los seis documentos mínimos retenidos', () => {
  for (const name of PUBLIC_DATA_FILES) {
    assert.deepEqual(validatePublicDocument(name, SAFE_DOCUMENTS[name]), [], name)
  }
})

test('la proyección legada saneada pasa; la incompleta o sensible queda bloqueada', () => {
  const saneada = {
    'manifest.json': { generado: 'redacted', version: 1 },
    'overview.json': { gtd: {}, personas: {}, automejora: {}, crons: [] },
    'clones.json': { clones: [], integraciones: [] },
    'tokens.json': { contador: {}, kpis: {}, intervenciones: [] },
    'serie.json': { serie: [], linea_base: {} },
    'pulso.json': {
      clone: 'clonmadv3',
      asOf: '2026-08-03T00:00:00Z',
      indicators: [
        {
          id: 'tokens-consumidos-total',
          label: 'Tokens',
          value: 1,
          unit: 'tokens',
          asOf: '2026-08-03',
          source: 'front-office',
          monotonic: true
        }
      ]
    }
  }

  for (const name of PUBLIC_DATA_FILES) {
    assert.deepEqual(validatePublicDocument(name, saneada[name]), [], `${name} saneado debía pasar`)
  }

  // Forma incompleta: falta una pieza estructural mínima
  const incompleto = validatePublicDocument('overview.json', { gtd: {} })

  assert.ok(incompleto.some(item => item.code === 'PUBLIC_DATA_LEGACY_SHAPE_INVALID'))

  // Contenido sensible: bloquea aunque la forma sea correcta
  const conEmail = validatePublicDocument(
    'clones.json',
    { clones: [], integraciones: [] },
    '{"clones":[],"integraciones":[],"contacto":"persona@example.com"}'
  )

  assert.ok(conEmail.some(item => item.code === 'PUBLIC_DATA_SENSITIVE_CONTENT'))

  const conRuta = validatePublicDocument(
    'tokens.json',
    { contador: {}, kpis: {}, intervenciones: [] },
    '{"contador":{},"kpis":{},"intervenciones":[],"origen":"/Users/alguien/secreto"}'
  )

  assert.ok(conRuta.some(item => item.code === 'PUBLIC_DATA_SENSITIVE_CONTENT'))

  // Una cifra de tokens de 9 dígitos NUNCA dispara el tripwire de teléfono
  const cifraTokens = validatePublicDocument(
    'tokens.json',
    { contador: {}, kpis: {}, intervenciones: [] },
    '{"contador":{"total":776511939},"kpis":{},"intervenciones":[]}'
  )

  assert.deepEqual(cifraTokens, [])
})

test('serie.json con ventana: récords y medias pasan, y el escáner también mira dentro de ellos', () => {
  const serie = {
    serie: [{ fecha: '2026-11-01', contexto: { tokens: 62444945 } }],
    linea_base: {},
    intervenciones_raw: [],
    records: { tokens: { valor: 75516064, fecha: '2026-07-26' } },
    medias: { tokens: 27478989.282828283, tokens_previos: null },
    ventana_dias: 60,
    desde_total: '2026-07-26'
  }

  assert.deepEqual(validatePublicDocument('serie.json', serie), [])

  const conEmail = { ...serie, records: { tokens: { valor: 1, fecha: 'persona@example.com' } } }

  assert.ok(validatePublicDocument('serie.json', conEmail).some(item => item.code === 'PUBLIC_DATA_SENSITIVE_CONTENT'))
})

test('la allowlist rechaza contenido semántico añadido aunque use el schema correcto', () => {
  const extra = validatePublicDocument('tokens.json', {
    schema: PUBLIC_SCHEMA,
    status: 'withheld',
    detail: 'redacted'
  })

  const series = validatePublicDocument('serie.json', {
    schema: PUBLIC_SCHEMA,
    status: 'withheld',
    points: [{ redacted: true }]
  })

  assert.ok(extra.some(item => item.code === 'PUBLIC_FIELD_NOT_ALLOWLISTED'))
  assert.ok(series.some(item => item.code === 'PUBLIC_SERIES_MUST_BE_EMPTY'))
})

test('el timestamp exige una fecha UTC real', () => {
  const findings = validatePublicDocument('manifest.json', {
    schema: PUBLIC_SCHEMA,
    generated_at: '2026-99-99T99:99:99Z'
  })

  assert.ok(findings.some(item => item.code === 'PUBLIC_TIMESTAMP_NOT_UTC_ISO8601'))

  const future = validatePublicDocument('manifest.json', {
    schema: PUBLIC_SCHEMA,
    generated_at: '9999-01-01T00:00:00Z'
  })

  assert.ok(future.some(item => item.code === 'PUBLIC_TIMESTAMP_NOT_UTC_ISO8601'))
})

test('el JSON público exige una única representación canónica y no hace eco', () => {
  withFixture(root => {
    const data = join(root, 'data')
    const canary = 'PRIVATE_CANARY_DUPLICATE_KEY_6f91'

    writeDocuments(data, SAFE_DOCUMENTS)
    writeFileSync(
      join(data, 'tokens.json'),
      `{"schema":"${PUBLIC_SCHEMA}","status":"${canary}","status":"withheld"}\n`
    )
    const findings = auditPublicDataDirectory(data)
    const transcript = findings.map(item => `${item.file}:${item.code}:${item.area}`).join('\n')

    assert.ok(findings.some(item => item.code === 'PUBLIC_DATA_NON_CANONICAL_JSON'))
    assert.equal(transcript.includes(canary), false)
  })
})

test('el directorio público es exacto: seis nombres y ningún adjunto', () => {
  withFixture(root => {
    const data = join(root, 'data')

    writeDocuments(data, SAFE_DOCUMENTS)
    assert.deepEqual(auditPublicDataDirectory(data), [])
    writeFileSync(join(data, 'extra.json'), '{}')
    assert.ok(auditPublicDataDirectory(data).some(item => item.code === 'PUBLIC_DATA_ENTRY_NOT_ALLOWLISTED'))
  })
})

test('la raíz pública rechaza activos arbitrarios sin hacer eco del nombre', () => {
  withFixture(webRoot => {
    const publicRoot = join(webRoot, 'public')
    const canary = 'PRIVATE_FILENAME_CANARY_8b4e.txt'

    writeDocuments(join(publicRoot, 'data'), SAFE_DOCUMENTS)
    writeFileSync(join(publicRoot, canary), 'contenido privado')
    const findings = auditPublicAssetTree(webRoot)
    const transcript = findings.map(item => `${item.file}:${item.code}:${item.area}`).join('\n')

    assert.ok(findings.some(item => item.code === 'PUBLIC_ASSET_NOT_ALLOWLISTED'))
    assert.equal(transcript.includes(canary), false)
  })
})

test('un hash no convierte un raster heredado en activo público aprobado', () => {
  withFixture(webRoot => {
    const manifestPath = join(webRoot, 'scripts', 'public-assets-v1.json')
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))

    manifest.assets['images/metrics.png'] = metadata('private-raster-with-valid-hash')
    writeFileSync(manifestPath, JSON.stringify(manifest))
    writeFixtureFile(join(webRoot, 'public'), 'images/metrics.png', 'private-raster-with-valid-hash')

    const findings = auditPublicAssetTree(webRoot)

    assert.ok(findings.some(item => item.code === 'PUBLIC_ASSET_MANIFEST_INVALID'))
    assert.equal(findings.some(item => item.file.includes('metrics')), false)
  })
})

test('no-eco: un canario en JSON inválido nunca aparece en stdout ni stderr', () => {
  withFixture(webRoot => {
    const canary = 'PRIVATE_CANARY_DO_NOT_ECHO_7f2d9c'

    writeDocuments(join(webRoot, 'public', 'data'), SAFE_DOCUMENTS)
    writeFileSync(join(webRoot, 'public', 'data', 'tokens.json'), `{"sensitive":"${canary}"`)
    const result = spawnSync(process.execPath, [SAFETY_CLI, '--source'], {
      cwd: webRoot,
      encoding: 'utf8'
    })

    const transcript = `${result.stdout}${result.stderr}`

    assert.equal(result.status, 1)
    assert.equal(result.stdout, '')
    assert.equal(
      result.stderr,
      'PUBLIC SAFETY BLOQUEADO · source · 1 hallazgos\n' +
        '  - data/tokens.json: PUBLIC_DATA_INVALID_JSON [file]\n'
    )
    assert.equal(transcript.includes(canary), false)
  })
})

test('la superficie runtime permite GET relativo al mismo origen', () => {
  const source = "fetch(`${BASE}/data/${name}.json`).then(r => r.json())"

  assert.deepEqual(auditRuntimeSource(source, 'src/lib/data.ts'), [])
})

test('la superficie runtime bloquea APIs, mutaciones y orígenes externos', () => {
  const cases = [
    ['', 'src/app/api/private/route.ts', 'RUNTIME_API_ROUTE_FORBIDDEN'],
    ['', 'src/app/route.ts', 'RUNTIME_API_ROUTE_FORBIDDEN'],
    ['', 'proxy.ts', 'RUNTIME_MIDDLEWARE_FORBIDDEN'],
    ["'use server'\nexport async function save() {}", 'src/app/action.ts', 'RUNTIME_SERVER_ACTION_FORBIDDEN'],
    ['export const DELETE = () => {}', 'src/app/delete.ts', 'RUNTIME_MUTATING_HANDLER_FORBIDDEN'],
    ["fetch('/x', { method: 'POST' })", 'src/lib/post.ts', 'RUNTIME_MUTATING_METHOD_FORBIDDEN'],
    ["fetch('/x', { method })", 'src/lib/dynamic-method.ts', 'RUNTIME_MUTATING_METHOD_FORBIDDEN'],
    ["fetch('https://example.invalid/x')", 'src/lib/external.ts', 'RUNTIME_FETCH_TARGET_NOT_ALLOWLISTED'],
    ['fetch(target)', 'src/lib/dynamic.ts', 'RUNTIME_FETCH_TARGET_NOT_ALLOWLISTED'],
    ["new WebSocket('wss://example.invalid')", 'src/lib/socket.ts', 'RUNTIME_EGRESS_CLIENT_FORBIDDEN'],
    ["<a href='https://example.invalid'>x</a>", 'src/app/link.tsx', 'RUNTIME_EXTERNAL_SUBRESOURCE_FORBIDDEN'],
    ["window.location='https://example.invalid'", 'src/lib/location.ts', 'RUNTIME_EXTERNAL_SUBRESOURCE_FORBIDDEN']
  ]

  for (const [source, file, code] of cases) {
    assert.ok(auditRuntimeSource(source, file).some(item => item.code === code), `${file} debía emitir ${code}`)
  }
})

test('la salida navegable declarada pasa SOLO en su fichero, con su destino y como href', () => {
  const { fichero, destino } = SALIDA_NAVEGABLE_DECLARADA
  const enlace = `<a href='${destino}' rel='noreferrer'>{buildStamp}</a>`

  // La declarada, en su sitio: pasa.
  assert.deepEqual(auditRuntimeSource(enlace, fichero), [])

  // Lo que NO puede colarse detrás de la declaración.
  const rechazos = [
    [enlace, 'src/app/otro.tsx', 'el mismo enlace en otro fichero'],
    [`<a href='https://otro.invalid/'>x</a>`, fichero, 'otro destino en el fichero declarado'],
    [`<img src='${destino}' />`, fichero, 'el destino declarado usado como src'],
    [`window.location='${destino}'`, fichero, 'el destino declarado por location'],
    [`<a href='${destino}/../otra'>x</a>`, fichero, 'el destino declarado con cola']
  ]

  for (const [source, file, motivo] of rechazos) {
    assert.ok(
      auditRuntimeSource(source, file).some(item => item.code === 'RUNTIME_EXTERNAL_SUBRESOURCE_FORBIDDEN'),
      `debía bloquear: ${motivo}`
    )
  }
})

test('ninguna salida declarada sale por http sin cifrar', () => {
  for (const { fichero, destino } of SALIDAS_NAVEGABLES_DECLARADAS) {
    assert.match(destino, /^https:\/\//, `${fichero} → ${destino}`)
  }

  // Y el sello real lleva la suya: sin esto, la declaración podría no usarla nadie.
  const { fichero, destino } = SALIDA_NAVEGABLE_DECLARADA
  const sello = readFileSync(new URL(`../${fichero}`, import.meta.url), 'utf8')

  assert.ok(sello.includes(`href='${destino}'`))
  assert.deepEqual(auditRuntimeSource(sello, fichero), [])
})

test('la puerta de los clones pasa SOLO en /clones, con su destino exacto y como href', () => {
  const { fichero, destino } = SALIDA_PUERTA_CLONES

  assert.equal(fichero, 'src/app/(dashboard)/clones/page.tsx')
  assert.deepEqual(auditRuntimeSource(`<a href='${destino}' rel='noreferrer'>x</a>`, fichero), [])

  // La página real no lleva ninguna otra salida.
  assert.deepEqual(auditRuntimeSource(readFileSync(new URL(`../${fichero}`, import.meta.url), 'utf8'), fichero), [])

  const rechazos = [
    [`<a href='${destino}'>x</a>`, 'src/app/(dashboard)/flota/page.tsx', 'la puerta de los clones en otra página'],
    [`<a href='${destino.replace(':8452', ':8460')}'>x</a>`, fichero, 'un puerto que nadie ha declarado'],
    [`<a href='${destino}entrar'>x</a>`, fichero, 'la puerta con cola'],
    [`<iframe src='${destino}' />`, fichero, 'la puerta incrustada'],
    [`<a href='${SALIDA_NAVEGABLE_DECLARADA.destino}'>x</a>`, fichero, 'la puerta del panel de MAD en /clones']
  ]

  for (const [source, file, motivo] of rechazos) {
    assert.ok(
      auditRuntimeSource(source, file).some(item => item.code === 'RUNTIME_EXTERNAL_SUBRESOURCE_FORBIDDEN'),
      `debía bloquear: ${motivo}`
    )
  }
})

test('los frontales de cada clon: siete salidas, solo en /clones y con su destino exacto', () => {
  const fichero = SALIDA_PUERTA_CLONES.fichero

  assert.deepEqual(
    SALIDAS_FRONTALES_CLONES.map(salida => `${salida.clon}/${salida.frontal}`),
    ['alcaldia/privado', 'alcaldia/publico', 'secretaria/privado', 'secretaria/publico', 'ayuntamiento/privado', 'ayuntamiento/publico', 'ayuntamiento/demo']
  )

  for (const { destino } of SALIDAS_FRONTALES_CLONES) {
    // La raíz del frontal o, en un único caso declarado, su pantalla de la demo guiada.
    assert.match(destino, /^https:\/\/macstudio-de-clon\.tail89283c\.ts\.net:\d{4,5}\/(demo)?$/)
    assert.deepEqual(auditRuntimeSource(`<Salto href='${destino}' />`, fichero), [])

    for (const [source, file, motivo] of [
      [`<a href='${destino}'>x</a>`, 'src/app/(dashboard)/flota/page.tsx', 'en otra página'],
      [`<a href='${destino}accesos'>x</a>`, fichero, 'con cola'],
      [`<iframe src='${destino}' />`, fichero, 'incrustado'],
      [`fetch('${destino}api/salud')`, fichero, 'consultado desde la web pública']
    ]) {
      assert.ok(auditRuntimeSource(source, file).length > 0, `debía bloquear ${destino} ${motivo}`)
    }
  }
})

test('las salidas del aviso legal son tres, exactas, y solo valen en el aviso legal', () => {
  const aviso = 'src/app/(dashboard)/aviso-legal/AvisoLegal.tsx'
  const delAviso = SALIDAS_NAVEGABLES_DECLARADAS.filter(salida => salida.fichero === aviso)

  // La lista no crece sola: la puerta del sello, las tres que pidió MAD (24/12/2026)
  // y la puerta de los clones (25/12/2026).
  assert.equal(SALIDAS_NAVEGABLES_DECLARADAS.length, 12)
  assert.equal(SALIDAS_NAVEGABLES_DECLARADAS[0], SALIDA_NAVEGABLE_DECLARADA)
  assert.deepEqual(
    delAviso.map(salida => salida.destino),
    ['https://loquedigalaia.com', 'https://www.add4u.com', 'https://miguelangeldominguez.info']
  )

  // Las tres juntas, en su fichero: pasan.
  const enlaces = delAviso.map(salida => `<a href='${salida.destino}' rel='noopener'>x</a>`).join('\n')

  assert.deepEqual(auditRuntimeSource(enlaces, aviso), [])

  // El fichero real del aviso tampoco lleva ninguna otra salida.
  const real = readFileSync(new URL(`../${aviso}`, import.meta.url), 'utf8')

  assert.deepEqual(auditRuntimeSource(real, aviso), [])

  const rechazos = [
    [enlaces, 'src/app/(dashboard)/preguntas/page.tsx', 'los enlaces del aviso en otra página'],
    [enlaces, SALIDA_NAVEGABLE_DECLARADA.fichero, 'los enlaces del aviso en el sello de versión'],
    [`<a href='${SALIDA_NAVEGABLE_DECLARADA.destino}'>x</a>`, aviso, 'la puerta del sello dentro del aviso'],
    [`${enlaces}\n<a href='https://otro.invalid/'>x</a>`, aviso, 'un cuarto destino en el aviso'],
    [`<a href='${delAviso[1].destino}/legal/aviso-legal'>x</a>`, aviso, 'un destino declarado con cola'],
    [`<img src='${delAviso[0].destino}' />`, aviso, 'un destino declarado usado como src'],
    [`window.open('${delAviso[2].destino}')`, aviso, 'un destino declarado por window.open']
  ]

  for (const [source, file, motivo] of rechazos) {
    assert.ok(
      auditRuntimeSource(source, file).some(item => item.code === 'RUNTIME_EXTERNAL_SUBRESOURCE_FORBIDDEN'),
      `debía bloquear: ${motivo}`
    )
  }
})

test('el service worker exige caché de datos segura: GET, mismo origen, caducidad y purga', () => {
  assert.deepEqual(auditServiceWorkerSource(SAFE_SW), [])

  assert.ok(
    auditServiceWorkerSource('const DIA_MS = 24 * 60 * 60 * 1000\nfetch(req)\ncaches.delete(x)\nsw-fecha').some(
      item => item.code === 'SERVICE_WORKER_GET_GUARD_MISSING'
    )
  )
  assert.ok(
    auditServiceWorkerSource("if (req.method !== 'GET') return\nfetch(req)").some(
      item => item.code === 'SERVICE_WORKER_ORIGIN_GUARD_MISSING'
    )
  )
  assert.ok(
    auditServiceWorkerSource("if (req.method !== 'GET') return\nif (url.origin !== self.location.origin) return\ncaches.delete(x)").some(
      item => item.code === 'SERVICE_WORKER_DATA_CACHE_EXPIRY_MISSING'
    )
  )
})

test('el postbuild rechaza endpoints, mutaciones y orígenes externos', () => {
  withFixture(webRoot => {
    const out = join(webRoot, 'out')

    writeDocuments(join(out, 'data'), SAFE_DOCUMENTS)
    writeFileSync(join(out, 'sw.js'), SAFE_SW)
    writeFileSync(join(out, 'index.html'), '<form method="get"></form>')
    assert.deepEqual(auditOutputTree(webRoot), [])
    writeFileSync(
      join(out, 'index.html'),
      '<form method="post"></form><script src="https://example.invalid/x.js"></script>'
    )
    writeFileSync(join(out, 'app.js'), "fetch('https://example.invalid/x', { method: 'POST' })")
    mkdirSync(join(out, 'api'), { recursive: true })
    writeFileSync(join(out, 'api', 'private'), 'redacted')

    const findings = auditOutputTree(webRoot)

    assert.ok(findings.some(item => item.code === 'OUTPUT_MUTATING_FORM_FORBIDDEN'))
    assert.ok(findings.some(item => item.code === 'OUTPUT_EXTERNAL_SUBRESOURCE_FORBIDDEN'))
    assert.ok(findings.some(item => item.code === 'OUTPUT_MUTATING_FETCH_FORBIDDEN'))
    assert.ok(findings.some(item => item.code === 'OUTPUT_EXTERNAL_FETCH_FORBIDDEN'))
    assert.ok(findings.some(item => item.code === 'OUTPUT_ENDPOINT_FORBIDDEN'))

    // Vocabulario de sistema aprobado por MAD (2026-08-03): ya NO es tripwire
    writeFileSync(join(out, 'index.html'), '<main>fichas_curadas</main>')
    assert.equal(
      auditOutputTree(webRoot).some(item => item.code === 'OUTPUT_PRIVATE_STRUCTURE_FORBIDDEN'),
      false
    )

    // La exención exacta de Remix Icon sigue funcionando sin abrir la puerta a CSS externo
    mkdirSync(join(out, '_next', 'static'), { recursive: true })
    writeFileSync(join(out, '_next', 'static', 'iconos.css'), '.ri-dossier-fill{}')
    assert.equal(
      auditOutputTree(webRoot).some(item => item.code === 'OUTPUT_PRIVATE_STRUCTURE_FORBIDDEN'),
      false
    )
  })
})

test('el postbuild rechaza un fichero arbitrario sin hacer eco del nombre', () => {
  withFixture(webRoot => {
    const out = join(webRoot, 'out')
    const canary = 'PRIVATE_OUTPUT_FILENAME_CANARY_5cc7.txt'

    writeDocuments(join(out, 'data'), SAFE_DOCUMENTS)
    writeFileSync(join(out, 'sw.js'), SAFE_SW)
    writeFileSync(join(out, 'index.html'), '<main>seguro</main>')
    writeFileSync(join(out, canary), 'contenido privado')
    const findings = auditOutputTree(webRoot)
    const transcript = findings.map(item => `${item.file}:${item.code}:${item.area}`).join('\n')

    assert.ok(findings.some(item => item.code === 'OUTPUT_FILE_NOT_ALLOWLISTED'))
    assert.equal(transcript.includes(canary), false)
  })
})

test('el postbuild distingue el transporte inerte de Next de una mutación de aplicación', () => {
  withFixture(webRoot => {
    const out = join(webRoot, 'out')
    const chunks = join(out, '_next', 'static', 'chunks')

    writeDocuments(join(out, 'data'), SAFE_DOCUMENTS)
    mkdirSync(chunks, { recursive: true })
    writeFileSync(join(out, 'sw.js'), SAFE_SW)
    writeFileSync(join(out, 'index.html'), '<main>seguro</main>')
    writeFileSync(
      join(chunks, '123-runtime.js'),
      'const RSC_CONTENT_TYPE_HEADER=1,NEXT_ACTION_NOT_FOUND_HEADER=1;' +
        'class UnrecognizedActionError extends Error{};' +
        'fetch(e.canonicalUrl,{method:"POST",headers:j,body:S})'
    )
    assert.deepEqual(auditOutputTree(webRoot), [])

    writeFileSync(
      join(chunks, '123-runtime.js'),
      'const RSC_CONTENT_TYPE_HEADER=1,NEXT_ACTION_NOT_FOUND_HEADER=1;' +
        'class UnrecognizedActionError extends Error{};' +
        'fetch(e.canonicalUrl,{method:"POST",headers:j,body:S});' +
        "fetch('/write',{method:'POST'})"
    )
    assert.ok(auditOutputTree(webRoot).some(item => item.code === 'OUTPUT_MUTATING_FETCH_FORBIDDEN'))
  })
})


test('Hardware público no admite el antiguo enlace privado como excepción', () => {
  const url = 'https://macstudio-de-clon.tail89283c.ts.net/hardware'
  assert.ok(auditRuntimeSource(`<a href='${url}'>Hardware</a>`, 'src/components/layout/vertical/VerticalMenu.tsx').length > 0)
})

// ---------------------------------------------------------------- canarios comunes
// Los mismos canarios SINTÉTICOS que pasa el exportador (exporter/test_privacidad_publico.py):
// un patrón que solo cace uno de los dos escáneres se ve en rojo en el otro.
const CANARIOS = JSON.parse(readFileSync(new URL('../../exporter/canarios-privacidad.json', import.meta.url), 'utf8'))
const VETADOS_DE_PRUEBA = CANARIOS.vetados_de_prueba
const TOKENS_LEGADO = { contador: {}, kpis: {}, intervenciones: [] }
const PRIVACIDAD = new Set(['PUBLIC_DATA_SENSITIVE_CONTENT', 'PUBLIC_DATA_VETOED_TERM'])

function validaTokens(doc, vetados = VETADOS_DE_PRUEBA) {
  return validatePublicDocument('tokens.json', doc, JSON.stringify(doc), { vetados })
}

test('canarios comunes: el gate caza los mismos que el exportador, como valor y como clave', () => {
  for (const canario of CANARIOS.detectar) {
    const comoValor = validaTokens({ ...TOKENS_LEGADO, campo: canario.valor })
    const comoClave = validaTokens({ ...TOKENS_LEGADO, filas: [{ [canario.valor]: 1 }] })

    assert.ok(comoValor.some(item => PRIVACIDAD.has(item.code)), `no caza como valor: ${canario.tipo}`)
    assert.ok(comoClave.some(item => PRIVACIDAD.has(item.code)), `no caza como clave: ${canario.tipo}`)
  }
})

test('canarios limpios: cifras de miles, fechas y textos de indicador no bloquean', () => {
  for (const limpio of CANARIOS.limpios) {
    assert.deepEqual(validaTokens({ ...TOKENS_LEGADO, campo: limpio.valor }), [], limpio.tipo)
  }
})

test('sin lista de vetados el gate no se inventa el término', () => {
  const vetado = CANARIOS.detectar.find(canario => canario.requiere_vetados)

  assert.deepEqual(validaTokens({ ...TOKENS_LEGADO, campo: vetado.valor }, []), [])
})

test('términos vetados: variable, fichero junto al checkout o ninguno (CI)', () => {
  const dir = mkdtempSync(join(tmpdir(), 'vetados-test-'))

  try {
    const fichero = join(dir, 'vetados.txt')

    writeFileSync(fichero, '# cabecera\n\n  Uno-Inventado \n# otro\ndos-inventado\nuno-inventado\n')
    assert.deepEqual(cargarTerminosVetados({ env: { FO_TERMINOS_VETADOS: fichero } }), {
      estado: 'ok',
      terminos: ['uno-inventado', 'dos-inventado']
    })
    assert.equal(cargarTerminosVetados({ env: {}, porDefecto: fichero }).estado, 'ok')
    // «término => alias»: se veta el término; el alias es nombre público y no se veta.
    writeFileSync(fichero, 'uno-inventado => perfil-inventado\ndos-inventado\n')
    assert.deepEqual(cargarTerminosVetados({ env: { FO_TERMINOS_VETADOS: fichero } }).terminos,
      ['uno-inventado', 'dos-inventado'])
    writeFileSync(fichero, '# cabecera\n\n  Uno-Inventado \n# otro\ndos-inventado\nuno-inventado\n')
    assert.deepEqual(cargarTerminosVetados({ env: {}, porDefecto: join(dir, 'no-existe.txt') }), {
      estado: 'sin-fichero',
      terminos: []
    })
    assert.equal(cargarTerminosVetados({ env: { FO_TERMINOS_VETADOS: join(dir, 'no-existe.txt') } }).estado, 'ilegible')
    writeFileSync(fichero, '# solo cabecera\n')
    assert.equal(cargarTerminosVetados({ env: { FO_TERMINOS_VETADOS: fichero } }).estado, 'ilegible')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('CLI: un término vetado en los datos bloquea sin hacer eco; una variable rota también bloquea', () => {
  withFixture(webRoot => {
    const vetados = join(webRoot, 'vetados.txt')
    const data = join(webRoot, 'public', 'data')
    const env = { ...process.env, FO_TERMINOS_VETADOS: vetados }

    writeFileSync(vetados, `${VETADOS_DE_PRUEBA.join('\n')}\n`)
    writeDocuments(data, { ...SAFE_DOCUMENTS, 'tokens.json': { ...TOKENS_LEGADO, nota: 'Perfil TERMINO-VETADO-DE-PRUEBA' } })

    const bloqueado = spawnSync(process.execPath, [SAFETY_CLI, '--source'], { cwd: webRoot, encoding: 'utf8', env })

    assert.equal(bloqueado.status, 1)
    assert.equal(
      bloqueado.stderr,
      'PUBLIC SAFETY BLOQUEADO · source · 1 hallazgos\n' + '  - data/tokens.json: PUBLIC_DATA_VETOED_TERM [privacy]\n'
    )
    assert.equal(`${bloqueado.stdout}${bloqueado.stderr}`.toLowerCase().includes(VETADOS_DE_PRUEBA[0]), false)

    writeDocuments(data, SAFE_DOCUMENTS)

    const roto = spawnSync(process.execPath, [SAFETY_CLI, '--source'], {
      cwd: webRoot,
      encoding: 'utf8',
      env: { ...env, FO_TERMINOS_VETADOS: join(webRoot, 'no-existe.txt') }
    })

    assert.equal(roto.status, 1)
    assert.match(roto.stderr, /PUBLIC_VETOED_TERMS_UNREADABLE/)
    assert.equal(roto.stderr.includes('no-existe'), false)

    const limpio = spawnSync(process.execPath, [SAFETY_CLI, '--source'], { cwd: webRoot, encoding: 'utf8', env })

    assert.equal(limpio.status, 0, limpio.stderr)
  })
})
