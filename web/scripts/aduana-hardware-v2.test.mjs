import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { isPublicHardware } from '../src/lib/hardware-public.mjs'
import { ADUANA_NODOS, isPublicAduana } from '../src/lib/aduana-public.mjs'
import { validatePublicDocument } from './public-safety.mjs'

const host = id => ({ id, sampled_at: '2026-12-11T03:44:00Z', cpu_percent: 1, ram_total_bytes: 100, ram_available_bytes: 30, swap_used_bytes: 0, gpu_percent: 0, gpu_temperature_c: 40, gpu_power_w: 5, disk_total_bytes: 200, disk_available_bytes: 20 })
const tipos = () => ({ claude: 2, codex: 1, kimi: 0, gemini: 0, opencode: 0, antigravity: 0, hermes: 0, otros: 0 })
const v2 = () => ({ version: 2, hosts: [host('mac'), host('dgx'), host('geekom')], agentes: { mac: 3, esperando: 1, por_tipo: tipos(), dgx: 1 } })
const aduana = () => ({
  version: 1, sampled_at: '2026-12-11T03:44:00Z',
  totales: { entra: 2, procesa: 5, sale: 0 },
  horas: { entra: Array(24).fill(0), procesa: Array(24).fill(0), sale: Array(24).fill(0) },
  cuenta: { verde: 2, ambar: 0, rojo: 0, gris: 0, quieto: 0, pendiente: 1 },
  nodos: [
    { id: 'wa-entra', zona: 'entra', estado: 'verde', h24: 2, d7: 9, aparte: false },
    { id: 'agentes', zona: 'procesa', estado: 'verde', h24: 5, d7: 30, aparte: false },
    { id: 'wa-sale', zona: 'sale', estado: 'pendiente', h24: null, d7: null, aparte: true }
  ]
})

test('hardware v2 accepts three machines and agent counts; v1 batches still valid', () => {
  assert.equal(isPublicHardware(v2()), true)
  const unknown = v2()
  unknown.agentes = { mac: null, esperando: null, por_tipo: null, dgx: null }
  assert.equal(isPublicHardware(unknown), true)
  assert.equal(isPublicHardware({ version: 1, hosts: [host('mac'), host('dgx')] }), true)
})

test('hardware v2 rejects names, extra hosts and incoherent agent counts', () => {
  for (const mutate of [
    v => { v.hosts.pop() },
    v => { v.hosts[2].id = 'laptop-de-alguien' },
    v => { v.version = 1 },
    v => { v.agentes.mac = 4 },
    v => { v.agentes.esperando = 9 },
    v => { v.agentes.por_tipo.sesion = 1 },
    v => { v.agentes.donde = 'proyecto-secreto' },
    v => { v.agentes.dgx = 'tmux-cliente' },
    v => { v.agentes.por_tipo = null }
  ]) {
    const v = v2()
    mutate(v)
    assert.equal(isPublicHardware(v), false, mutate.toString())
  }
})

test('aduana accepts the closed public projection', () => {
  assert.equal(isPublicAduana(aduana()), true)
})

test('aduana rejects private text, unknown flows and wrong shapes', () => {
  for (const mutate of [
    v => { v.nodos[0].nombre = 'Pepe Pérez' },
    v => { v.nodos[0].id = 'flujo-nuevo-privado' },
    v => { v.nodos[0].zona = 'sale' },
    v => { v.nodos[0].estado = 'roto' },
    v => { v.nodos[0].h24 = '12' },
    v => { v.nodos[0].h24 = -1 },
    v => { v.nodos.push({ ...v.nodos[0] }) },
    v => { v.horas.entra.pop() },
    v => { v.totales.otra = 1 },
    v => { v.aviso = 'texto libre' },
    v => { v.sampled_at = '/Users/alguien' },
    v => { v.nodos = [] }
  ]) {
    const v = aduana()
    mutate(v)
    assert.equal(isPublicAduana(v), false, mutate.toString())
  }
})

test('every public flow has a Spanish and an English name', () => {
  for (const [id, n] of Object.entries(ADUANA_NODOS)) {
    assert.ok(n.es && n.en && ['entra', 'procesa', 'sale'].includes(n.zona), id)
  }
})

test('the public-safety gate blocks an invalid aduana but accepts none', () => {
  const overview = { gtd: {}, personas: {}, automejora: {}, crons: [], hardware: v2(), aduana: aduana() }
  assert.deepEqual(validatePublicDocument('overview.json', overview), [])
  overview.aduana.nodos[0].fuente = 'ChatStorage.sqlite'
  const bad = validatePublicDocument('overview.json', overview)
  assert.equal(bad.some(f => f.code === 'PUBLIC_ADUANA_INVALID'), true)
  const none = { gtd: {}, personas: {}, automejora: {}, crons: [], aduana: null }
  assert.equal(validatePublicDocument('overview.json', none).some(f => f.code === 'PUBLIC_ADUANA_INVALID'), false)
})

test('activity page renders the aduana block from the batch', () => {
  const page = readFileSync(new URL('../src/app/(dashboard)/actividad/page.tsx', import.meta.url), 'utf8')
  assert.match(page, /<AduanaPublica aduana=\{overview\.aduana\} \/>/)
})
