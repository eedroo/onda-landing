import { useEffect, useRef, useState } from 'react'
import { createAudio } from '../residency/audio.js'
import Sigil from './Sigil.jsx'
import GreatMap from './GreatMap.jsx'
import ForceRing from './ForceRing.jsx'
import Rite from './Rite.jsx'
import Streams from './Streams.jsx'
import Register from './Register.jsx'
import System from './System.jsx'
import { Metrics } from './Metrics.jsx'
import { LAYERS } from './data.js'
import { buildRite, riteMinutes } from './rites.js'
import * as S from './store.js'

const TABS = [
  { id: 'sigil', name: 'HYPERSIGIL' },
  { id: 'map', name: 'GREAT MAP' },
  { id: 'rites', name: 'RITUAIS' },
  { id: 'streams', name: 'REVENUE NETWORK' },
  { id: 'register', name: 'REGISTO' },
  { id: 'system', name: 'SISTEMA' },
]

// Estado persistente. update() parte sempre do que está no disco (outro
// separador pode ter gravado) e só muda o ecrã se a gravação resultar.
function useStore(seeds) {
  const read = () => {
    const s = S.load()
    return s.streams ? s : { ...s, streams: S.seedStreams(seeds) }
  }
  const [state, setState] = useState(read)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const onStorage = (e) => { if (e.key === S.KEY || e.key === null) setState(read()) }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  function update(fn) {
    const next = fn(read())
    try { S.save(next) } catch { setFailed(true); return false }
    setFailed(false)
    setState(next)
    return true
  }
  return { state, update, failed }
}

export default function Terminal({ content, onLogout }) {
  const { state, update, failed } = useStore(content.streams)
  const [tab, setTab] = useState('sigil')
  const [rite, setRite] = useState(null)
  const audioRef = useRef(null)

  const online = Boolean(state.activatedAt)
  const now = new Date()
  const today = S.riteSince(state, 'daily', new Date(now.getFullYear(), now.getMonth(), now.getDate()))
  const week = S.riteSince(state, 'weekly', S.weekStart(now))
  const headline = buildRite(online ? 'daily' : 'consecration', content)

  // o áudio nasce dentro do clique (sem autoplay)
  function begin(type, ctx) {
    const r = buildRite(type, content, ctx)
    const audio = createAudio()
    audio.start(r.tone, 6)
    audioRef.current = audio
    setRite(r)
  }

  function finish({ reflection, nextAction }) {
    const date = new Date().toISOString()
    const ok = update((s) => ({
      ...s,
      activatedAt: s.activatedAt || (rite.type === 'consecration' ? date : null),
      rites: [...s.rites, { id: S.newId(), type: rite.type, date, subject: rite.subject, reflection }],
      entries: nextAction
        ? [...s.entries, { id: S.newId(), type: 'action', done: false, date: S.dayKey(), title: nextAction, note: '', streamId: rite.streamId, domain: null }]
        : s.entries,
    }))
    if (ok) setRite(null)
    return ok
  }

  const weekFacts = <Metrics s={S.summarize(state.entries, { from: S.weekStart(now), to: now })} />

  return (
    <div className="rx-term">
      <header className="rx-term-bar">
        <span className="rx-brand">PROSPERITY<em>.exe</em></span>
        <span className="rx-top-status px-status"><i /> {online ? 'HYPERSIGIL ONLINE' : 'AWAITING ACTIVATION'}</span>
        <button className="rx-ghost" onClick={onLogout}>CLOSE SESSION</button>
      </header>
      <nav className="rx-tabs" aria-label="Secções">
        {TABS.map((t, i) => (
          <button key={t.id} className={tab === t.id ? 'is-on' : ''} onClick={() => setTab(t.id)} aria-current={tab === t.id ? 'page' : undefined}>
            <span>{String(i + 1).padStart(2, '0')}</span>{t.name}
          </button>
        ))}
      </nav>
      {failed && !rite && <p className="px-error px-banner" role="alert">A última alteração não foi gravada: o browser recusou o armazenamento.</p>}

      <section className="rx-initiate">
        <div>
          <p className="rx-kicker">{online ? (today ? 'HOJE · FEITA' : 'HOJE') : 'ATO ÚNICO'}</p>
          <p className="rx-initiate-name">{headline.name}{online && ` · ${headline.subject}`} <small>{headline.focus}</small></p>
        </div>
        <button className="rx-enter-btn is-sm" onClick={() => begin(headline.type)}>
          <span className="rx-enter-frame" aria-hidden="true" />{online ? (today ? 'REPETIR' : 'ATIVAR O DIA') : 'ATIVAR O HYPERSIGIL'}
        </button>
      </section>

      <main className="rx-panel" key={tab}>
        {tab === 'sigil' && <SigilPanel state={state} />}
        {tab === 'map' && (
          <>
            <PanelHead title="GREAT MAP">O símbolo de um lado, os factos registados do outro.</PanelHead>
            <GreatMap renderReal={(level, item) => <RealFacts level={level} item={item} state={state} onOpen={setTab} />} />
          </>
        )}
        {tab === 'rites' && <RitesPanel state={state} content={content} week={week} today={today} online={online} onBegin={begin} />}
        {tab === 'streams' && <Streams state={state} update={update} onActivate={online ? (stream) => begin('stream', { stream }) : null} />}
        {tab === 'register' && <Register state={state} update={update} />}
        {tab === 'system' && <System state={state} update={update} />}
      </main>

      {rite && <Rite rite={rite} audio={audioRef.current} review={weekFacts} onFinish={finish} onAbort={() => setRite(null)} />}
    </div>
  )
}

