import { useEffect, useRef, useState } from 'react'
import Sigil from './Sigil.jsx'
import ForceRing from './ForceRing.jsx'
import { FORCES } from './data.js'

const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`

// ACTIVATED (passos cronometrados) → INTEGRATION (registo). `review` é o bloco
// de factos reais mostrado na Weekly Convergence.
export default function Rite({ rite, audio, review, onFinish, onAbort }) {
  const { steps } = rite
  const [pos, setPos] = useState({ step: 0, left: steps[0].seconds })
  const [phase, setPhase] = useState('activated')
  const [playing, setPlaying] = useState(true)
  const [volume, setVolume] = useState(0.6)
  const [reflection, setReflection] = useState('')
  const [nextAction, setNextAction] = useState('')
  const [error, setError] = useState(false)
  const root = useRef(null)
  const unique = rite.type === 'consecration'
  const cur = steps[pos.step]

  useEffect(() => { root.current?.focus() }, [phase])
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [])

  useEffect(() => {
    if (phase !== 'activated' || !playing) return undefined
    const t = setInterval(() => setPos((p) => ({ ...p, left: p.left - 1 })), 1000)
    return () => clearInterval(t)
  }, [phase, playing])

  useEffect(() => {
    if (phase === 'activated' && pos.left <= 0) goTo(pos.step + 1)
  }, [pos]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (phase === 'activated') audio.setSilence(Boolean(cur.silence))
  }, [phase, cur, audio])

  function goTo(i) {
    if (i >= steps.length) {
      audio.resume()
      audio.stop(7)
      setPhase('integration')
      return
    }
    const k = Math.max(0, i)
    setPos({ step: k, left: steps[k].seconds })
  }

  function togglePlay() {
    if (playing) audio.pause(); else audio.resume()
    setPlaying(!playing)
  }

  function finish() {
    // se o browser não gravar, a reflexão não se perde: fica-se aqui
    if (!onFinish({ reflection: reflection.trim(), nextAction: nextAction.trim() })) setError(true)
  }

  const before = steps.slice(0, pos.step).reduce((n, s) => n + s.seconds, 0)
  const total = steps.reduce((n, s) => n + s.seconds, 0)
  const elapsed = before + (cur.seconds - pos.left)
  const forceStep = cur.force ?? (rite.type === 'transmutation' ? (pos.step === 0 ? -1 : FORCES.length) : null)

  return (
    <div className={`rx-ritual px-rite is-${phase}`} role="dialog" aria-modal="true" aria-label={rite.name} ref={root} tabIndex={-1}>
      <header className="rx-ritual-bar">
        <span className="rx-kicker">{rite.name}{rite.subject && rite.type !== 'transmutation' ? ` · ${rite.subject}` : ''}</span>
        {phase === 'activated' && <button className="rx-link-btn" onClick={() => { audio.stop(3); onAbort() }}>interromper</button>}
      </header>

      {phase === 'activated' ? (
        <section className="rx-ritual-stage">
          {forceStep !== null
            ? <ForceRing active={forceStep}><Sigil size={150} state="high" label="" /></ForceRing>
            : <Sigil size={unique ? 420 : 320} state="high" layer={cur.layer} />}
          <div className="rx-step px-step" key={pos.step}>
            <p className="rx-kicker">{String(pos.step + 1).padStart(2, '0')}/{String(steps.length).padStart(2, '0')} · {cur.label}</p>
            <p className={cur.quote ? 'rx-step-quote' : 'rx-step-text'}>{cur.text}</p>
            {cur.review && review}
          </div>
          <div className="rx-player">
            <button className="rx-ghost" onClick={() => goTo(pos.step - 1)} disabled={pos.step === 0} aria-label="Passo anterior">◁</button>
            <button className="rx-ghost rx-play" onClick={togglePlay}>{playing ? 'PAUSE' : 'PLAY'}</button>
            <button className="rx-ghost" onClick={() => goTo(pos.step + 1)} aria-label="Passo seguinte">▷</button>
            <label className="rx-volume">
              <span>VOL</span>
              <input type="range" min="0" max="1" step="0.01" value={volume} onChange={(e) => { setVolume(Number(e.target.value)); audio.setVolume(Number(e.target.value)) }} />
            </label>
            <span className="rx-time">{mmss(Math.max(0, pos.left))} · {mmss(Math.max(0, total - elapsed))} restantes</span>
          </div>
          <div className="rx-progress"><i style={{ width: `${(elapsed / total) * 100}%` }} /></div>
        </section>
      ) : (
        <section className="rx-ritual-stage is-center">
          <Sigil size={unique ? 340 : 200} state={unique ? 'high' : 'online'} />
          <p className="rx-kicker">{unique ? 'CONSECRATION COMPLETE' : 'INTEGRATION'}</p>
          <h2 className="rx-ritual-title">{unique ? 'HYPERSIGIL ONLINE' : rite.name}</h2>
          <p className="rx-lede">{unique
            ? 'O ato está feito e não precisa de ser repetido. O sigilo permanece simbolicamente ativo.'
            : 'O som recolhe-se. O que ficou?'}</p>
          <label className="rx-reflect">
            <span className="rx-kicker">REFLEXÃO (OPCIONAL)</span>
            <textarea rows="3" value={reflection} maxLength={2000} onChange={(e) => setReflection(e.target.value)} />
          </label>
          {!unique && (
            <label className="rx-reflect">
              <span className="rx-kicker">PRÓXIMA AÇÃO CONCRETA (OPCIONAL)</span>
              <input className="px-input" value={nextAction} maxLength={200} onChange={(e) => setNextAction(e.target.value)} placeholder="Fica no registo como ação planeada" />
            </label>
          )}
          {error && <p className="px-error" role="alert">O browser não deixou gravar. Liberta espaço ou sai do modo privado e tenta de novo.</p>}
          <button className="rx-enter-btn" onClick={finish}>
            <span className="rx-enter-frame" aria-hidden="true" />{unique ? 'SELAR E ENTRAR' : 'REGISTAR E REGRESSAR'}
          </button>
        </section>
      )}
    </div>
  )
}
