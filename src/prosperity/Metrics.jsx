import { formatCents } from './store.js'

const ITEMS = [
  { id: 'actions', name: 'Ações feitas' },
  { id: 'results', name: 'Resultados' },
  { id: 'received', name: 'Recebido', money: true },
  { id: 'sales', name: 'Vendas por receber', money: true },
  { id: 'wealth', name: 'Guardado', money: true },
]

// Só apresenta o que foi registado à mão; nunca estima nem projeta.
export function Metrics({ s, only }) {
  return (
    <dl className="px-metrics">
      {ITEMS.filter((i) => !only || only.includes(i.id)).map((i) => (
        <div key={i.id}><dt>{i.name}</dt><dd>{i.money ? formatCents(s[i.id]) : s[i.id]}</dd></div>
      ))}
    </dl>
  )
}
