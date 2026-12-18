import { useId, useMemo, useState } from 'react'
import { NUCLEI, LINKS, LINK_LABELS, CENTER } from './data.js'

const R = 300 // raio dos núcleos
const FIELD_R = 430 // Blessing Field (camada exterior, não é núcleo)

function polar(i, total, r) {
  const a = (-90 + (360 / total) * i) * (Math.PI / 180)
  return { x: Math.cos(a) * r, y: Math.sin(a) * r }
}

// Curva entre dois núcleos, puxada ligeiramente para o centro.
function linkPath(p, q) {
  const mx = (p.x + q.x) / 2
  const my = (p.y + q.y) / 2
  const k = 0.55
  return `M${p.x.toFixed(1)} ${p.y.toFixed(1)} Q${(mx * k).toFixed(1)} ${(my * k).toFixed(1)} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`
}

const FIELD_TEXT =
  'BLESSING FIELD · CAMPO UNIVERSAL DE BÊNÇÃOS · NOTHING IS IGNORED · EVERYTHING IS TRANSMUTED · '

export default function GreatMap({ compact = false, phase = 'dormant' }) {
  const [hover, setHover] = useState(null)
  // ids SVG únicos por instância (pode haver dois mapas montados)
  const uid = useId().replace(/:/g, '')

  const pos = useMemo(() => {
    const m = {}
    NUCLEI.forEach((n, i) => { m[n.id] = polar(i, NUCLEI.length, R) })
    return m
  }, [])

  // heptagrama {7/3} — geometria sagrada de fundo
  const heptagram = useMemo(() => {
    const pts = []
    for (let k = 0; k < 7; k++) pts.push(polar((k * 3) % 7, 7, R))
    return 'M' + pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L') + ' Z'
  }, [])

  const isActive = (l) => hover && (l.a === hover || l.b === hover)

  return (
    <figure className={`rx-map is-${phase}${compact ? ' is-compact' : ''}`} aria-label="Great Map — sete núcleos e Blessing Field">
      <svg viewBox="-500 -500 1000 1000" role="img">
        <defs>
          <radialGradient id={`${uid}core`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff1c4" stopOpacity="0.95" />
            <stop offset="35%" stopColor="#e2b45a" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#e2b45a" stopOpacity="0" />
          </radialGradient>
          <filter id={`${uid}glow`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <path id={`${uid}field`} d={`M0 ${-FIELD_R} A${FIELD_R} ${FIELD_R} 0 1 1 -0.1 ${-FIELD_R}`} />
        </defs>

        {/* Blessing Field — camada exterior que envolve todos os núcleos */}
        <g className="rx-field">
          <circle r={FIELD_R + 22} className="rx-field-halo" />
          <circle r={FIELD_R - 18} className="rx-ring-dots" />
          <g className="rx-spin-slow">
            <text className="rx-field-text">
              <textPath href={`#${uid}field`} startOffset="0">{FIELD_TEXT.repeat(2)}</textPath>
            </text>
          </g>
        </g>

        {/* geometria sagrada */}
        <g className="rx-geometry">
          <circle r={R} />
          <circle r={R * 0.62} />
          <circle r={R * 0.3} />
          <path d={heptagram} className="rx-heptagram" />
          {NUCLEI.map((n) => (
            <line key={n.id} x1="0" y1="0" x2={pos[n.id].x} y2={pos[n.id].y} className="rx-spoke" />
          ))}
        </g>

        {/* ligações: cooperação, comunicação, circulação */}
        <g className="rx-links">
          {LINKS.map((l, i) => {
            const d = linkPath(pos[l.a], pos[l.b])
            const id = `${uid}L${i}`
            return (
              <g key={id} className={`rx-link is-${l.type}${isActive(l) ? ' is-active' : ''}${hover && !isActive(l) ? ' is-dim' : ''}`}>
                <path id={id} d={d} className="rx-link-base" />
                <path d={d} className="rx-link-current" style={{ animationDelay: `${-i * 0.7}s` }} />
                <circle r="3.2" className="rx-pulse" filter={`url(#${uid}glow)`}>
                  <animateMotion dur={`${5 + (i % 3) * 1.5}s`} begin={`${-i * 0.9}s`} repeatCount="indefinite">
                    <mpath href={`#${id}`} />
                  </animateMotion>
                </circle>
              </g>
            )
          })}
        </g>

        {/* centro: o resultado pretendido */}
        <g className="rx-center">
          <circle r="120" fill={`url(#${uid}core)`} className="rx-breathe" />
          <circle r="62" className="rx-center-ring" />
          <circle r="54" className="rx-center-ring is-thin" />
          <text y="-20" className="rx-center-kind">{CENTER.kind}</text>
          <text y="0" className="rx-center-title">{CENTER.title}</text>
          <text y="22" className="rx-center-sub">{CENTER.sub}</text>
        </g>

        {/* sete núcleos */}
        <g className="rx-nodes">
          {NUCLEI.map((n, idx) => {
            const p = pos[n.id]
            // rótulo fora do círculo: lateral à esquerda/direita, ou por cima/baixo
            const side = Math.abs(p.x) < 60 ? 'mid' : p.x > 0 ? 'right' : 'left'
            const anchor = side === 'mid' ? 'middle' : side === 'right' ? 'start' : 'end'
            const lx = side === 'mid' ? 0 : side === 'right' ? 40 : -40
            const ly = side === 'mid' ? (p.y < 0 ? -48 : 58) : (p.y < 0 ? -14 : 14)
            return (
              <g
                key={n.id}
                className={`rx-node${hover === n.id ? ' is-hover' : ''}`}
                transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`}
                style={{ '--i': idx }}
                onMouseEnter={() => setHover(n.id)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(n.id)}
                onBlur={() => setHover(null)}
                tabIndex={0}
              >
                <circle r="30" className="rx-node-halo" />
                <circle r="17" className="rx-node-ring" />
                <circle r="5" className="rx-node-core" filter={`url(#${uid}glow)`} />
                <text x={lx} y={ly - 18} textAnchor={anchor} className="rx-node-n">{n.n}</text>
                <text x={lx} y={ly + 2} textAnchor={anchor} className="rx-node-label">{n.name}</text>
              </g>
            )
          })}
        </g>
      </svg>
      {!compact && (
        <figcaption className="rx-legend">
          {Object.entries(LINK_LABELS).map(([k, v]) => (
            <span key={k} className={`is-${k}`}><i />{v}</span>
          ))}
          <span className="is-field"><i />Blessing Field</span>
        </figcaption>
      )}
    </figure>
  )
}
