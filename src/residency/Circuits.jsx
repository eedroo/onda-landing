// Correntes elétricas douradas: traços de circuito que convergem para o centro.
const TRACES = [
  'M-600 -120 H-380 L-320 -60 H-190',
  'M-600 90 H-420 L-350 20 H-200',
  'M-560 260 L-400 260 L-300 160 L-180 160',
  'M600 -140 H400 L330 -70 H190',
  'M600 70 H430 L360 0 H205',
  'M560 280 L410 280 L310 170 L185 170',
  'M-140 -420 V-300 L-80 -240 V-200',
  'M150 -420 V-310 L90 -250 V-200',
  'M-120 420 V310 L-70 250 V200',
  'M130 420 V300 L80 240 V200',
]

export default function Circuits() {
  return (
    <svg className="rx-circuits" viewBox="-600 -420 1200 840" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {TRACES.map((d, i) => (
        <g key={i}>
          <path d={d} className="rx-trace" />
          <path d={d} className="rx-trace-current" style={{ animationDelay: `${-i * 0.45}s`, animationDuration: `${3.2 + (i % 4) * 0.6}s` }} />
        </g>
      ))}
      {TRACES.map((d, i) => {
        const m = d.match(/M(-?\d+) (-?\d+)/)
        return <circle key={`n${i}`} cx={m[1]} cy={m[2]} r="4" className="rx-trace-node" />
      })}
    </svg>
  )
}
