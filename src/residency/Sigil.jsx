import { useState } from 'react'
import { SIGIL_SRC } from './data.js'

// Core Sigil — usa EXCLUSIVAMENTE o ficheiro gráfico oficial. Não é
// redesenhado nem deslocado (permanece estável); só o brilho respira. Enquanto o ficheiro não
// existir, mostra-se um marcador explícito em vez de um símbolo inventado.
export default function Sigil({ size = 320, glow = 'normal' }) {
  const [missing, setMissing] = useState(false)
  return (
    <div className={`rx-sigil is-${glow}`} style={{ width: size, height: size }}>
      <div className="rx-sigil-aura" aria-hidden="true" />
      {missing ? (
        <div className="rx-sigil-missing" role="img" aria-label="Core Sigil — ficheiro oficial em falta">
          <span>CORE SIGIL</span>
          <small>ficheiro oficial em falta<br />public/residency/core-sigil.webp</small>
        </div>
      ) : (
        <img src={SIGIL_SRC} alt="Core Sigil" onError={() => setMissing(true)} draggable="false" />
      )}
    </div>
  )
}
