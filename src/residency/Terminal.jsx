import { useEffect, useMemo, useState } from 'react'
import GreatMap from './GreatMap.jsx'
import Sigil from './Sigil.jsx'

const TABS = [
  { id: 'map', n: '01', name: 'GREAT MAP' },
  { id: 'sigil', n: '02', name: 'HYPERSIGIL' },
  { id: 'activation', n: '03', name: 'ACTIVATION FILE' },
  { id: 'engine', n: '04', name: 'TRANSMUTATION ENGINE' },
]

export default function Terminal({ content, onLogout }) {
  const [tab, setTab] = useState('map')
  return (
    <div className="rx-term">
      <header className="rx-term-bar">
        <span className="rx-brand">RESIDENCY<em>.exe</em> <small>// RITUAL TERMINAL</small></span>
        <span className="rx-top-status"><i /> SESSION OPEN</span>
        <button className="rx-ghost" onClick={onLogout}>CLOSE SESSION</button>
      </header>
      <nav className="rx-tabs" aria-label="Artefactos">
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'is-on' : ''} onClick={() => setTab(t.id)} aria-current={tab === t.id}>
            <span>{t.n}</span>{t.name}
          </button>
        ))}
      </nav>
      <main className="rx-panel" key={tab}>
        {tab === 'map' && <MapPanel />}
        {tab === 'sigil' && <SigilPanel principle={content.principle} />}
        {tab === 'activation' && <ActivationPanel a={content.activation} cors={content.engine.correspondences} />}
        {tab === 'engine' && <EnginePanel engine={content.engine} />}
      </main>
    </div>
  )
}

function PanelHead({ n, title, children }) {
  return (
    <header className="rx-panel-head">
      <p className="rx-kicker">ARTEFACT {n}</p>
      <h2>{title}</h2>
      {children && <p className="rx-lede">{children}</p>}
    </header>
  )
}

function MapPanel() {
  return (
    <>
      <PanelHead n="01" title="GREAT MAP">Passe sobre um núcleo para ver as suas ligações de cooperação, comunicação e circulação.</PanelHead>
      <GreatMap />
    </>
  )
}

function SigilPanel({ principle }) {
  return (
    <div className="rx-sigil-panel">
      <PanelHead n="02" title="HYPERSIGIL">Core Sigil — sete esferas principais. Símbolo central do projeto.</PanelHead>
      <Sigil size={420} />
      <p className="rx-principle">{principle.en}<em>{principle.pt}</em></p>
    </div>
  )
}

function corOf(cors, key) {
  return cors.find((c) => c.key === key) || { glyph: '·', name: key, force: '' }
}

function ActivationPanel({ a, cors }) {
  const [open, setOpen] = useState(1)
  const seal = corOf(cors, a.closingSeal.correspondence)
  return (
    <>
      <PanelHead n="03" title="ACTIVATION FILE" />
      <section className="rx-intent">
        <p className="rx-kicker">INTENÇÃO-MÃE</p>
        <blockquote>{a.motherIntention}</blockquote>
      </section>
      <section className="rx-intent is-secondary">
        <p className="rx-kicker">INTENÇÃO COMPLEMENTAR{a.complementaryIsDraft && <span className="rx-tag">PROPOSTA · A VALIDAR</span>}</p>
        <blockquote>{a.complementaryIntention}</blockquote>
      </section>

      <div className="rx-grid2">
        <section className="rx-card">
          <p className="rx-kicker">PROTOCOLO DE ABERTURA</p>
          <ol>{a.opening.map((s, i) => <li key={i}>{s}</li>)}</ol>
        </section>
        <section className="rx-card">
          <p className="rx-kicker">PROTOCOLO DE ENCERRAMENTO</p>
          <ol>{a.closing.map((s, i) => <li key={i}>{s}</li>)}</ol>
        </section>
      </div>

      <section className="rx-sessions">
        <p className="rx-kicker">SETE SESSÕES SEMANAIS</p>
        {a.sessions.map((s) => {
          const c = corOf(cors, s.correspondence)
          const isOpen = open === s.week
          return (
            <article key={s.week} className={`rx-session${isOpen ? ' is-open' : ''}`}>
              <button onClick={() => setOpen(isOpen ? 0 : s.week)} aria-expanded={isOpen}>
                <span className="rx-glyph">{c.glyph}{'\uFE0E'}</span>
                <span className="rx-session-n">SEMANA {String(s.week).padStart(2, '0')}</span>
                <span className="rx-session-t">{c.name} — {s.title}</span>
                <span className="rx-chev" aria-hidden="true">+</span>
              </button>
              {isOpen && (
                <div className="rx-session-body">
                  <p className="rx-focus">{s.focus}</p>
                  <dl>
                    <dt>Visualização guiada</dt><dd>{s.visualization}</dd>
                    <dt>Afirmação</dt><dd className="rx-affirm">«{s.affirmation}»</dd>
                    <dt>Orientação sonora</dt><dd>{s.sound}</dd>
                  </dl>
                </div>
              )}
            </article>
          )
        })}
        <article className="rx-seal">
          <span className="rx-glyph">{seal.glyph}</span>
          <div><p className="rx-kicker">{seal.name.toUpperCase()} · {a.closingSeal.title.toUpperCase()}</p><p>{a.closingSeal.text}</p></div>
        </article>
      </section>

      <section className="rx-intent is-field">
        <p className="rx-kicker">CAMPO UNIVERSAL DE BÊNÇÃOS · BLESSING FIELD</p>
        <blockquote>{a.blessingField}</blockquote>
      </section>
    </>
  )
}

