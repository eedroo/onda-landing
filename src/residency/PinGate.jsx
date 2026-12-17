import { useEffect, useRef, useState } from 'react'

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clr', '0', 'ok']

export default function PinGate({ onSuccess, onClose }) {
  const [pin, setPin] = useState('')
  const [state, setState] = useState('idle') // idle | checking | denied | error | unconfigured
  const inputRef = useRef(null)

  useEffect(() => { inputRef.current?.focus() }, [])
  // teclado físico funciona sempre, mesmo com o foco num botão do teclado virtual
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') { onClose(); return }
      if (e.target === inputRef.current) return
      if (/^\d$/.test(e.key)) { e.preventDefault(); press(e.key) }
      else if (e.key === 'Backspace') { e.preventDefault(); setPin((v) => v.slice(0, -1)); setState('idle') }
      else if (e.key === 'Enter') { e.preventDefault(); submit() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  async function submit(e) {
    e?.preventDefault()
    if (pin.length < 4 || state === 'checking') return
    setState('checking')
    try {
      const r = await fetch('/api/residency/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ pin }),
      })
      if (r.ok) { onSuccess(); return }
      setPin('')
      setState(r.status === 503 ? 'unconfigured' : r.status === 401 || r.status === 400 ? 'denied' : 'error')
    } catch {
      setState('error')
    }
  }

  function press(k) {
    if (k === 'clr') { setPin(''); setState('idle'); return }
    if (k === 'ok') { submit(); return }
    if (pin.length < 12) { setPin(pin + k); setState('idle') }
  }

  const msg = {
    idle: 'INSERT ACCESS PIN',
    checking: 'VERIFYING SIGNATURE…',
    denied: 'ACCESS DENIED',
    error: 'SERVER UNREACHABLE',
    unconfigured: 'TERMINAL NOT CONFIGURED',
  }[state]

  return (
    <div className="rx-modal" role="dialog" aria-modal="true" aria-label="Autenticação por PIN">
      <form className={`rx-pin is-${state}`} onSubmit={submit}>
        <button type="button" className="rx-pin-close" onClick={onClose} aria-label="Fechar">×</button>
        <p className="rx-kicker">RITUAL TERMINAL · AUTH</p>
        <div className="rx-pin-seal" aria-hidden="true"><span /></div>
        <label className="rx-pin-msg" htmlFor="rx-pin-input">{msg}</label>
        <input
          id="rx-pin-input"
          ref={inputRef}
          className="rx-pin-input"
          type="password"
          inputMode="numeric"
          autoComplete="off"
          pattern="\d*"
          maxLength={12}
          value={pin}
          onChange={(e) => { setPin(e.target.value.replace(/\D/g, '').slice(0, 12)); setState('idle') }}
        />
        <div className="rx-pin-dots" aria-hidden="true">
          {Array.from({ length: Math.max(4, pin.length) }).map((_, i) => (
            <i key={i} className={i < pin.length ? 'is-on' : ''} />
          ))}
        </div>
        <div className="rx-pin-pad">
          {KEYS.map((k) => (
            <button
              type="button"
              key={k}
              className={`rx-key is-${k}`}
              onClick={() => press(k)}
              disabled={state === 'checking' || (k === 'ok' && pin.length < 4)}
            >
              {k === 'clr' ? 'CLR' : k === 'ok' ? 'ENTER' : k}
            </button>
          ))}
        </div>
        {state === 'unconfigured' && (
          <p className="rx-pin-note">Defina RESIDENCY_PIN nas variáveis de ambiente do servidor.</p>
        )}
      </form>
    </div>
  )
}
