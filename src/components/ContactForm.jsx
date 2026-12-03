import { useState } from 'react'

const TEXT_FIELDS = [
  { label: 'Nome completo', key: 'nome', type: 'text', placeholder: 'O seu nome' },
  { label: 'Email profissional', key: 'email', type: 'email', placeholder: 'email@empresa.com' },
  { label: 'Telefone', key: 'telefone', type: 'tel', placeholder: '+351 9XX XXX XXX' },
  { label: 'Nome da empresa', key: 'empresa', type: 'text', placeholder: 'Nome da empresa' },
]

const SELECT_FIELDS = [
  { label: 'Setor de atividade', key: 'setor', opts: ['Serviços', 'Saúde', 'Hotelaria', 'Restauração', 'Turismo', 'Wellness', 'Retalho', 'E-commerce', 'Imobiliário', 'Tecnologia', 'Outro'] },
  { label: 'O que procura?', key: 'objetivo', opts: ['Website', 'E-commerce', 'Software personalizado', 'Sistema de gestão', 'Automação', 'Inteligência Artificial', 'Presença digital', 'Google Ads', 'Ainda não sei'] },
]

const ORIGEM_OPTS = ['Google', 'Redes Sociais', 'Recomendação', 'Outro']

// Componente reutilizável — o formulário de contacto completo, com o seu
// próprio estado. `onSubmitted` é opcional (usado pelo Sprint 1 para o
// evento de analytics da submissão, sem acoplar este componente ao GA4).
export default function ContactForm({ onSubmitted }) {
  const [form, setForm] = useState({
    nome: '', email: '', telefone: '', empresa: '', website: '',
    setor: '', objetivo: '', origem: '', mensagem: '',
  })
  const [sent, setSent] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setSent(true)
    onSubmitted?.(form)
  }

  if (sent) {
    return (
      <div className="fade-in" style={{ marginTop: '3rem', textAlign: 'center', padding: '3rem', background: 'var(--card)', border: '0.5px solid var(--border)', borderRadius: '20px', maxWidth: '480px' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🌊</div>
        <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", marginBottom: '0.5rem' }}>Mensagem enviada!</h3>
        <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>Entramos em contacto em 24 horas úteis.</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="form-grid fade-in">
      {TEXT_FIELDS.map(({ label, key, type, placeholder }) => (
        <div key={key} className="form-group">
          <label className="form-label">{label}</label>
          <input
            className="form-input" type={type} placeholder={placeholder}
            value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} required
          />
        </div>
      ))}

      <div className="form-group form-full">
        <label className="form-label">Website ou Instagram</label>
        <input
          className="form-input" type="text" placeholder="www.empresa.com ou @empresa"
          value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })}
        />
      </div>

      {SELECT_FIELDS.map(({ label, key, opts }) => (
        <div key={key} className="form-group">
          <label className="form-label">{label}</label>
          <select
            className="form-select" value={form[key]}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })} required
          >
            <option value="">Selecionar</option>
            {opts.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>
      ))}

      <div className="form-group">
        <label className="form-label">Como nos conheceu</label>
        <select className="form-select" value={form.origem} onChange={(e) => setForm({ ...form, origem: e.target.value })}>
          <option value="">Selecionar</option>
          {ORIGEM_OPTS.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>

      <div className="form-group form-full">
        <label className="form-label">Conte-nos brevemente o que pretende resolver</label>
        <textarea
          className="form-input" rows="4" placeholder="Descreva o que gostaria de melhorar, organizar ou resolver no seu negócio"
          value={form.mensagem} onChange={(e) => setForm({ ...form, mensagem: e.target.value })}
        />
      </div>

      <button type="submit" className="form-submit">Enviar mensagem →</button>
      <p className="form-privacy">Os seus dados são tratados com confidencialidade. Consulte a nossa política de privacidade.</p>
    </form>
  )
}
