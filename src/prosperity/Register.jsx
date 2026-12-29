import { useState } from 'react'
import { PanelHead } from './Terminal.jsx'
import { Metrics } from './Metrics.jsx'
import { DOMAINS } from './data.js'
import * as S from './store.js'

const blank = (type = 'action') => ({ id: null, type, date: S.dayKey(), title: '', note: '', streamId: '', domain: '', done: true, kind: 'pagamento', amount: '' })
const PERIODS = [
  { id: 'week', name: 'Esta semana', from: () => S.weekStart() },
  { id: 'month', name: 'Este mês', from: () => S.monthStart() },
  { id: 'all', name: 'Tudo', from: () => null },
]

export default function Register({ state, update }) {
  const [f, setF] = useState(blank)
  const [error, setError] = useState('')
  const [period, setPeriod] = useState('week')
  const [confirm, setConfirm] = useState(null)
  const [limit, setLimit] = useState(50)
  const set = (p) => { setF({ ...f, ...p }); setError('') }
  const nameOf = (id) => state.streams.find((s) => s.id === id)?.name
  const from = PERIODS.find((p) => p.id === period).from()

  const planned = state.entries.filter((e) => e.type === 'action' && !e.done)
  const done = state.entries
    .map((e, i) => [e, i])
    .filter(([e]) => (e.type === 'result' || e.done) && (!from || e.date >= S.dayKey(from)))
    .sort(([a, i], [b, j]) => b.date.localeCompare(a.date) || j - i)
    .map(([e]) => e)

  function submit(e) {
    e.preventDefault()
    const title = f.title.trim()
    if (!title) { setError('Falta a descrição.'); return }
    if (!f.date) { setError('Falta a data.'); return }
    let cents = null
    if (f.type === 'result' && f.amount.trim()) {
      cents = S.parseAmount(f.amount)
      if (cents === null) { setError('Valor inválido. Exemplo: 1.250,00'); return }
    }
    const entry = {
      id: f.id || S.newId(), type: f.type, date: f.date, title, note: f.note.trim(),
      streamId: f.streamId || null, domain: f.domain || null,
      ...(f.type === 'action' ? { done: f.done } : { kind: f.kind, cents }),
    }
    const ok = update((s) => ({
      ...s,
      entries: s.entries.some((x) => x.id === entry.id) ? s.entries.map((x) => (x.id === entry.id ? entry : x)) : [...s.entries, entry],
    }))
    if (ok) setF(blank(f.type))
  }

  function edit(e) {
    setF({
      ...blank(e.type), ...e,
      streamId: e.streamId || '', domain: e.domain || '',
      amount: e.cents == null ? '' : (e.cents / 100).toFixed(2).replace('.', ','),
    })
    setError('')
    document.getElementById('px-form')?.scrollIntoView({ block: 'center' })
  }
  const remove = (id) => {
    if (update((s) => ({ ...s, entries: s.entries.filter((x) => x.id !== id) }))) {
      setConfirm(null)
      if (f.id === id) setF(blank(f.type))
    }
  }
  const complete = (id) => update((s) => ({ ...s, entries: s.entries.map((x) => (x.id === id ? { ...x, done: true, date: S.dayKey() } : x)) }))

  const row = (e) => (
    <li key={e.id} className={`is-${e.type}`}>
      <time>{S.formatDay(e.date)}</time>
      <span>
        <b>{e.title}</b>
        <small>{[e.type === 'action' ? 'Ação' : S.RESULT_KINDS.find((k) => k.id === e.kind).name, nameOf(e.streamId), e.domain?.toUpperCase()].filter(Boolean).join(' · ')}</small>
        {e.note && <em>{e.note}</em>}
      </span>
      {e.cents != null && <span className="px-money">{S.formatCents(e.cents)}</span>}
      <span className="px-actions">
        {confirm === e.id ? (
          <>
            <button className="rx-link-btn is-danger" onClick={() => remove(e.id)}>apagar mesmo</button>
            <button className="rx-link-btn" onClick={() => setConfirm(null)}>não</button>
          </>
        ) : (
          <>
            {e.type === 'action' && !e.done && <button className="rx-link-btn" onClick={() => complete(e.id)}>concluir</button>}
            <button className="rx-link-btn" onClick={() => edit(e)} aria-label={`Editar ${e.title}`}>editar</button>
            <button className="rx-link-btn" onClick={() => setConfirm(e.id)} aria-label={`Apagar ${e.title}`}>apagar</button>
          </>
        )}
      </span>
    </li>
  )

  return (
    <>
      <PanelHead title="REGISTO">Só factos: o que fizeste e o que realmente aconteceu.</PanelHead>
      <form id="px-form" className="px-form" onSubmit={submit} noValidate>
        <div className="px-toggle is-wide" role="group" aria-label="Tipo de registo">
          {[['action', 'AÇÃO'], ['result', 'RESULTADO']].map(([id, name]) => (
            <button type="button" key={id} aria-pressed={f.type === id} className={f.type === id ? 'is-on' : ''} onClick={() => set({ type: id })}>{name}</button>
          ))}
        </div>
        <label className="px-field is-wide">Descrição
          <input className="px-input" maxLength={200} value={f.title} onChange={(e) => set({ title: e.target.value })} placeholder={f.type === 'action' ? 'Ex.: enviei proposta' : 'Ex.: pagamento da fatura'} />
        </label>
        {f.type === 'result' && (
          <>
            <label className="px-field">Tipo
              <select className="px-input" value={f.kind} onChange={(e) => set({ kind: e.target.value })}>
                {S.RESULT_KINDS.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
              </select>
            </label>
            <label className="px-field">Valor em € (opcional)
              <input className="px-input" inputMode="decimal" value={f.amount} onChange={(e) => set({ amount: e.target.value })} />
            </label>
          </>
        )}
        <label className="px-field">Data
          <input className="px-input" type="date" value={f.date} onChange={(e) => set({ date: e.target.value })} />
        </label>
        <label className="px-field">Fonte
          <select className="px-input" value={f.streamId} onChange={(e) => set({ streamId: e.target.value })}>
            <option value="">Sem fonte</option>
            {state.streams.filter((s) => !s.archived || s.id === f.streamId).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
        <label className="px-field">Domínio
          <select className="px-input" value={f.domain} onChange={(e) => set({ domain: e.target.value })}>
            <option value="">Sem domínio</option>
            {DOMAINS.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </label>
        <label className="px-field is-wide">Nota (opcional)
          <input className="px-input" maxLength={2000} value={f.note} onChange={(e) => set({ note: e.target.value })} />
        </label>
        {f.type === 'action' && <label className="px-check is-wide"><input type="checkbox" checked={f.done} onChange={(e) => set({ done: e.target.checked })} /> já está feita</label>}
        {error && <p className="px-error is-wide" role="alert">{error}</p>}
        <div className="px-actions is-wide">
          <button className="rx-ghost is-main">{f.id ? 'GUARDAR ALTERAÇÃO' : 'REGISTAR'}</button>
          {f.id && <button type="button" className="rx-ghost" onClick={() => setF(blank(f.type))}>CANCELAR</button>}
        </div>
      </form>

      {planned.length > 0 && (
        <section className="px-history">
          <p className="rx-kicker">AÇÕES PLANEADAS · {planned.length}</p>
          <ul>{planned.map(row)}</ul>
        </section>
      )}

      <section className="px-history">
        <div className="px-toggle" role="group" aria-label="Período">
          {PERIODS.map((p) => <button key={p.id} aria-pressed={period === p.id} className={period === p.id ? 'is-on' : ''} onClick={() => { setPeriod(p.id); setLimit(50) }}>{p.name}</button>)}
        </div>
        <Metrics s={S.summarize(state.entries, { from })} />
        {done.length === 0 ? <p className="px-empty">Ainda não há registos neste período.</p> : <ul>{done.slice(0, limit).map(row)}</ul>}
        {done.length > limit && <button className="rx-link-btn" onClick={() => setLimit(limit + 100)}>mostrar mais ({done.length - limit})</button>}
      </section>
    </>
  )
}
