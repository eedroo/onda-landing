import { useState } from 'react'
import { SOURCE, FORCES, DOMAINS, GROUPS, TREASURES, MATERIAL, LOOP } from './data.js'

const TIERS = [
  { level: '0', name: 'THE SOURCE', items: [{ ...SOURCE, glyph: '☼' }] },
  { level: '1', name: 'THE SEVEN FORCES', items: FORCES.map((f) => ({ ...f, desc: `${f.quality}. Uma das sete forças que alimentam o movimento.` })) },
  { level: '2', name: 'THE SIX DOMAINS', items: DOMAINS },
  { level: '3', name: 'THE REVENUE NETWORK', items: GROUPS },
  { level: '4', name: 'THE TWO TREASURES', items: TREASURES },
  { level: '5', name: 'THE MATERIAL WORLD', items: [MATERIAL] },
]

const xs = (n) => Array.from({ length: n }, (_, i) => ((i + 0.5) / n) * 1000)

// Correntes entre dois níveis: tudo o que está em cima alimenta o que vem abaixo.
function Flow({ from, to, active }) {
  const lines = xs(from).flatMap((a) => xs(to).map((b) => `M${a} 0 C${a} 50 ${b} 50 ${b} 100`))
  return (
    <svg className={`px-flow${active ? ' is-on' : ''}`} viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
      {lines.map((d, i) => <path key={d} d={d} />)}
      {lines.map((d, i) => (i % 3 === 0 || lines.length < 8) && (
        <path key={`c${d}`} d={d} pathLength="100" className="px-flow-current" style={{ animationDelay: `${-i * 0.63}s` }} />
      ))}
    </svg>
  )
}

// `renderReal(tier, item)` acrescenta, no terminal, os factos registados.
export default function GreatMap({ renderReal }) {
  const [sel, setSel] = useState({ tier: 0, id: SOURCE.id })
  const item = TIERS[sel.tier].items.find((i) => i.id === sel.id)

  return (
    <div className="px-map">
      <div className="px-tiers">
        {TIERS.map((t, ti) => (
          <div key={t.level}>
            {ti > 0 && <Flow from={TIERS[ti - 1].items.length} to={t.items.length} active={sel.tier === ti || sel.tier === ti - 1} />}
            <section className={`px-tier is-t${ti}`} aria-label={t.name}>
              {ti > 0 && ti < 5 && <p className="px-tier-name"><span>{t.level}</span>{t.name}</p>}
              <div className="px-tier-row" style={{ gridTemplateColumns: `repeat(${t.items.length}, minmax(0, 1fr))` }}>
                {t.items.map((i) => (
                  <button
                    key={i.id}
                    className={`px-mnode${sel.tier === ti && sel.id === i.id ? ' is-on' : ''}`}
                    aria-pressed={sel.tier === ti && sel.id === i.id}
                    onClick={() => setSel({ tier: ti, id: i.id })}
                  >
                    {i.glyph && <span className="px-mglyph" aria-hidden="true">{`${i.glyph}\uFE0E`}</span>}
                    <b>{i.short || i.name}</b>
                  </button>
                ))}
              </div>
            </section>
          </div>
        ))}
      </div>

      <aside className="px-detail" aria-live="polite" key={`${sel.tier}${sel.id}`}>
        <p className="rx-kicker">NÍVEL {TIERS[sel.tier].level} · {TIERS[sel.tier].name}</p>
        <h3>{item.name}</h3>
        <p>{item.desc}</p>
        {item.items && <ul className="px-chips">{item.items.map((x) => <li key={x}>{x}</li>)}</ul>}
        <span className="rx-kind is-intention">SIMBÓLICO</span>
        {renderReal?.(TIERS[sel.tier].level, item)}
      </aside>

      <div className="px-loop">
        <p className="rx-kicker">THE ETERNAL CURRENT</p>
        <ol>{LOOP.map((l, i) => <li key={l} style={{ '--i': i }}>{l}</li>)}</ol>
      </div>
    </div>
  )
}
