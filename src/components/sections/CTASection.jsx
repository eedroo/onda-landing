import Button from '../ui/Button.jsx'

// Bloco de conversão final — título + subtítulo + botão, centrado. Repete-se
// (de propósito: é o padrão de conversão único do site) em Home (3x) e
// Software (1x). `wave`/`label` são opcionais porque nem toda a instância os
// usa (Home's #cta-final tem emoji + eyebrow, Software's #sw-cta não).
// `luz`: o bloco ganha a Luz Maré oficial do DS (.o-luz .o-luz--mare,
// gradiente com grão) — usado no CTA final das páginas interiores. A Home
// não o usa: o seu #cta-final tem fundo próprio (ver Home.jsx). Regra do
// DS: uma Luz por peça, por isso só numa instância por página.
export default function CTASection({ id, wave, label, title, titleStyle, titleClassName, sub, subStyle, buttonLabel, buttonHref, buttonStyle, buttonOnClick, note, luz = false, className }) {
  return (
    <section id={id}>
      <div className={[luz ? 'cta-inner cta-luz o-luz o-luz--mare fade-in' : 'cta-inner fade-in', className].filter(Boolean).join(' ')}>
        {wave && <div className="cta-wave-big">{wave}</div>}
        {label && <p className="section-label">{label}</p>}
        <h2 className={['section-title', titleClassName].filter(Boolean).join(' ')} style={titleStyle}>{title}</h2>
        {sub && <p className="section-sub cta-sub" style={subStyle}>{sub}</p>}
        <Button variant="primary" href={buttonHref} style={buttonStyle} onClick={buttonOnClick}>{buttonLabel}</Button>
        {note && <p className="cta-note">{note}</p>}
      </div>
    </section>
  )
}