/* ───────── TRANSMUTATION ENGINE ───────── */

const STORE_KEY = 'rx.engine.v1'
const STATUS = {
  'por-confirmar': 'Por confirmar',
  'em-curso': 'Em curso',
  resolvido: 'Resolvido · verificado',
}

function loadStore() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || { added: [], overrides: {} } } catch { return { added: [], overrides: {} } }
}

function EnginePanel({ engine }) {
  const [store, setStore] = useState(loadStore)
  const [adding, setAdding] = useState(false)
  useEffect(() => { localStorage.setItem(STORE_KEY, JSON.stringify(store)) }, [store])

  const records = useMemo(() => {
    const base = engine.records.map((r) => ({ ...r, ...(store.overrides[r.id] || {}) }))
    return [...base, ...store.added]
  }, [engine.records, store])

  function update(id, patch) {
    setStore((s) => {
      if (s.added.some((r) => r.id === id)) {
        return { ...s, added: s.added.map((r) => (r.id === id ? { ...r, ...patch } : r)) }
      }
      return { ...s, overrides: { ...s.overrides, [id]: { ...(s.overrides[id] || {}), ...patch } } }
    })
  }

  function add(rec) {
    setStore((s) => ({ ...s, added: [...s.added, rec] }))
    setAdding(false)
  }

  function remove(id) {
    setStore((s) => ({ ...s, added: s.added.filter((r) => r.id !== id) }))
  }

  return (
    <>
      <PanelHead n="04" title="TRANSMUTATION ENGINE">
        Da condição desfavorável ao caminho de solução. Um registo só passa a «resolvido» com um acontecimento verificável.
      </PanelHead>

      <div className="rx-cors">
        {engine.correspondences.map((c) => (
          <div key={c.key} className="rx-cor">
            <span className="rx-glyph">{c.glyph}{'\uFE0E'}</span>
            <b>{c.name}</b><small>{c.force}</small>
          </div>
        ))}
      </div>

      <div className="rx-records">
        {records.map((r) => (
          <Record key={r.id} r={r} cors={engine.correspondences} onUpdate={(p) => update(r.id, p)} onRemove={r.reference ? null : () => remove(r.id)} />
        ))}
      </div>

      {adding ? (
        <NewRecord cors={engine.correspondences} onSave={add} onCancel={() => setAdding(false)} />
      ) : (
        <button className="rx-ghost rx-add" onClick={() => setAdding(true)}>+ NOVO REGISTO</button>
      )}
      <p className="rx-fine">Registos novos e atualizações ficam guardados apenas neste dispositivo. Não inserir números de processo, moradas ou documentos.</p>
    </>
  )
}

