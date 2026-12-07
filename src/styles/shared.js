import { tokensCss } from '../design-system/tokens.js'

// Estilos partilhados por TODAS as páginas — tokens de cor, reset, tipografia
// base, nav (desktop + hambúrguer mobile), footer, form-grid (ContactForm) e
// utilitários (.fade-in, .sr-only). Cada página injeta isto + o seu próprio
// CSS específico via <style dangerouslySetInnerHTML>. Qualquer classe daqui
// (nav-*, footer-*, form-*, fade-in, sr-only) é contrato partilhado — mudar
// aqui afeta todas as páginas.
export const sharedCss = tokensCss + `
  @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Inter:wght@300;400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --black:    #080808;
    --offwhite: #F0EEE8;
    --muted:    #888680;
    --accent:   #3D8EFF;
    --card:     #111111;
    --border:   rgba(255,255,255,0.08);
  }

  html { scroll-behavior: smooth; }

  body {
    background: var(--black);
    color: var(--offwhite);
    font-family: 'Inter', sans-serif;
    font-size: 16px;
    line-height: 1.65;
    overflow-x: hidden;
  }

  h1,h2,h3,h4,h5 {
    font-family: 'Space Grotesk', sans-serif;
    line-height: 1.1;
    letter-spacing: -0.02em;
  }

  /* ── NAV ── */
  nav {
    position: fixed; top: 0; left: 0; right: 0; z-index: 100;
    display: flex; align-items: center; justify-content: space-between;
    padding: 1.25rem 2.5rem;
    transition: background 0.4s, backdrop-filter 0.4s;
  }
  nav.scrolled {
    background: rgba(8,8,8,0.85);
    backdrop-filter: blur(16px);
    border-bottom: var(--hairline);
  }
  .nav-logo {
    font-family: 'Space Grotesk', sans-serif;
    font-weight: 700; font-size: 2rem;
    letter-spacing: -0.04em; color: var(--offwhite);
    text-decoration: none;
  }
  .nav-links {
    display: flex; gap: 2.5rem; list-style: none;
  }
  .nav-links a {
    color: rgba(240,238,232,0.55); text-decoration: none;
    font-size: 1.3rem; font-weight: 400;
    letter-spacing: 0.01em;
    transition: color var(--transition-fast);
  }
  .nav-links a:hover { color: var(--offwhite); }
  .nav-cta {
    background: transparent;
    border: 1px solid rgba(255,255,255,0.2);
    color: var(--offwhite);
    padding: 0.55rem 1.4rem;
    border-radius: var(--radius-pill);
    font-size: 0.9rem; font-weight: 500;
    cursor: pointer; transition: all 0.25s;
    font-family: 'Inter', sans-serif;
    text-decoration: none;
    letter-spacing: 0.01em;
  }
  .nav-cta:hover {
    background: var(--offwhite);
    color: var(--black);
    border-color: var(--offwhite);
  }
  .nav-right { display: flex; align-items: center; gap: 1.25rem; }
  .nav-lang-desktop {
    color: rgba(240,238,232,0.55); text-decoration: none;
    font-size: 0.85rem; font-weight: 500; letter-spacing: 0.04em;
    transition: color var(--transition-fast);
  }
  .nav-lang-desktop:hover { color: var(--offwhite); }

  /* ── MOBILE NAV (hambúrguer) ── */
  .mobile-nav-toggle {
    display: none;
    flex-direction: column; justify-content: center; gap: 5px;
    width: 2.5rem; height: 2.5rem;
    background: transparent; border: none; cursor: pointer;
    padding: 0; z-index: 101;
  }
  .mobile-nav-toggle-bar {
    display: block; width: 100%; height: 1.5px;
    background: var(--offwhite); border-radius: 2px;
    transition: transform var(--transition-fast), opacity var(--transition-fast);
  }
  .mobile-nav-toggle[aria-expanded="true"] .mobile-nav-toggle-bar:nth-child(1) {
    transform: translateY(6.5px) rotate(45deg);
  }
  .mobile-nav-toggle[aria-expanded="true"] .mobile-nav-toggle-bar:nth-child(2) { opacity: 0; }
  .mobile-nav-toggle[aria-expanded="true"] .mobile-nav-toggle-bar:nth-child(3) {
    transform: translateY(-6.5px) rotate(-45deg);
  }
  .mobile-nav-overlay {
    position: fixed; inset: 0; z-index: 99;
    background: rgba(8,8,8,0.98); backdrop-filter: blur(12px);
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    gap: 2.5rem;
  }
  .mobile-nav-links {
    list-style: none; display: flex; flex-direction: column;
    align-items: center; gap: 1.75rem;
  }
  .mobile-nav-links a {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1.6rem; font-weight: 600; color: var(--offwhite); text-decoration: none;
  }
  .mobile-nav-lang {
    color: var(--muted); text-decoration: none; font-size: 0.95rem;
    letter-spacing: 0.04em; border: var(--hairline);
    padding: 0.5rem 1.25rem; border-radius: var(--radius-pill);
  }

  /* ── BOTÕES (CTA — qualquer página) ── */
  .btn-primary {
    background: var(--offwhite);
    color: var(--black);
    border: 1px solid transparent;
    padding: 0.85rem 2rem;
    border-radius: var(--radius-pill);
    font-size: 0.95rem; font-weight: 600;
    cursor: pointer; transition: all 0.25s;
    font-family: 'Space Grotesk', sans-serif;
    text-decoration: none; display: inline-block;
  }
  .btn-primary:hover {
    background: transparent;
    color: var(--offwhite);
    border-color: rgba(255,255,255,0.35);
    transform: translateY(-1px);
  }
  .btn-ghost {
    background: transparent;
    color: var(--offwhite);
    border: 1px solid var(--border);
    padding: 0.85rem 2rem;
    border-radius: var(--radius-pill);
    font-size: 0.95rem; font-weight: 500;
    cursor: pointer; transition: all var(--transition-fast);
    font-family: 'Space Grotesk', sans-serif;
    text-decoration: none; display: inline-block;
  }
  .btn-ghost:hover { border-color: rgba(255,255,255,0.4); }

  /* ── SECTIONS (tipografia base de qualquer secção, em qualquer página) ── */
  section { padding: 7rem 2.5rem; }
  .section-label {
    font-size: 0.75rem; letter-spacing: 0.14em;
    text-transform: uppercase; color: var(--accent);
    margin-bottom: 1rem;
  }
  .section-title {
    font-size: var(--text-h2);
    font-weight: 700; color: var(--offwhite);
    margin-bottom: 1rem;
  }
  .section-sub {
    font-size: 1rem; color: var(--muted);
    max-width: 520px; line-height: 1.7;
  }

  /* ── COMPARAÇÃO (genérico vs. "o que a Onda constrói"/personalizado) ──
     Editorial, sem caixas: duas colunas tipográficas separadas por uma
     linha fina — ver nota em ComparisonSection.jsx. */
  .comparison-columns {
    display: grid; grid-template-columns: 1fr auto 1fr;
    gap: var(--space-2xl); margin-top: var(--space-2xl); align-items: start;
  }
  .comparison-divider { width: 0.5px; background: var(--border); align-self: stretch; }
  .comparison-col-title {
    font-family: 'Space Grotesk', sans-serif; font-size: 0.75rem; font-weight: 600;
    letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: var(--space-lg);
  }
  .comparison-col-title-generic { color: var(--muted); }
  .comparison-col-title-custom { color: var(--accent); }
  .comparison-items { display: flex; flex-direction: column; }
  .comparison-item {
    padding: var(--space-sm) 0; border-bottom: var(--hairline);
  }
  .comparison-item:last-child { border-bottom: none; padding-bottom: 0; }
  .comparison-item-generic { color: var(--muted); text-decoration: line-through; font-size: 0.95rem; }
  .comparison-item-custom { color: var(--offwhite); font-size: 1.15rem; font-family: 'Space Grotesk', sans-serif; }

  /* ── FAQ (FaqAccordion) ── */
  .faq-grid {
    display: grid; grid-template-columns: 1fr 1fr; gap: 1px; margin-top: 3rem;
    border: var(--hairline); border-radius: var(--radius-lg); overflow: hidden;
  }
  .faq-item { background: var(--card); padding: 2rem; cursor: pointer; transition: background var(--transition-fast); }
  .faq-item:hover { background: #151515; }
  .faq-q {
    font-family: 'Space Grotesk', sans-serif; font-size: 0.95rem; font-weight: 600;
    color: var(--offwhite); margin-bottom: 0.75rem;
    display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem;
  }
  .faq-toggle {
    width: 22px; height: 22px; flex-shrink: 0; border-radius: 50%;
    border: var(--hairline); display: flex; align-items: center; justify-content: center;
    font-size: 1rem; color: var(--accent); transition: transform var(--transition-base);
  }
  .faq-item.open .faq-toggle { transform: rotate(45deg); }
  .faq-a {
    font-size: 0.875rem; color: var(--muted); line-height: 1.7;
    max-height: 0; overflow: hidden; transition: max-height 0.4s ease;
  }
  .faq-item.open .faq-a { max-height: 300px; }

  /* ── FORM (ContactForm) ── */
  .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-top: 3rem; }
  .form-full { grid-column: 1 / -1; }
  .form-group { display: flex; flex-direction: column; gap: 0.4rem; }
  .form-label { font-size: 0.78rem; font-weight: 500; letter-spacing: 0.05em; color: var(--muted); text-transform: uppercase; }
  .form-input, .form-select {
    background: var(--card); border: var(--hairline); color: var(--offwhite);
    padding: 0.75rem 1rem; border-radius: var(--radius-sm); font-size: 0.9rem; font-family: 'Inter', sans-serif;
    transition: border-color var(--transition-fast); appearance: none; -webkit-appearance: none;
  }
  .form-input:focus, .form-select:focus { outline: none; border-color: var(--accent); }
  .form-input::placeholder { color: rgba(136,134,128,0.5); }
  .form-select option { background: #111; color: var(--offwhite); }
  .form-submit {
    grid-column: 1 / -1; background: var(--offwhite); color: var(--black); border: none;
    padding: 1rem 2rem; border-radius: var(--radius-pill); font-size: 1rem; font-weight: 600;
    font-family: 'Space Grotesk', sans-serif; cursor: pointer; transition: all var(--transition-fast);
    margin-top: 1rem; width: 100%;
  }
  .form-submit:hover { opacity: 0.88; transform: translateY(-1px); }
  .form-privacy { grid-column: 1 / -1; font-size: 0.78rem; color: var(--muted); text-align: center; margin-top: 0.5rem; }

  /* ── CTA SECTION (CTASection) ── */
  .cta-inner { max-width: 680px; margin: 0 auto; }
  .cta-wave-big { font-size: 5rem; line-height: 1; margin-bottom: var(--space-md); }
  .cta-sub { margin: 0 auto var(--space-xl); text-align: center; }
  .cta-note { margin-top: var(--space-lg); font-size: 0.82rem; color: var(--muted); }

  /* ── COMPARISON NOTE (ComparisonSection) ── */
  .comparison-note { margin-top: var(--space-xl); font-size: 0.9rem; color: var(--muted); max-width: 680px; line-height: 1.7; }

  /* ── TAG (etiqueta pequena — Creative.Onda, funcionalidades, stack tecnológica) ── */
  .tag {
    background: rgba(255,255,255,0.05); border: var(--hairline); color: var(--muted);
    padding: 0.4rem 0.9rem; border-radius: var(--radius-pill); font-size: 0.8rem;
  }

  /* ── FOOTER ── */
  footer {
    border-top: var(--hairline); padding: 3rem 2.5rem;
    display: flex; align-items: center; justify-content: space-between;
  }
  .footer-logo { font-family: 'Space Grotesk', sans-serif; font-weight: 700; font-size: 1.3rem; letter-spacing: -0.02em; color: var(--offwhite); }
  .footer-links { display: flex; gap: 2rem; list-style: none; }
  .footer-links a { font-size: 0.85rem; color: var(--muted); text-decoration: none; transition: color var(--transition-fast); }
  .footer-links a:hover { color: var(--offwhite); }
  .footer-copy { font-size: 0.78rem; color: var(--muted); }

  /* ── FADE IN ── */
  .fade-in { opacity: 0; transform: translateY(24px); transition: opacity 0.7s ease, transform 0.7s ease; }
  .fade-in.visible { opacity: 1; transform: translateY(0); }

  /* Quem pede menos movimento vê o conteúdo logo, sem a transição de
     entrada — aplica-se a qualquer página que use .fade-in (inclui as
     sections do Sprint 3). Não toca nas animações próprias da Home
     (Three.js do Hero, scroll storytelling do Problema) — isso fica para
     uma passagem de acessibilidade dedicada, não parte deste sprint. */
  @media (prefers-reduced-motion: reduce) {
    .fade-in { opacity: 1; transform: none; transition: none; }
  }

  /* Visualmente oculto, mas presente no texto extraído por leitores de
     ecrã e crawlers — usado para repor o espaço que um <br/> não dá ao
     innerText/textContent entre linhas de um título. */
  .sr-only {
    position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
    overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0;
  }

  @media (max-width: 900px) {
    nav { padding: 1rem 1.5rem; }
    .nav-links { display: none; }
    .nav-lang-desktop { display: none; }
    .mobile-nav-toggle { display: flex; }
    .nav-logo { font-size: 1.5rem; }
    .nav-right { gap: 0.75rem; }
    .nav-cta { padding: 0.5rem 1rem; font-size: 0.82rem; }
    .form-grid { grid-template-columns: 1fr; }
    footer { flex-direction: column; gap: 2rem; text-align: center; }
    .footer-links { flex-wrap: wrap; justify-content: center; }
    section { padding: 5rem 1.5rem; }
    .comparison-columns { grid-template-columns: 1fr; }
    .comparison-divider { width: 100%; height: 0.5px; }
    .faq-grid { grid-template-columns: 1fr; }
  }

  /* Ecrãs muito estreitos (360px e afins): o CTA do nav perde o texto e
     fica só o ícone, para nunca sobrepor o logótipo nem o hambúrguer —
     testado explicitamente a 360px. */
  @media (max-width: 400px) {
    nav { padding: 0.85rem 1rem; }
    .nav-logo { font-size: 1.25rem; }
    .nav-right { gap: 0.5rem; }
    .nav-cta {
      padding: 0; width: 2.25rem; height: 2.25rem;
      display: flex; align-items: center; justify-content: center;
      font-size: 0; border-radius: 50%;
    }
    .nav-cta::before { content: '✉️'; font-size: 1.05rem; }
    .mobile-nav-toggle { width: 2.25rem; height: 2.25rem; }
  }
`;
