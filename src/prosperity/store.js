// Estado do PROSPERITY.exe — guardado só neste dispositivo (localStorage).
// Nada disto é enviado para o servidor. Ver docs/PROSPERITY.md.
//
// Duas naturezas, nunca misturadas:
//   simbólico → activatedAt, rites
//   real      → entries (ações e resultados registados à mão)
import { DOMAINS, GROUPS } from './data.js'

export const KEY = 'px.prosperity.v1'
const VERSION = 1

// treasure: que tesouro alimenta. bucket: em que total entra o valor.
// Venda fechada ≠ dinheiro recebido, por isso têm totais separados (evita
// contar a mesma quantia duas vezes).
export const RESULT_KINDS = [
  { id: 'pagamento', name: 'Pagamento recebido', treasure: 'flow', bucket: 'received' },
  { id: 'entrada', name: 'Outra entrada', treasure: 'flow', bucket: 'received' },
  { id: 'venda', name: 'Venda fechada (por receber)', treasure: 'flow', bucket: 'sales' },
  { id: 'cliente', name: 'Novo cliente', treasure: null, bucket: null },
  { id: 'contrato', name: 'Contrato assinado', treasure: null, bucket: null },
  { id: 'reserva', name: 'Poupança / reserva', treasure: 'wealth', bucket: 'wealth' },
  { id: 'patrimonio', name: 'Património', treasure: 'wealth', bucket: 'wealth' },
  { id: 'capital', name: 'Capital investido', treasure: 'wealth', bucket: 'wealth' },
]
const RITE_TYPES = ['consecration', 'daily', 'stream', 'transmutation', 'weekly']

export const newId = () =>
  globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`

export const emptyState = () => ({ v: VERSION, activatedAt: null, streams: null, entries: [], rites: [] })

/* ── validação (leitura do disco e importação) ── */
const str = (v, max = 2000) => (typeof v === 'string' ? v.slice(0, max) : '')
const isDay = (v) => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false
  const d = new Date(`${v}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v
}
const isTime = (v) => typeof v === 'string' && !Number.isNaN(Date.parse(v))
const uniqueById = (list) => [...new Map(list.map((x) => [x.id, x])).values()]

export function sanitize(raw) {
  if (!raw || typeof raw !== 'object' || raw.v !== VERSION || !Array.isArray(raw.entries) || !Array.isArray(raw.rites)) {
    throw new Error('Formato não reconhecido')
  }
  const objs = (l) => l.filter((x) => x && typeof x === 'object' && typeof x.id === 'string' && x.id)

  let streams = null
  if (Array.isArray(raw.streams)) {
    streams = uniqueById(objs(raw.streams).filter((s) => str(s.name).trim()).map((s) => ({
      id: s.id,
      name: str(s.name, 80).trim(),
      group: GROUPS.some((g) => g.id === s.group) ? s.group : 'unknown',
      parentId: typeof s.parentId === 'string' ? s.parentId : null,
      note: str(s.note, 400),
      archived: Boolean(s.archived),
    })))
    // pais inexistentes ou ciclos: a fonte volta à raiz
    for (const s of streams) if (s.parentId && !canParent(streams, s.id, s.parentId)) s.parentId = null
  }

  const entries = uniqueById(objs(raw.entries)
    .filter((e) => (e.type === 'action' || e.type === 'result') && isDay(e.date) && str(e.title).trim())
    .filter((e) => e.type === 'action' || RESULT_KINDS.some((k) => k.id === e.kind))
    .map((e) => ({
      id: e.id,
      type: e.type,
      date: e.date,
      title: str(e.title, 200).trim(),
      note: str(e.note),
      streamId: typeof e.streamId === 'string' ? e.streamId : null,
      domain: DOMAINS.some((d) => d.id === e.domain) ? e.domain : null,
      ...(e.type === 'action'
        ? { done: Boolean(e.done) }
        : { kind: e.kind, cents: Number.isSafeInteger(e.cents) && e.cents >= 0 ? e.cents : null }),
    })))

  const rites = uniqueById(objs(raw.rites)
    .filter((r) => RITE_TYPES.includes(r.type) && isTime(r.date))
    .map((r) => ({ id: r.id, type: r.type, date: r.date, subject: str(r.subject, 300), reflection: str(r.reflection) })))

  return { v: VERSION, activatedAt: isTime(raw.activatedAt) ? raw.activatedAt : null, streams, entries, rites }
}

