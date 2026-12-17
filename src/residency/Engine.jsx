import { useEffect, useState } from 'react'

// TRANSMUTATION ENGINE — motor simbólico contínuo. Cada obstáculo já
// identificado percorre as oito correspondências sem parar; em cada estação
// é transmutado um passo mais, até à Quintessência (a solução). Depois o
// ciclo recomeça. Nada aqui é atualizado manualmente.
const R = 205
const STEP_MS = 4200

const KIND_LABEL = {
  fact: 'FACTO DOCUMENTADO',
  unconfirmed: 'POR CONFIRMAR',
  intention: 'INTENÇÃO SIMBÓLICA',
  action: 'AÇÃO PRÁTICA',
  achieved: 'RESULTADO ALCANÇADO',
}

function Kind({ k }) {
  return <span className={`rx-kind is-${k}`}>{KIND_LABEL[k]}</span>
}

export default function Engine({ engine }) {
  const { correspondences: cors, records } = engine
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const id = setInterval(() => setTick((t) => t + 1), reduce ? STEP_MS * 2 : STEP_MS)
    return () => clearInterval(id)
  }, [])

  const n = cors.length
  const station = tick % n
  const rec = records[Math.floor(tick / n) % records.length]
  const cor = cors[station]
  const isQuint = cor.key === 'quintessencia'

  return (
    <>
      <div className="rx-engine">
        <svg viewBox="-260 -260 520 520" aria-hidden="true">
          <defs>
            <radialGradient id="rxCrucible">
              <stop offset="0%" stopColor="#ffe9b0" stopOpacity=".55" />
              <stop offset="60%" stopColor="#c9a14a" stopOpacity=".12" />
              <stop offset="100%" stopColor="#c9a14a" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle r="250" className="rx-eng-outer" />
          <circle r={R} className="rx-eng-orbit" />
          <circle r={R} className="rx-eng-orbit-current" />
          <circle r="120" fill="url(#rxCrucible)" className="rx-breathe" />
          <circle r="120" className="rx-eng-crucible" />
          <g className="rx-spin-slow"><polygon points="0,-120 104,60 -104,60" className="rx-eng-tri" /><polygon points="0,120 104,-60 -104,-60" className="rx-eng-tri" /></g>
          {cors.map((c, i) => {
            const a = ((360 / n) * i - 90) * (Math.PI / 180)
            const x = Math.cos(a) * R
            const y = Math.sin(a) * R
            return (
              <g key={c.key} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} className={`rx-eng-st${i === station ? ' is-on' : ''}`}>
                <line x1="0" y1="0" x2={(-x * 0.42).toFixed(1)} y2={(-y * 0.42).toFixed(1)} className="rx-eng-ray" />
                <circle r="25" className="rx-eng-st-ring" />
                <text y="7" className="rx-eng-glyph">{c.glyph}{'\uFE0E'}</text>
              </g>
            )
          })}
          {/* o obstáculo em trânsito — rotação cumulativa, nunca recua */}
          <g style={{ transform: `rotate(${tick * (360 / n)}deg)`, transition: `transform ${STEP_MS * 0.55}ms cubic-bezier(.6,0,.3,1)` }}>
            <circle cx="0" cy={-R} r="34" className="rx-eng-token-halo" />
            <circle cx="0" cy={-R} r="6" className="rx-eng-token" />
          </g>
        </svg>
        <div className="rx-eng-core" key={tick}>
          <p className="rx-kicker">{cor.name.toUpperCase()} · {cor.force.toUpperCase()}</p>
          <p className={isQuint ? 'rx-eng-solution' : 'rx-eng-phrase'}>{rec.transmutations?.[cor.key] || rec.solution}</p>
        </div>
      </div>

      <article className="rx-record">
        <div className="rx-flow">
          <div>
            <dt>Situação identificada <Kind k={rec.situationKind || 'unconfirmed'} /></dt>
            <dd>{rec.situation}</dd>
            <dd className="rx-origin">{rec.origin}</dd>
          </div>
          <div className="rx-flow-arrow" aria-hidden="true">{cor.glyph}{'\uFE0E'}</div>
          <div>
            <dt>Solução pretendida <Kind k="intention" /></dt>
            <dd className="rx-eng-solution-sm">{rec.solution}</dd>
          </div>
        </div>
        {(rec.actions || []).length > 0 && (
          <div className="rx-actions">
            <dt>Ações concretas relacionadas <Kind k="action" /></dt>
            <ul>{rec.actions.map((a, i) => <li key={i}>{a}</li>)}</ul>
          </div>
        )}
      </article>
      <p className="rx-fine">Motor simbólico em transmutação contínua. Não requer atualização — a concretização real é o processo concluído e o cartão em casa.</p>
    </>
  )
}
