import test from 'node:test'
import assert from 'node:assert/strict'
import * as S from '../src/prosperity/store.js'
import { buildRite } from '../src/prosperity/rites.js'
import { STAGES, DOMAINS, FORCES, LAYERS } from '../src/prosperity/data.js'
import { privateContent } from '../lib/prosperityContent.js'

process.env.SESSION_SECRET = 'segredo-de-teste'
process.env.RESIDENCY_PIN = '1111'
process.env.PROSPERITY_PIN = '2468'
const px = await import('../lib/prosperityAuth.js')
const rx = await import('../lib/residencyAuth.js')

const memory = (init = {}) => {
  const m = { ...init }
  return { m, getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = v } }
}
const entry = (o) => ({ id: S.newId(), date: '2026-03-04', title: 't', note: '', streamId: null, domain: null, ...o })

test('PIN: aceita só o certo e fecha sem configuração', () => {
  assert.equal(px.checkPin('2468'), true)
  assert.equal(px.checkPin('1111'), false)
  delete process.env.PROSPERITY_PIN
  assert.equal(px.isConfigured(), false)
  assert.equal(px.checkPin(''), false)
  process.env.PROSPERITY_PIN = '2468'
})

test('sessão: válida, adulterada, e nunca partilhada entre terminais', () => {
  const token = px.createSessionCookie().split(';')[0].split('=')[1]
  const has = (mod, name, t) => mod.hasValidSession({ headers: { cookie: `a=b; ${name}=${t}` } })
  assert.equal(has(px, 'px_session', token), true)
  const [exp, sig] = token.split('.')
  assert.equal(has(px, 'px_session', `${Number(exp) + 9}.${sig}`), false)
  assert.equal(has(px, 'px_session', '1.abc'), false)
  assert.equal(has(rx, 'rx_session', token), false)
  const rxToken = rx.createSessionCookie().split(';')[0].split('=')[1]
  assert.equal(has(rx, 'rx_session', rxToken), true)
  assert.equal(has(px, 'px_session', rxToken), false)
})

test('valores em euros', () => {
  for (const [t, c] of [['1234', 123400], ['1234,5', 123450], ['1.234,56', 123456], ['1,234.56', 123456], ['1 234,56 €', 123456], ['1.234', 123400], ['0', 0], ['19.99', 1999]]) {
    assert.equal(S.parseAmount(t), c, t)
  }
  for (const t of ['', 'abc', '-5', '1,234', '1e5']) assert.equal(S.parseAmount(t), null, t)
})

test('métricas: vendas, recebido e riqueza não se somam; planeadas não contam', () => {
  const s = S.summarize([
    entry({ type: 'result', kind: 'venda', cents: 10000 }),
    entry({ type: 'result', kind: 'pagamento', cents: 10000 }),
    entry({ type: 'result', kind: 'reserva', cents: 2000 }),
    entry({ type: 'action', done: true }),
    entry({ type: 'action', done: false }),
    entry({ type: 'result', kind: 'pagamento', cents: 500, date: '2026-02-01' }),
  ], { from: new Date(2026, 2, 1) })
  assert.deepEqual(s, { actions: 1, planned: 1, results: 3, received: 10000, sales: 10000, wealth: 2000 })
})

test('semana começa à segunda-feira', () => {
  assert.equal(S.dayKey(S.weekStart(new Date(2026, 2, 1, 10))), '2026-02-23') // domingo
  assert.equal(S.dayKey(S.weekStart(new Date(2026, 2, 2, 0))), '2026-03-02') // segunda
})

test('exportar → importar preserva tudo', () => {
  const state = {
    ...S.emptyState(), activatedAt: '2026-03-01T10:00:00.000Z', streams: S.seedStreams(privateContent.streams),
    entries: [entry({ type: 'result', kind: 'pagamento', cents: 1234 }), entry({ type: 'action', done: false })],
    rites: [{ id: 'r', type: 'daily', date: '2026-03-01T10:00:00.000Z', subject: 'Sol', reflection: 'x' }],
  }
  assert.deepEqual(S.importJson(S.exportJson(state)), state)
})