function Record({ r, cors, onUpdate, onRemove }) {
  const c = corOf(cors, r.correspondence)
  const [ev, setEv] = useState('')
  const [evDate, setEvDate] = useState(() => new Date().toISOString().slice(0, 10))
  const hasEvents = (r.events || []).length > 0

  function addEvent(e) {
    e.preventDefault()
    if (!ev.trim()) return
    onUpdate({ events: [...(r.events || []), { date: evDate, text: ev.trim() }] })
    setEv('')
  }

  return (
    <article className={`rx-record is-${r.status}`}>
      <header>
        <span className="rx-glyph is-lg">{c.glyph}{'\uFE0E'}</span>
        <div>
          <p className="rx-kicker">{c.name.toUpperCase()} · {c.force.toUpperCase()}{r.reference && <span className="rx-tag">REFERÊNCIA</span>}</p>
          <h3>{r.situation}</h3>
        </div>
        <select
          className={`rx-status is-${r.status}`}
          value={r.status}
          onChange={(e) => onUpdate({ status: e.target.value })}
          aria-label="Estado atual"
        >
          {Object.entries(STATUS).map(([k, v]) => (
            <option key={k} value={k} disabled={k === 'resolvido' && !hasEvents}>{v}{k === 'resolvido' && !hasEvents ? ' (requer evento)' : ''}</option>
          ))}
        </select>
      </header>

      <div className="rx-flow">
        <div><dt>Situação identificada</dt><dd>{r.situation}</dd></div>
        <div><dt>Origem / contexto conhecido</dt><dd>{r.origin || '—'}</dd></div>
        <div className="rx-flow-arrow" aria-hidden="true">{c.glyph}{'\uFE0E'}</div>
        <div><dt>Solução pretendida</dt><dd>{r.solution || '—'}</dd></div>
      </div>

      {(r.actions || []).length > 0 && (
        <div className="rx-actions">
          <dt>Ações concretas</dt>
          <ul>{r.actions.map((a, i) => <li key={i}>{a}</li>)}</ul>
        </div>
      )}

      <div className="rx-events">
        <dt>Acontecimentos verificáveis</dt>
        {hasEvents ? (
          <ul>{r.events.map((e, i) => <li key={i}><time>{e.date}</time>{e.text}</li>)}</ul>
        ) : (
          <p className="rx-empty">Nenhum acontecimento verificável registado.</p>
        )}
        <form onSubmit={addEvent} className="rx-inline">
          <input type="date" value={evDate} onChange={(e) => setEvDate(e.target.value)} />
          <input placeholder="Registar acontecimento verificável…" value={ev} onChange={(e) => setEv(e.target.value)} />
          <button className="rx-ghost" type="submit">REGISTAR</button>
        </form>
      </div>
      {onRemove && <button className="rx-link-btn" onClick={onRemove}>remover registo</button>}
    </article>
  )
}

function NewRecord({ cors, onSave, onCancel }) {
  const [f, setF] = useState({ situation: '', origin: '', correspondence: 'fogo', solution: '', actions: '' })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  function submit(e) {
    e.preventDefault()
    if (!f.situation.trim()) return
    onSave({
      id: 'loc-' + Date.now().toString(36),
      situation: f.situation.trim(),
      origin: f.origin.trim(),
      correspondence: f.correspondence,
      solution: f.solution.trim(),
      actions: f.actions.split('\n').map((s) => s.trim()).filter(Boolean),
      status: 'por-confirmar',
      events: [],
    })
  }
  return (
    <form className="rx-record rx-new" onSubmit={submit}>
      <p className="rx-kicker">NOVO REGISTO</p>
      <label>Situação identificada<textarea required rows="2" value={f.situation} onChange={set('situation')} /></label>
      <label>Origem ou contexto conhecido<textarea rows="2" value={f.origin} onChange={set('origin')} /></label>
      <label>Correspondência alquímica
        <select value={f.correspondence} onChange={set('correspondence')}>
          {cors.map((c) => <option key={c.key} value={c.key}>{c.name} — {c.force}</option>)}
        </select>
      </label>
      <label>Solução pretendida<textarea rows="2" value={f.solution} onChange={set('solution')} /></label>
      <label>Ações concretas (uma por linha)<textarea rows="3" value={f.actions} onChange={set('actions')} /></label>
      <div className="rx-row">
        <button className="rx-ghost" type="submit">TRANSMUTAR</button>
        <button className="rx-link-btn" type="button" onClick={onCancel}>cancelar</button>
      </div>
    </form>
  )
}
