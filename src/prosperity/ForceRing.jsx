import { FORCES } from './data.js'

// Anel das sete forças. `active`: índice da força que o bloqueio atravessa.
export default function ForceRing({ active = -1, children }) {
  return (
    <div className="px-ring">
      <svg viewBox="-200 -200 400 400" aria-hidden="true">
        <circle r="150" className="px-ring-line" />
        <circle r="150" pathLength="100" className="px-ring-current" />
        {FORCES.map((f, i) => {
          const a = ((-90 + (360 / 7) * i) * Math.PI) / 180
          const state = i === active ? ' is-on' : i < active ? ' is-done' : ''
          return (
            <g key={f.id} className={`px-ring-node${state}`} transform={`translate(${(Math.cos(a) * 150).toFixed(1)} ${(Math.sin(a) * 150).toFixed(1)})`}>
              <circle r="24" />
              <text dy="7">{`${f.glyph}\uFE0E`}</text>
            </g>
          )
        })}
      </svg>
      <div className="px-ring-core">{children}</div>
    </div>
  )
}