export function PanelHead({ title, children }) {
  return (
    <header className="rx-panel-head">
      <h2>{title}</h2>
      {children && <p className="rx-lede">{children}</p>}
    </header>
  )
}

function SigilPanel({ state }) {
  const [layer, setLayer] = useState(null)
  return (
    <div className="px-sigil-panel">
      <div>
        <Sigil size={560} state={state.activatedAt ? 'online' : 'dormant'} layer={layer} />
        <p className="rx-fine">{state.activatedAt ? `Ativo desde ${S.formatDay(state.activatedAt)}` : 'À espera do ato de consagração'}</p>
      </div>
      <ol className="px-layers">
        {LAYERS.map((l, i) => (
          <li key={l.id}>
            <button className={layer === l.id ? 'is-on' : ''} aria-pressed={layer === l.id} onClick={() => setLayer(layer === l.id ? null : l.id)}>
              <span>{i + 1}</span><b>{l.name}</b><small>{l.desc}</small>
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}

// Factos reais associados a cada ponto do mapa (só registos do utilizador).
function RealFacts({ level, item, state, onOpen }) {
  const { entries, streams } = state
  let body = null
  if (level === '2') body = <Metrics s={S.summarize(entries, { domain: item.id })} />
  if (level === '3') {
    const list = S.flatten(streams, item.id)
    body = (
      <>
        <ul className="px-chips">{list.map(({ stream }) => <li key={stream.id}>{stream.name}</li>)}</ul>
        <Metrics s={S.summarize(entries, { streamIds: list.map((x) => x.stream.id) })} />
        <button className="rx-link-btn" onClick={() => onOpen('streams')}>configurar fontes</button>
      </>
    )
  }
  if (level === '4') body = <Metrics s={S.summarize(entries)} only={item.id === 'flow' ? ['received', 'sales'] : ['wealth']} />
  if (level === '5') body = <Metrics s={S.summarize(entries)} />
  if (!body) return null
  return (
    <div className="px-real">
      <span className="rx-kind is-fact">REGISTO REAL</span>
      {body}
    </div>
  )
}

function RitesPanel({ state, content, week, today, online, onBegin }) {
  const active = state.streams.filter((s) => !s.archived)
  const [streamId, setStreamId] = useState(active[0]?.id || '')
  const [obstacle, setObstacle] = useState('')
  const stream = active.find((s) => s.id === streamId) || active[0]
  const min = (type, ctx) => `${riteMinutes(buildRite(type, content, ctx))} MIN`
  const lock = !online

  return (
    <>
      <PanelHead title="RITUAIS">{lock ? 'Os rituais abrem depois de ativar o Hypersigil.' : 'Cada um termina, se quiseres, numa ação concreta.'}</PanelHead>
      <div className="px-rites">
        <section className="rx-card">
          <p className="rx-kicker">DAILY ACTIVATION · {min('daily')}</p>
          <p>{content.rites.daily.focus}</p>
          <p className="px-state">{today ? 'Feita hoje' : 'Por fazer hoje'}</p>
          <button className="rx-ghost" disabled={lock} onClick={() => onBegin('daily')}>INICIAR</button>
        </section>
        <section className="rx-card">
          <p className="rx-kicker">WEEKLY CONVERGENCE · {min('weekly')}</p>
          <p>{content.rites.weekly.focus}</p>
          <p className="px-state">{week ? `Feita a ${S.formatDay(week.date)}` : 'Por fazer esta semana'}</p>
          <button className="rx-ghost" disabled={lock} onClick={() => onBegin('weekly')}>INICIAR</button>
        </section>
        <section className="rx-card">
          <p className="rx-kicker">STREAM ACTIVATION · {min('stream', { stream: { id: '', name: '' } })}</p>
          <p>{content.rites.stream.focus}</p>
          <label className="px-field">Fonte
            <select className="px-input" value={stream?.id || ''} onChange={(e) => setStreamId(e.target.value)}>
              {active.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
          <button className="rx-ghost" disabled={lock || !stream} onClick={() => onBegin('stream', { stream })}>INICIAR</button>
        </section>
        <form className="rx-card px-transmute" onSubmit={(e) => { e.preventDefault(); if (obstacle.trim() && !lock) { onBegin('transmutation', { obstacle: obstacle.trim() }); setObstacle('') } }}>
          <ForceRing><span className="rx-glyph is-lg">{'△\uFE0E'}</span></ForceRing>
          <div>
            <p className="rx-kicker">TRANSMUTATION · {min('transmutation', { obstacle: '' })}</p>
            <p>{content.rites.transmutation.focus}</p>
            <label className="px-field">O que está parado?
              <input className="px-input" value={obstacle} maxLength={200} onChange={(e) => setObstacle(e.target.value)} placeholder="Uma frase chega" />
            </label>
            <button className="rx-ghost" disabled={lock || !obstacle.trim()}>TRANSMUTAR</button>
          </div>
        </form>
      </div>

      {state.rites.length > 0 && (
        <section className="px-history">
          <p className="rx-kicker">HISTÓRICO RITUAL <span className="rx-kind is-intention">SIMBÓLICO</span></p>
          <ul>
            {[...state.rites].reverse().slice(0, 30).map((r) => (
              <li key={r.id}>
                <time>{S.formatDay(r.date)}</time>
                <span><b>{content.rites[r.type].name}</b>{r.subject && ` · ${r.subject}`}{r.reflection && <em>«{r.reflection}»</em>}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
