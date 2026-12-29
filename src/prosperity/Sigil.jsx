import { useId } from 'react'
import { SIGIL_SRC, SIGIL_SIZE } from './data.js'

// O ficheiro original nunca é rodado, deformado nem redesenhado. Toda a vida
// (Sol, órbitas, nós, corrente, brilho) é um SVG transparente por cima,
// alinhado às coordenadas da própria imagem (1254 × 1254).
const C = { x: 627, y: 621 }
const NODES = [[627, 124], [975, 283], [1120, 621], [981, 950], [627, 1126], [273, 950], [136, 621], [279, 283]]
const SPHERES = [[498, 350], [758, 350], [919, 508], [919, 740], [758, 897], [498, 897], [335, 740], [335, 508]]
// segue a fita do infinito desenhada na imagem
const INFINITY = 'M627 621 C560 621 520 545 425 545 C350 545 325 585 325 621 C325 657 350 697 425 697 C520 697 560 621 627 621 C694 621 734 545 829 545 C904 545 929 585 929 621 C929 657 904 697 829 697 C734 697 694 621 627 621 Z'

// Zona da imagem correspondente a cada uma das sete camadas.
function LayerMark({ n }) {
  if (n === 1) return <circle cx={C.x} cy={C.y} r="601" strokeWidth="16" />
  if (n === 2) return NODES.map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="82" strokeWidth="8" className="is-filled" />)
  if (n === 3) return <><circle cx={C.x} cy={C.y} r="300" strokeWidth="110" className="is-soft" />{SPHERES.map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="28" strokeWidth="6" />)}</>
  if (n === 4) return <circle cx={C.x} cy={C.y} r="515" strokeWidth="60" className="is-soft" />
  if (n === 5) return <path d={INFINITY} strokeWidth="14" />
  if (n === 6) return <><path d="M627 345 L712 472 A172 172 0 0 1 712 770 L627 905 L542 770 A172 172 0 0 1 542 472 Z" strokeWidth="8" className="is-filled" /></>
  return <circle cx={C.x} cy={C.y} r="108" strokeWidth="8" className="is-filled" />
}

export default function Sigil({ size = 440, state = 'dormant', layer = null, label = 'Hypersigil PROSPERITY.exe' }) {
  const uid = useId().replace(/:/g, '')
  return (
    <div className={`px-sigil is-${state}`} style={{ '--size': `${size}px` }}>
      <div className="px-aura" aria-hidden="true" />
      <img src={SIGIL_SRC} alt={label} width={SIGIL_SIZE} height={SIGIL_SIZE} draggable="false" />
      <svg viewBox={`0 0 ${SIGIL_SIZE} ${SIGIL_SIZE}`} aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}s`}>
            <stop offset="0" stopColor="#fff3c9" stopOpacity=".95" />
            <stop offset=".25" stopColor="#ffd27a" stopOpacity=".5" />
            <stop offset="1" stopColor="#e2a53a" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}n`}>
            <stop offset="0" stopColor="#ffe6a6" stopOpacity=".75" />
            <stop offset="1" stopColor="#ffca62" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* órbitas subtis: linhas finas que circulam; a imagem fica imóvel */}
        <g className="px-orbit is-a"><circle cx={C.x} cy={C.y} r="560" /><circle cx={C.x} cy={C.y - 560} r="5" className="px-orbiter" /></g>
        <g className="px-orbit is-b"><circle cx={C.x} cy={C.y} r="452" /><circle cx={C.x + 452} cy={C.y} r="5" className="px-orbiter is-green" /></g>
        <g className="px-orbit is-c"><circle cx={C.x} cy={C.y} r="232" /><circle cx={C.x - 232} cy={C.y} r="4" className="px-orbiter" /></g>

        {/* Infinite Current: FLOW (ouro) e WEALTH (esmeralda) */}
        <path d={INFINITY} pathLength="1000" className="px-current" />
        <path d={INFINITY} pathLength="1000" className="px-current is-green" />

        {NODES.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="86" fill={`url(#${uid}n)`} className="px-node-pulse" style={{ animationDelay: `${i * 1.1}s` }} />
        ))}
        {SPHERES.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="42" fill={`url(#${uid}n)`} className="px-node-pulse is-small" style={{ animationDelay: `${i * 0.8 + 0.4}s` }} />
        ))}

        <circle cx={C.x} cy={C.y} r="190" fill={`url(#${uid}s)`} className="px-sun" />

        {layer && <g className="px-layer" key={layer}><LayerMark n={layer} /></g>}
      </svg>
    </div>
  )
}
