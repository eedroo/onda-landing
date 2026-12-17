import { useRef, useState } from 'react'
import GreatMap from './GreatMap.jsx'
import Sigil from './Sigil.jsx'
import Engine from './Engine.jsx'
import Ritual from './Ritual.jsx'
import { createAudio } from './audio.js'
import { loadLog, saveSession, currentWeek, lastFor, formatDate } from './ritualStore.js'

const TABS = [
  { id: 'map', n: '01', name: 'GREAT MAP' },
  { id: 'sigil', n: '02', name: 'HYPERSIGIL' },
  { id: 'activation', n: '03', name: 'ACTIVATION FILE' },
  { id: 'engine', n: '04', name: 'TRANSMUTATION ENGINE' },
]

// DORMANT = este ecrã (repouso ativo). INITIATE RITUAL abre o Ritual.
export default function Terminal({ content, onLogout }) {
  const [tab, setTab] = useState('map')
  const [log, setLog] = useState(loadLog)
  const [ritual, setRitual] = useState(null) // sessão em curso
  const audioRef = useRef(null)
  const sessions = content.activation.sessions
  const week = currentWeek(log)
  const next = sessions.find((s) => s.week === week)

  // o áudio é criado dentro do clique (sem autoplay)
  function initiate(session) {
    const audio = createAudio()
    audio.start(session.tone, 9)
    audioRef.current = audio
    setRitual(session)
  }

  function finish(reflection) {
    setLog(saveSession({ week: ritual.week, date: new Date().toISOString(), reflection }))
    setRitual(null)
  }

  return (
    <div className="rx-term">
      <header className="rx-term-bar">
        <span className="rx-brand">RESIDENCY<em>.exe</em> <small>// RITUAL TERMINAL</small></span>
        <span className="rx-top-status"><i /> DORMANT</span>
        <button className="rx-ghost" onClick={onLogout}>CLOSE SESSION</button>
      </header>
      <nav className="rx-tabs" aria-label="Artefactos">
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'is-on' : ''} onClick={() => setTab(t.id)} aria-current={tab === t.id}>
            <span>{t.n}</span>{t.name}
          </button>
        ))}
      </nav>

      <section className="rx-initiate">
        <div>
          <p className="rx-kicker">SEMANA ATUAL · {String(week).padStart(2, '0')}/07</p>
          <p className="rx-initiate-name">{next.name} <small>{next.focus}</small></p>
        </div>
        <button className="rx-enter-btn is-sm" onClick={() => initiate(next)}>
          <span className="rx-enter-frame" aria-hidden="true" />INITIATE RITUAL
        </button>
      </section>

      <main className="rx-panel" key={tab}>
        {tab === 'map' && <MapPanel />}
        {tab === 'sigil' && <SigilPanel principle={content.principle} />}
        {tab === 'activation' && <ActivationPanel a={content.activation} cors={content.engine.correspondences} log={log} week={week} onInitiate={initiate} />}
        {tab === 'engine' && (
          <>
            <PanelHead n="04" title="TRANSMUTATION ENGINE">Os obstáculos identificados atravessam continuamente as oito correspondências e são transmutados em caminho de solução.</PanelHead>
            <Engine engine={content.engine} />
          </>
        )}
      </main>

      {ritual && (
        <Ritual
          session={ritual}
          activation={content.activation}
          audio={audioRef.current}
          onFinish={finish}
          onAbort={() => setRitual(null)}
        />
      )}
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
      <Sigil size={440} />
      <p className="rx-principle">{principle.en}<em>{principle.pt}</em></p>
    </div>
  )
}

function corOf(cors, key) {
  return cors.find((c) => c.key === key) || null
}

function ActivationPanel({ a, cors, log, week, onInitiate }) {
  const [open, setOpen] = useState(week)
  return (
    <>
      <PanelHead n="03" title="ACTIVATION FILE" />
      <section className="rx-intent">
        <p className="rx-kicker">INTENÇÃO-MÃE <span className="rx-kind is-intention">INTENÇÃO SIMBÓLICA</span></p>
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
        <p className="rx-kicker">SETE SESSÕES · UMA POR SEMANA · 10–15 MIN</p>
        {a.sessions.map((s) => {
          const c = corOf(cors, s.correspondence)
          const isOpen = open === s.week
          const done = lastFor(log, s.week)
          const count = log.filter((e) => e.week === s.week).length
          return (
            <article key={s.week} className={`rx-session${isOpen ? ' is-open' : ''}${done ? ' is-done' : ''}${s.week === week ? ' is-current' : ''}`}>
              <button onClick={() => setOpen(isOpen ? 0 : s.week)} aria-expanded={isOpen}>
                <span className="rx-glyph">{c ? `${c.glyph}\uFE0E` : '✶'}</span>
                <span className="rx-session-n">SEMANA {String(s.week).padStart(2, '0')}</span>
                <span className="rx-session-t">{s.name}</span>
                <span className="rx-session-state">{done ? `✓ ${formatDate(done.date)}` : s.week === week ? 'ATUAL' : ''}</span>
                <span className="rx-chev" aria-hidden="true">+</span>
              </button>
              {isOpen && (
                <div className="rx-session-body">
                  <p className="rx-focus">{s.focus}</p>
                  <dl>
                    {c && <><dt>Correspondência</dt><dd>{c.name} — {c.force}</dd></>}
                    <dt>Visualização guiada</dt><dd>{s.visualization}</dd>
                    <dt>Afirmação</dt><dd className="rx-affirm">«{s.affirmation}»</dd>
                    <dt>Contemplação</dt><dd>{s.contemplation}</dd>
                    <dt>Orientação sonora</dt><dd>{s.sound}</dd>
                    {done && <><dt>Registo</dt><dd>{count} sessão(ões) · última em {formatDate(done.date)}{done.reflection && <em className="rx-reflection">«{done.reflection}»</em>}</dd></>}
                  </dl>
                  <button className="rx-ghost rx-session-go" onClick={() => onInitiate(s)}>INITIATE · {s.name}</button>
                </div>
              )}
            </article>
          )
        })}
      </section>

      <section className="rx-intent is-field">
        <p className="rx-kicker">CAMPO UNIVERSAL DE BÊNÇÃOS · BLESSING FIELD</p>
        <blockquote>{a.blessingField}</blockquote>
      </section>
      <p className="rx-fine">As frequências e drones são elementos contemplativos, não ferramentas comprovadas de influência sobre decisões administrativas.</p>
    </>
  )
}
