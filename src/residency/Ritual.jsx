import { useEffect, useMemo, useRef, useState } from 'react'
import GreatMap from './GreatMap.jsx'
import Sigil from './Sigil.jsx'

// Estados: INITIATING → ACTIVATED → INTEGRATION → (DORMANT, no Terminal).
const INITIATING_SECONDS = 9

function buildSteps(s, a) {
  return [
    { kind: 'guided', label: 'Protocolo de abertura', list: a.opening, seconds: 90 },
    { kind: 'guided', label: 'Intenção-mãe', text: a.motherIntention, quote: true, seconds: 60 },
    { kind: 'guided', label: `Semana ${String(s.week).padStart(2, '0')} — ${s.name}`, text: s.focus, seconds: 45 },
    { kind: 'guided', label: 'Visualização guiada', text: s.visualization, seconds: 180 },
    { kind: 'contemplation', label: 'Contemplação · silêncio', text: s.contemplation, seconds: 120, silence: true },
    { kind: 'guided', label: 'Afirmação', text: `«${s.affirmation}»`, quote: true, seconds: 60 },
    { kind: 'contemplation', label: 'Contemplação', text: 'Repetir a afirmação em silêncio, ao ritmo da respiração.', seconds: 120 },
    { kind: 'guided', label: 'Campo universal de bênçãos', text: a.blessingField, seconds: 75 },
    { kind: 'guided', label: 'Protocolo de encerramento', list: a.closing, seconds: 60 },
  ]
}

const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`

export default function Ritual({ session, activation, audio, onFinish, onAbort }) {
  const [phase, setPhase] = useState('initiating')
  const [step, setStep] = useState(0)
  const [left, setLeft] = useState(INITIATING_SECONDS)
  const [playing, setPlaying] = useState(true)
  const [volume, setVolume] = useState(0.6)
  const [reflection, setReflection] = useState('')
  const steps = useMemo(() => buildSteps(session, activation), [session, activation])
  const total = steps.reduce((n, s) => n + s.seconds, 0)
  const tick = useRef(null)

  // relógio único: conta o estado INITIATING e cada passo do ACTIVATED
  useEffect(() => {
    if (phase === 'integration' || !playing) return
    tick.current = setInterval(() => setLeft((t) => Math.max(0, t - 1)), 1000)
    return () => clearInterval(tick.current)
  }, [phase, playing])

  useEffect(() => {
    if (left > 0) return
    if (phase === 'initiating') { setPhase('activated'); setStep(0); setLeft(steps[0].seconds) }
    else if (phase === 'activated') goTo(step + 1)
  }, [left]) // eslint-disable-line react-hooks/exhaustive-deps

  // momentos de silêncio
  useEffect(() => {
    if (phase === 'activated') audio.setSilence(Boolean(steps[step]?.silence))
  }, [phase, step, steps, audio])

  function goTo(i) {
    if (i >= steps.length) { integrate(); return }
    const k = Math.max(0, i)
    setStep(k)
    setLeft(steps[k].seconds)
  }

  function integrate() {
    audio.stop(7)
    setPhase('integration')
  }

  function togglePlay() {
    if (playing) audio.pause(); else audio.resume()
    setPlaying(!playing)
  }

  function changeVolume(v) {
    setVolume(v)
    audio.setVolume(v)
  }

  const elapsed = steps.slice(0, step).reduce((n, s) => n + s.seconds, 0) + (steps[step].seconds - left)
  const cur = steps[step]

  return (
    <div className={`rx-ritual is-${phase}`} role="dialog" aria-modal="true" aria-label={`Ritual — ${phase}`}>
      <div className="rx-ritual-map" aria-hidden="true"><GreatMap phase={phase} compact /></div>

      <header className="rx-ritual-bar">
        <span className="rx-kicker">STATE · {phase.toUpperCase()}</span>
        <span className="rx-kicker">SEMANA {String(session.week).padStart(2, '0')} — {session.name}</span>
        {phase !== 'integration' && <button className="rx-link-btn" onClick={() => { audio.stop(3); onAbort() }}>interromper</button>}
      </header>

      {phase === 'initiating' && (
        <section className="rx-ritual-stage is-center">
          <Sigil size={220} glow="rising" />
          <p className="rx-kicker">INITIATING</p>
          <h2 className="rx-ritual-title">{session.name}</h2>
          <p className="rx-lede">{session.focus}</p>
          <div className="rx-progress"><i style={{ width: `${(1 - left / INITIATING_SECONDS) * 100}%` }} /></div>
          <p className="rx-fine">As correntes intensificam-se · os sete núcleos acendem-se · o ambiente sonoro prepara-se</p>
        </section>
      )}

      {phase === 'activated' && (
        <section className="rx-ritual-stage">
          <Sigil size={200} glow="high" />
          <div className={`rx-step is-${cur.kind}`} key={step}>
            <p className="rx-kicker">{String(step + 1).padStart(2, '0')}/{String(steps.length).padStart(2, '0')} · {cur.label}</p>
            {cur.list ? (
              <ol>{cur.list.map((s, i) => <li key={i}>{s}</li>)}</ol>
            ) : (
              <p className={cur.quote ? 'rx-step-quote' : 'rx-step-text'}>{cur.text}</p>
            )}
            {cur.kind === 'contemplation' && <p className="rx-fine">contemplação — sem orientação, apenas presença</p>}
          </div>

          <div className="rx-player">
            <button className="rx-ghost" onClick={() => goTo(step - 1)} disabled={step === 0} aria-label="Passo anterior">◁</button>
            <button className="rx-ghost rx-play" onClick={togglePlay}>{playing ? 'PAUSE' : 'PLAY'}</button>
            <button className="rx-ghost" onClick={() => goTo(step + 1)} aria-label="Passo seguinte">▷</button>
            <label className="rx-volume">
              <span>VOL</span>
              <input type="range" min="0" max="1" step="0.01" value={volume} onChange={(e) => changeVolume(Number(e.target.value))} />
            </label>
            <span className="rx-time">{mmss(left)} · {mmss(total - elapsed)} restantes</span>
          </div>
          <div className="rx-progress"><i style={{ width: `${(elapsed / total) * 100}%` }} /></div>
        </section>
      )}

      {phase === 'integration' && (
        <section className="rx-ritual-stage is-center">
          <Sigil size={180} glow="subtle" />
          <p className="rx-kicker">INTEGRATION</p>
          <h2 className="rx-ritual-title">{session.name}</h2>
          <p className="rx-lede">O som recolhe-se. A luz baixa devagar. A sessão fica registada.</p>
          <label className="rx-reflect">
            <span className="rx-kicker">REFLEXÃO (OPCIONAL)</span>
            <textarea rows="4" value={reflection} onChange={(e) => setReflection(e.target.value)} placeholder="O que ficou desta sessão…" />
          </label>
          <button className="rx-enter-btn" onClick={() => onFinish(reflection.trim())}>
            <span className="rx-enter-frame" aria-hidden="true" />REGISTAR E REGRESSAR
          </button>
        </section>
      )}
    </div>
  )
}