/* ── persistência ── */
export function load(storage = globalThis.localStorage) {
  let raw = null
  try {
    raw = storage.getItem(KEY)
    return raw ? sanitize(JSON.parse(raw)) : emptyState()
  } catch {
    // dados ilegíveis: guarda-se uma cópia antes de recomeçar
    try { if (raw) storage.setItem(`${KEY}.corrupt`, raw) } catch { /* sem espaço */ }
    return emptyState()
  }
}

// Lança erro se o browser não deixar gravar — a interface avisa.
export function save(state, storage = globalThis.localStorage) {
  storage.setItem(KEY, JSON.stringify(state))
}

export const exportJson = (state) =>
  JSON.stringify({ app: 'PROSPERITY.exe', exportedAt: new Date().toISOString(), ...state }, null, 2)

export const importJson = (text) => sanitize(JSON.parse(text))

/* ── fontes (hierarquia) ── */
export const seedStreams = (seeds) =>
  seeds.map((s) => ({ parentId: null, note: '', archived: false, ...s }))

export function canParent(streams, id, parentId) {
  if (!parentId) return true
  const seen = new Set([id])
  let cur = parentId
  while (cur) {
    if (seen.has(cur)) return false
    seen.add(cur)
    const p = streams.find((s) => s.id === cur)
    if (!p) return false
    cur = p.parentId
  }
  return true
}

// Lista em profundidade: [{ stream, depth }]. O grupo é o da fonte-raiz.
export function flatten(streams, group, { archived = false } = {}) {
  const out = []
  const visible = streams.filter((s) => archived || !s.archived)
  const ids = new Set(visible.map((s) => s.id))
  const walk = (list, depth) => list.forEach((s) => {
    out.push({ stream: s, depth })
    walk(visible.filter((c) => c.parentId === s.id), depth + 1)
  })
  walk(visible.filter((s) => (!s.parentId || !ids.has(s.parentId)) && s.group === group), 0)
  return out
}

export function descendants(streams, id) {
  const kids = streams.filter((s) => s.parentId === id)
  return kids.flatMap((k) => [k.id, ...descendants(streams, k.id)])
}

// Mover uma fonte leva o grupo da nova raiz para toda a sub-árvore.
export function upsertStream(streams, stream) {
  const parent = streams.find((s) => s.id === stream.parentId)
  const next = { ...stream, group: parent ? parent.group : stream.group }
  const list = streams.some((s) => s.id === next.id)
    ? streams.map((s) => (s.id === next.id ? next : s))
    : [...streams, next]
  const below = new Set(descendants(list, next.id))
  return list.map((s) => (below.has(s.id) ? { ...s, group: next.group } : s))
}

export const canDelete = (state, id) =>
  !state.streams.some((s) => s.parentId === id) && !state.entries.some((e) => e.streamId === id)

/* ── datas (locais) ── */
export function dayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export function weekStart(d = new Date()) { // segunda-feira
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7))
  return x
}
export const monthStart = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), 1)

export const riteSince = (state, type, from) =>
  [...state.rites].reverse().find((r) => r.type === type && new Date(r.date) >= from) || null

export function formatDay(v) {
  const d = v.length === 10 ? new Date(`${v}T12:00:00`) : new Date(v)
  return d.toLocaleDateString('pt-PT', { day: '2-digit', month: 'short', year: 'numeric' })
}

/* ── valores ── */
// Aceita "1234", "1234,5", "1.234,56", "1 234.56", "€". Devolve cêntimos ou null.
export function parseAmount(text) {
  let s = String(text).replace(/[\s€]/g, '')
  const c = s.lastIndexOf(',')
  const p = s.lastIndexOf('.')
  if (c >= 0 && p >= 0) s = c > p ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '')
  else if (c >= 0) s = s.replace(',', '.')
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '')
  if (!/^\d{1,11}(\.\d{1,2})?$/.test(s)) return null
  return Math.round(Number(s) * 100)
}
export const formatCents = (c) =>
  new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(c / 100)

/* ── métricas reais (só o que foi registado) ── */
export function summarize(entries, { from = null, to = null, streamIds = null, domain = null } = {}) {
  const f = from && dayKey(from)
  const t = to && dayKey(to)
  const out = { actions: 0, planned: 0, results: 0, received: 0, sales: 0, wealth: 0 }
  for (const e of entries) {
    if (streamIds && !streamIds.includes(e.streamId)) continue
    if (domain && e.domain !== domain) continue
    if (e.type === 'action' && !e.done) { out.planned += 1; continue }
    if ((f && e.date < f) || (t && e.date > t)) continue
    if (e.type === 'action') { out.actions += 1; continue }
    out.results += 1
    const bucket = RESULT_KINDS.find((k) => k.id === e.kind)?.bucket
    if (bucket && e.cents) out[bucket] += e.cents
  }
  return out
}
