import { useCallback, useEffect, useState } from 'react'
import PinGate from '../residency/PinGate.jsx'
import Particles from './Particles.jsx'
import Sigil from './Sigil.jsx'
import GreatMap from './GreatMap.jsx'
import Terminal from './Terminal.jsx'
import { load } from './store.js'

const API = '/api/prosperity'

export default function Prosperity() {
  const [view, setView] = useState('public') // public | pin | terminal
  const [content, setContent] = useState(null)
  const [booting, setBooting] = useState(false)
  const online = view !== 'terminal' && Boolean(load().activatedAt)

  const openSession = useCallback(async () => {
    let ok = false
    try {
      const r = await fetch(`${API}/session`, { credentials: 'same-origin' })
      if (r.ok) { setContent(await r.json()); ok = true }
    } catch { /* sem sessão: pede o PIN */ }
    setView(ok ? 'terminal' : 'pin')
  }, [])

  async function enter() {
    setBooting(true)
    await openSession()
    setBooting(false)
  }

  async function logout() {
    try { await fetch(`${API}/session`, { method: 'DELETE', credentials: 'same-origin' }) } catch { /* noop */ }
    setContent(null)
    setView('public')
  }

  useEffect(() => { window.scrollTo(0, 0) }, [view])

  if (view === 'terminal' && content) {
    return (
      <div className="rx-app px">
        <Particles density={0.00004} />
        <Terminal content={content} onLogout={logout} />
      </div>
    )
  }

  return (
    <div className="rx-app px">
      <Particles />
      <div className="rx-vignette" aria-hidden="true" />
      <header className="rx-top">
        <span className="rx-brand">PROSPERITY<em>.exe</em></span>
        <span className="rx-top-status"><i /> {online ? 'HYPERSIGIL ONLINE' : 'AWAITING ACTIVATION'}</span>
      </header>

      <main>
        <section className="rx-hero">
          <div className="rx-reveal rx-d1"><Sigil size={520} state={online ? 'online' : 'dormant'} /></div>
          <h1 className="rx-title rx-reveal rx-d2">PROSPERITY<span>.exe</span></h1>
          <p className="rx-principle rx-reveal rx-d3">
            ALL DOORS ARE OPEN
            <em>Não existe uma única porta de entrada para a prosperidade.</em>
          </p>
        </section>

        <section className="rx-section">
          <header className="rx-section-head">
            <h2>GREAT MAP</h2>
            <p className="rx-lede">Da origem ao mundo material, e de volta. Toca num ponto para o abrir.</p>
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
        <span>PROSPERITY.exe</span>
        <span>SÍMBOLO, NÃO PROMESSA DE RESULTADOS</span>
      </footer>

      {view === 'pin' && <PinGate endpoint={`${API}/auth`} onSuccess={openSession} onClose={() => setView('public')} />}
    </div>
  )
}
