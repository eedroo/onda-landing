import { useCallback, useEffect, useState } from 'react'
import Particles from './Particles.jsx'
import Circuits from './Circuits.jsx'
import GreatMap from './GreatMap.jsx'
import Sigil from './Sigil.jsx'
import PinGate from './PinGate.jsx'
import Terminal from './Terminal.jsx'

export default function Residency() {
  const [view, setView] = useState('public') // public | pin | terminal
  const [content, setContent] = useState(null)
  const [booting, setBooting] = useState(false)

  const loadSession = useCallback(async () => {
    try {
      const r = await fetch('/api/residency/session', { credentials: 'same-origin' })
      if (!r.ok) return false
      setContent(await r.json())
      return true
    } catch {
      return false
    }
  }, [])

  async function enter() {
    setBooting(true)
    const ok = await loadSession()
    setBooting(false)
    setView(ok ? 'terminal' : 'pin')
  }

  async function onAuth() {
    const ok = await loadSession()
    setView(ok ? 'terminal' : 'pin')
  }

  async function logout() {
    try { await fetch('/api/residency/session', { method: 'DELETE', credentials: 'same-origin' }) } catch { /* noop */ }
    setContent(null)
    setView('public')
  }

  useEffect(() => { window.scrollTo(0, 0) }, [view])

  if (view === 'terminal' && content) {
    return (
      <div className="rx-app">
        <Particles density={0.00005} />
        <Terminal content={content} onLogout={logout} />
      </div>
    )
  }

  return (
    <div className="rx-app">
      <Particles />
      <div className="rx-vignette" aria-hidden="true" />

      <header className="rx-top">
        <span className="rx-brand">RESIDENCY<em>.exe</em></span>
        <span className="rx-top-status"><i /> FIELD ACTIVE</span>
      </header>

      <main>
        <section className="rx-hero">
          <Circuits />
          <p className="rx-kicker rx-reveal">ARTEFACT 02 · HYPERSIGIL</p>
          <div className="rx-reveal rx-d1"><Sigil size={300} /></div>
          <h1 className="rx-title rx-reveal rx-d2">RESIDENCY<span>.exe</span></h1>
          <p className="rx-principle rx-reveal rx-d3">
            NOTHING IS IGNORED. EVERYTHING IS TRANSMUTED.
            <em>Nada é ignorado. Tudo é transmutado.</em>
          </p>
        </section>

        <section className="rx-section">
          <header className="rx-section-head">
            <p className="rx-kicker">ARTEFACT 01</p>
            <h2>GREAT MAP</h2>
            <p className="rx-lede">Sete núcleos em circulação. No centro, o resultado pretendido. À volta de tudo, o Blessing Field.</p>
          </header>
          <GreatMap />
        </section>

        <section className="rx-enter">
          <button className="rx-enter-btn" onClick={enter} disabled={booting}>
            <span className="rx-enter-frame" aria-hidden="true" />
            {booting ? 'OPENING…' : 'ENTER RITUAL TERMINAL'}
          </button>
          <p className="rx-fine">Acesso privado · autenticação por PIN</p>
        </section>
      </main>

      <footer className="rx-foot">
        <span>RESIDENCY.exe</span>
        <span>55% ALCHEMY · 45% TECHNOLOGY</span>
      </footer>

      {view === 'pin' && <PinGate onSuccess={onAuth} onClose={() => setView('public')} />}
    </div>
  )
}