test('importação rejeita formatos estranhos e limpa dados inválidos', () => {
  for (const t of ['{', 'null', '[]', '{"v":2,"entries":[],"rites":[]}']) assert.throws(() => S.importJson(t))
  const s = S.sanitize({
    v: 1, activatedAt: 'nunca',
    streams: [{ id: 'a', name: 'A', parentId: 'b' }, { id: 'b', name: 'B', parentId: 'a' }, { id: 'c', name: 'C', parentId: 'zz' }],
    entries: [entry({ type: 'result', kind: 'lotaria', cents: 1 }), entry({ type: 'result', kind: 'venda', cents: 'muito' }), entry({ type: 'action', date: '2026-02-31' })],
    rites: [null, { id: 'x', type: 'outro', date: '2026-01-01' }],
  })
  assert.equal(s.activatedAt, null)
  assert.equal(s.rites.length, 0)
  assert.deepEqual(s.entries.map((e) => e.cents), [null])
  assert.equal(s.streams.reduce((n, x) => n + S.flatten(s.streams, x.group).length, 0) / 3, 3) // todas visíveis, sem ciclo
})

test('dados ilegíveis no dispositivo são copiados antes de recomeçar', () => {
  const st = memory({ [S.KEY]: 'lixo' })
  assert.deepEqual(S.load(st), S.emptyState())
  assert.equal(st.m[`${S.KEY}.corrupt`], 'lixo')
})

test('fontes: hierarquia, grupo herdado e proteção ao apagar', () => {
  let l = S.seedStreams(privateContent.streams)
  l = S.upsertStream(l, { id: 'web', name: 'Websites', group: 'unknown', parentId: 'onda', note: '', archived: false })
  assert.equal(l.find((s) => s.id === 'web').group, 'established')
  assert.equal(S.flatten(l, 'established').find((x) => x.stream.id === 'web').depth, 1)
  assert.equal(S.canParent(l, 'onda', 'web'), false)
  l = S.upsertStream(l, { ...l.find((s) => s.id === 'onda'), group: 'opportunity' })
  assert.equal(l.find((s) => s.id === 'web').group, 'opportunity')
  const state = { ...S.emptyState(), streams: l, entries: [entry({ type: 'action', done: true, streamId: 'web' })] }
  assert.equal(S.canDelete(state, 'onda'), false)
  assert.equal(S.canDelete(state, 'web'), false)
  assert.equal(S.canDelete(state, 'sayo'), true)
})

test('geometria V1.1: 8 etapas, 7 forças, 6 domínios; rituais só citam camadas reais', () => {
  assert.deepEqual([STAGES.length, FORCES.length, DOMAINS.length], [8, 7, 6])
  assert.deepEqual(STAGES.slice(1, 7), DOMAINS.map((d) => d.name))
  for (const r of Object.values(privateContent.rites)) {
    for (const s of r.steps || []) if (s.layer) assert.ok(LAYERS.some((l) => l.id === s.layer), s.layer)
  }
  assert.deepEqual(privateContent.rites.consecration.steps.map((s) => s.layer).filter(Boolean), LAYERS.map((l) => l.id))
})

test('todos os rituais se constroem sem variáveis por preencher', () => {
  for (let d = 1; d <= 7; d++) {
    for (const type of Object.keys(privateContent.rites)) {
      const r = buildRite(type, privateContent, { stream: type === 'stream' ? { id: 'x', name: 'X' } : null, obstacle: 'algo' }, new Date(2026, 2, d))
      for (const s of r.steps) assert.ok(s.seconds > 0 && !/[{}]|undefined/.test(s.text + s.label), `${type}: ${s.text}`)
    }
  }
})
