import { useState } from 'react'
import { useLanguage } from '../../i18n/LanguageProvider.jsx'

// Componente reutilizável — o formulário de contacto completo, com o seu
// próprio estado. `onSubmitted` é opcional (usado pelo Sprint 1 para o
// evento de analytics da submissão, sem acoplar este componente ao GA4).
export default function ContactForm({ onSubmitted }) {
  const { t } = useLanguage()
  const [form, setForm] = useState({
    nome: '', email: '', telefone: '', empresa: '', website: '',
    setor: '', objetivo: '', origem: '', mensagem: '',
  })
  const [sent, setSent] = useState(false)

  const TEXT_FIELDS = [
    { label: t('contactForm.nome'), key: 'nome', type: 'text', placeholder: t('contactForm.nomePlaceholder') },
    { label: t('contactForm.email'), key: 'email', type: 'email', placeholder: t('contactForm.emailPlaceholder') },
    { label: t('contactForm.telefone'), key: 'telefone', type: 'tel', placeholder: t('contactForm.telefonePlaceholder') },
    { label: t('contactForm.empresa'), key: 'empresa', type: 'text', placeholder: t('contactForm.empresaPlaceholder') },
  ]

  const SELECT_FIELDS = [
    { label: t('contactForm.setor'), key: 'setor', opts: t('contactForm.setorOpts') },
    { label: t('contactForm.objetivo'), key: 'objetivo', opts: t('contactForm.objetivoOpts') },
  ]

  const ORIGEM_OPTS = t('contactForm.origemOpts')

  const handleSubmit = (e) => {
    e.preventDefault()
    setSent(true)
    onSubmitted?.(form)
  }

  if (sent) {
    return (
      <div className="fade-in" style={{ marginTop: '3rem', textAlign: 'center', padding: '3rem', background: 'var(--card)', border: '0.5px solid var(--border)', borderRadius: '20px', maxWidth: '480px' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🌊</div>
        <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", marginBottom: '0.5rem' }}>{t('contactForm.sentTitle')}</h3>
        <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>{t('contactForm.sentDesc')}</p>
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
        <label className="form-label">{t('contactForm.website')}</label>
        <input
          className="form-input" type="text" placeholder={t('contactForm.websitePlaceholder')}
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
            <option value="">{t('contactForm.select')}</option>
            {opts.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>
      ))}

      <div className="form-group">
        <label className="form-label">{t('contactForm.origem')}</label>
        <select className="form-select" value={form.origem} onChange={(e) => setForm({ ...form, origem: e.target.value })}>
          <option value="">{t('contactForm.select')}</option>
          {ORIGEM_OPTS.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>

      <div className="form-group form-full">
        <label className="form-label">{t('contactForm.mensagem')}</label>
        <textarea
          className="form-input" rows="4" placeholder={t('contactForm.mensagemPlaceholder')}
          value={form.mensagem} onChange={(e) => setForm({ ...form, mensagem: e.target.value })}
        />
      </div>

      <button type="submit" className="form-submit">{t('contactForm.submit')}</button>
      <p className="form-privacy">{t('contactForm.privacy')}</p>
    </form>
  )
}
