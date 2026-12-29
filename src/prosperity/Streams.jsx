import { useState } from 'react'
import { PanelHead } from './Terminal.jsx'
import { GROUPS } from './data.js'
import * as S from './store.js'

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`
const blank = (group, parentId = null) => ({ id: null, name: '', group, parentId, note: '', archived: false })

export default function Streams({ state, update, onActivate }) {
  const [draft, setDraft] = useState(null)
  const [showArchived, setShowArchived] = useState(false)
  const { streams, entries } = state

  function save(e) {
    e.preventDefault()
    const name = draft.name.trim()
    if (!name) return
    const stream = { ...draft, name, note: draft.note.trim(), id: draft.id || S.newId() }
    if (update((s) => ({ ...s, streams: S.upsertStream(s.streams, stream) }))) setDraft(null)
  }
  const patch = (stream, p) => update((s) => ({ ...s, streams: s.streams.map((x) => (x.id === stream.id ? { ...x, ...p } : x)) }))
  const remove = (id) => {
    if (update((s) => (S.canDelete(s, id) ? { ...s, streams: s.streams.filter((x) => x.id !== id) } : s))) setDraft(null)
  }

  const form = draft && (
    <form className="px-form" onSubmit={save}>
      <label className="px-field">Nome
        <input className="px-input" autoFocus required maxLength={80} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
      </label>
      <label className="px-field">Dentro de
        <select className="px-input" value={draft.parentId || ''} onChange={(e) => setDraft({ ...draft, parentId: e.target.value || null })}>
          <option value="">Nenhuma (fonte principal)</option>
          {streams.filter((s) => (!s.archived || s.id === draft.parentId) && S.canParent(streams, draft.id, s.id)).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </label>
      {!draft.parentId && (
        <label className="px-field">Grupo
          <select className="px-input" value={draft.group} onChange={(e) => setDraft({ ...draft, group: e.target.value })}>
            {GROUPS.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
        </label>
      )}
      <label className="px-field is-wide">Nota
        <input className="px-input" maxLength={400} value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} />
      </label>
      <div className="px-actions is-wide">
        <button className="rx-ghost is-main">GUARDAR</button>
        <button type="button" className="rx-ghost" onClick={() => setDraft(null)}>CANCELAR</button>
        {draft.id && S.canDelete(state, draft.id) && <button type="button" className="rx-link-btn is-danger" onClick={() => remove(draft.id)}>apagar</button>}
        {draft.id && !S.canDelete(state, draft.id) && <small>Tem registos ou subfontes: pode ser arquivada, não apagada.</small>}
      </div>
    </form>
  )

  return (
    <>
      <PanelHead title="REVENUE NETWORK">As tuas fontes, em hierarquia. Os números vêm só do registo.</PanelHead>
      {GROUPS.map((g) => {
        const rows = S.flatten(streams, g.id, { archived: showArchived })
        return (
          <section key={g.id} className="px-group">
            <header>
              <p className="rx-kicker">{g.name}</p>
              <button className="rx-link-btn" onClick={() => setDraft(blank(g.id))}>+ fonte</button>
            </header>
            {rows.length === 0 && draft?.group !== g.id && <p className="px-empty">Sem fontes neste grupo.</p>}
            <ul>
              {rows.map(({ stream, depth }) => {
                const m = S.summarize(entries, { streamIds: [stream.id, ...S.descendants(streams, stream.id)] })
                return (
                  <li key={stream.id} style={{ '--d': Math.min(depth, 4) }} className={stream.archived ? 'is-archived' : ''}>
                    {draft?.id === stream.id ? form : (
                      <div className="px-stream">
                        <div>
                          <b>{stream.name}</b>
                          {stream.note && <small>{stream.note}</small>}
                          <small className="px-num">{m.actions + m.results === 0 ? 'sem registos' : `${plural(m.actions, 'ação', 'ações')} · ${plural(m.results, 'resultado', 'resultados')} · ${S.formatCents(m.received)} recebidos`}</small>
                        </div>
                        <div className="px-actions">
                          {onActivate && !stream.archived && <button className="rx-link-btn" onClick={() => onActivate(stream)} aria-label={`Ativar ${stream.name}`}>ativar</button>}
                          {!stream.archived && <button className="rx-link-btn" onClick={() => setDraft(blank(g.id, stream.id))} aria-label={`Nova subfonte de ${stream.name}`}>+ sub</button>}
                          <button className="rx-link-btn" onClick={() => setDraft({ ...stream })} aria-label={`Editar ${stream.name}`}>editar</button>
                          <button className="rx-link-btn" onClick={() => patch(stream, { archived: !stream.archived })} aria-label={`${stream.archived ? 'Restaurar' : 'Arquivar'} ${stream.name}`}>{stream.archived ? 'restaurar' : 'arquivar'}</button>
                        </div>
                      </div>
                    )}
                    {draft && !draft.id && draft.parentId === stream.id && form}
                  </li>
                )
              })}
            </ul>
            {draft && !draft.id && draft.group === g.id && !rows.some((r) => r.stream.id === draft.parentId) && form}
          </section>
        )
      })}
      {streams.some((s) => s.archived) && (
        <label className="px-check"><input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} /> mostrar arquivadas</label>
      )}
    </>
  )
}
