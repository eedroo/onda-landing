import { tokensCss } from '../design-system/tokens.js'

// Estilos partilhados por TODAS as páginas — tokens de cor, reset, tipografia
// base, nav (desktop + hambúrguer mobile), footer, form-grid (ContactForm) e
// utilitários (.fade-in, .sr-only). Cada página injeta isto + o seu próprio
// CSS específico via <style dangerouslySetInnerHTML>. Qualquer classe daqui
// (nav-*, footer-*, form-*, fade-in, sr-only) é contrato partilhado — mudar
// aqui afeta todas as páginas.
export const sharedCss = tokensCss + `
  /* Sprint 9 — as 4 fontes oficiais (Anton, Inter Tight, JetBrains Mono,
     Instrument Serif) já chegam via @onda/design-system/styles.css,
     importado uma única vez em src/main.jsx (ver Sprint 8 Fase 2). O
     @import do Google Fonts para Space Grotesk/Inter que estava aqui foi
     removido — essas famílias deixaram de ser usadas em qualquer ficheiro
     do site (ver var(--font-sans) abaixo). */

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --black:    #080808;
    --offwhite: #F0EEE8;
    --muted:    #888680;
    --card:     #111111;

    /* Sprint 9 — colisões de nome com @onda/design-system/tokens.css
       (ver auditoria do Sprint 8.2), resolvidas deliberadamente:

       --accent: adota o azul oficial da marca (var(--azul), #2340FF),
       em vez do azul próprio que o site usava (#3D8EFF). Usar só para
       FUNDOS/bordas/elementos decorativos (botões, linhas, pontos) —
       nunca como cor de texto: a própria documentação do Design System
       nota que "azul puro não é cor de texto no tema escuro" (falha o
       contraste mínimo de 4.5:1 abaixo de 24px). Para texto, usar
       --accent-text (ver abaixo) — e foi exatamente isso que mudou em
       todas as páginas: eyebrows, números de passo e links passam a usar
       --accent-text, não --accent.

       --accent-text: token novo, mesmo valor que o Design System define
       (#8FA0FF) — cor de texto/link acentuada, com contraste adequado
       sobre o fundo Profundo.

       --border: adota o valor oficial do tema escuro do Design System
       (rgba(255,255,255,0.14), era 0.08) — hairlines ligeiramente mais
       visíveis, decisão estética alinhada à nova identidade.

       --radius-sm/--radius-pill: ver src/design-system/tokens.js. */
    --accent:      var(--azul);
    --accent-text: #8FA0FF;
    --border:      rgba(255,255,255,0.14);
  }

  /* Sprint 10 — paleta "Maré Funda" em TODO o site (antes só na Home,
     aprovada na proposta v2; estendida às restantes páginas para a cor de
     ação não mudar ao navegar). É um override do site, não dos tokens
     oficiais: o pacote @onda/design-system fica intocado.

     Porquê body[data-theme="dark"] e não :root: o tokens.css do DS define
     as cores com ":root, [data-theme=\"dark\"]", e o <body> tem
     data-theme="dark" (index.html) — essa declaração própria do <body>
     ganha a qualquer valor herdado do :root, por isso o override tem de
     corresponder ao <body> diretamente.

     --azul é redefinido porque .btn-primary/.nav-cta/.form-submit e a Luz
     Maré do DS (.o-luz--mare) usam var(--azul) diretamente.
     Contraste: --accent-text sobre #080808 11.8:1; --offwhite sobre --azul
     6.5:1 (branco 7.5:1). */
  body[data-theme="dark"] {
    --azul: #1F5C6B;
    --accent: #1F5C6B;
    --accent-text: #7FD4E0;
    --accent-soft: rgba(31,92,107,0.35);
  }

  html { scroll-behavior: smooth; }

  /* .o-root (Design System): fundo/cor/fonte de base para quem usa só
     classes o-*/t-* sem React. Aplicamos a mesma classe ao <body> (ver
     index.html/agendar.html) para que toda a página viva oficialmente
     dentro do contexto visual do Design System — mas continuamos a
     declarar background/color aqui também, explicitamente, para nunca
     depender só da cascata de um stylesheet carregado noutro sítio. */
  body {
    background: var(--black);
    color: var(--offwhite);
    font-family: var(--font-sans);
    font-size: 16px;
    line-height: 1.65;
    overflow-x: hidden;
  }

  h1,h2,h3,h4,h5 {
    font-family: var(--font-sans);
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
    display: flex; align-items: center; gap: 0.6rem;
    font-family: var(--font-sans);
    font-weight: 700; font-size: 2rem;
    letter-spacing: -0.04em; color: var(--offwhite);
    text-decoration: none;
  }
  .nav-links {
    display: flex; gap: 2.5rem; list-style: none;
  }
  .nav-links a {
    color: var(--offwhite); text-decoration: none;
    font-size: 0.95rem; font-weight: 400;
    letter-spacing: 0.05em; text-transform: uppercase;
    opacity: 0.7;
    transition: opacity var(--transition-fast);
  }
  .nav-links a:hover { opacity: 1; }
  /* Sprint 9 — recibo "brand" do Design System (ver .btn-primary abaixo):
     pill sólida na cor da marca, com a seta de ação própria do DS. */
  .nav-cta {
    background: var(--azul);
    border: 1px solid var(--azul);
    color: var(--offwhite);
    padding: 0.55rem 1.4rem;
    border-radius: var(--radius-pill);
    font-size: 0.9rem; font-weight: 500;
    cursor: pointer; transition: all var(--dur-base) var(--ease-mare);
    font-family: var(--font-sans);
    text-decoration: none;
    letter-spacing: 0.01em;
    display: inline-flex; align-items: center; gap: 0.4rem;
  }
  .nav-cta::after { content: '↘'; font-size: 0.85em; }
  .nav-cta:hover {
    background: transparent;
    color: var(--offwhite);
    border-color: var(--azul);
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
    font-family: var(--font-sans);
    font-size: 1.6rem; font-weight: 600; color: var(--offwhite); text-decoration: none;
  }
  .mobile-nav-lang {
    color: var(--muted); text-decoration: none; font-size: 0.95rem;
    letter-spacing: 0.04em; border: var(--hairline);
    padding: 0.5rem 1.25rem; border-radius: var(--radius-pill);
  }

  /* ── BOTÕES (CTA — qualquer página) ──
     Sprint 9 — mapeamento aprovado no Sprint 8 Fase 2: primary → "brand"
     (pill sólida na cor da marca, com seta ↘, recibo oficial do Design
     System) e ghost → "secondary" (pill transparente com contorno). Isto
     muda deliberadamente a cor do CTA principal de branco para azul da
     marca — decisão já aprovada, não uma reinterpretação nova. */
  .btn-primary {
    background: var(--azul);
    color: var(--offwhite);
    border: 1px solid var(--azul);
    padding: 0.85rem 2rem;
    border-radius: var(--radius-pill);
    font-size: 0.95rem; font-weight: 600;
    cursor: pointer; transition: all var(--dur-base) var(--ease-mare);
    font-family: var(--font-sans);
    text-decoration: none; display: inline-flex; align-items: center; gap: 0.5rem;
  }
  .btn-primary::after { content: '↘'; font-size: 0.9em; transition: transform var(--dur-base) var(--ease-mare); }
  .btn-primary:hover {
    background: transparent;
    color: var(--offwhite);
    border-color: var(--azul);
    transform: translateY(-1px);
  }
  .btn-primary:hover::after { transform: translate(2px,2px); }
  .btn-ghost {
    background: transparent;
    color: var(--offwhite);
    border: 1px solid var(--border);
    padding: 0.85rem 2rem;
    border-radius: var(--radius-pill);
    font-size: 0.95rem; font-weight: 500;
    cursor: pointer; transition: all var(--transition-fast);
    font-family: var(--font-sans);
    text-decoration: none; display: inline-block;
  }
  .btn-ghost:hover { border-color: var(--azul); }

  /* ── SECTIONS (tipografia base de qualquer secção, em qualquer página) ── */
  section { padding: 7rem 2.5rem; }
  .section-label {
    font-size: 0.75rem; letter-spacing: 0.14em;
    text-transform: uppercase; color: var(--accent-text);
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
    font-family: var(--font-sans); font-size: 0.75rem; font-weight: 600;
    letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: var(--space-lg);
  }
  .comparison-col-title-generic { color: var(--muted); }
  .comparison-col-title-custom { color: var(--accent-text); }
  .comparison-items { display: flex; flex-direction: column; }
  .comparison-item {
    padding: var(--space-sm) 0; border-bottom: var(--hairline);
  }
  .comparison-item:last-child { border-bottom: none; padding-bottom: 0; }
  .comparison-item-generic { color: var(--muted); text-decoration: line-through; font-size: 0.95rem; }
  .comparison-item-custom { color: var(--offwhite); font-size: 1.15rem; font-family: var(--font-sans); }

  /* ── FAQ (FaqAccordion) ── */
  .faq-grid {
    display: grid; grid-template-columns: 1fr 1fr; gap: 1px; margin-top: 3rem;
    border: var(--hairline); border-radius: var(--radius-lg); overflow: hidden;
  }
  .faq-item { background: var(--card); padding: 2rem; cursor: pointer; transition: background var(--transition-fast); }
  .faq-item:hover { background: #151515; }
  .faq-q {
    font-family: var(--font-sans); font-size: 0.95rem; font-weight: 600;
    color: var(--offwhite); margin-bottom: 0.75rem;
    display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem;
  }
  .faq-toggle {
    width: 22px; height: 22px; flex-shrink: 0; border-radius: 50%;
    border: var(--hairline); display: flex; align-items: center; justify-content: center;
    font-size: 1rem; color: var(--accent-text); transition: transform var(--transition-base);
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
    padding: 0.75rem 1rem; border-radius: var(--radius-input); font-size: 0.9rem; font-family: var(--font-sans);
    transition: border-color var(--transition-fast); appearance: none; -webkit-appearance: none;
  }
  .form-input:focus, .form-select:focus { outline: none; border-color: var(--azul); }
  .form-input::placeholder { color: rgba(136,134,128,0.5); }
  .form-select option { background: #111; color: var(--offwhite); }
  .form-submit {
    grid-column: 1 / -1; background: var(--azul); color: var(--offwhite); border: 1px solid var(--azul);
    padding: 1rem 2rem; border-radius: var(--radius-pill); font-size: 1rem; font-weight: 600;
    font-family: var(--font-sans); cursor: pointer; transition: all var(--dur-base) var(--ease-mare);
    margin-top: 1rem; width: 100%;
  }
  .form-submit:hover { background: transparent; color: var(--offwhite); transform: translateY(-1px); }
  .form-privacy { grid-column: 1 / -1; font-size: 0.78rem; color: var(--muted); text-align: center; margin-top: 0.5rem; }
  .form-error { grid-column: 1 / -1; font-size: 0.85rem; color: #ff6b6b; text-align: center; margin-top: 0.5rem; }
  .form-submit:disabled { opacity: 0.6; cursor: not-allowed; }

  /* ── CTA SECTION (CTASection) ── */
  .cta-inner { max-width: 680px; margin: 0 auto; }
  .cta-wave-big { font-size: 5rem; line-height: 1; margin-bottom: var(--space-md); }
  .cta-sub { margin: 0 auto var(--space-xl); text-align: center; }
  .cta-note { margin-top: var(--space-lg); font-size: 0.82rem; color: var(--muted); }
  /* <CTASection luz />: bloco com a Luz Maré oficial do DS (.o-luz--mare,
     gradiente com grão). A Luz traz o próprio fundo (--profundo); aqui só
     moldura e respiro, como o Creative.Onda da Home. */
  .cta-luz {
    max-width: 960px; padding: 5rem 3rem;
    border: var(--hairline); border-radius: var(--radius-card);
  }
  .cta-luz .section-sub, .cta-luz .cta-note { color: var(--offwhite); opacity: 0.8; }
  @media (max-width: 900px) { .cta-luz { padding: 3.5rem 1.5rem; } }

  /* ── PASSOS QUE ACENDEM (<ProcessSteps reveal />, useStepsReveal) ──
     Mesma linguagem do Método da Home: linha de progresso que preenche com
     o scroll e passos que acendem em sequência. O 1.º filho de cada passo
     é sempre o círculo do número (ver ProcessSteps.jsx). */
  .steps-progress { height: 1px; background: var(--border); margin-top: 3rem; position: relative; overflow: hidden; }
  .steps-progress-fill {
    position: absolute; inset: 0; background: var(--accent-text);
    transform: scaleX(0); transform-origin: left;
  }
  .steps-progress + .steps-reveal { margin-top: 2rem; }
  .steps-reveal > * { opacity: 0.45; transition: opacity var(--dur-slow) var(--ease-mare); }
  .steps-reveal > .lit { opacity: 1; }
  .steps-reveal > * > :first-child { transition: background var(--dur-base) var(--ease-mare), border-color var(--dur-base) var(--ease-mare); }
  .steps-reveal > .lit > :first-child { background: var(--accent-soft); border-color: var(--accent-text); }
  @media (prefers-reduced-motion: reduce) {
    .steps-reveal > * { opacity: 1; }
    .steps-progress-fill { transform: scaleX(1); }
  }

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
  .footer-logo {
    display: flex; align-items: center; gap: 0.5rem;
    font-family: var(--font-sans); font-weight: 700; font-size: 1.3rem;
    letter-spacing: -0.02em; color: var(--offwhite);
  }
  .footer-links { display: flex; gap: 2rem; list-style: none; }
  .footer-links a { font-size: 0.85rem; color: var(--muted); text-decoration: none; transition: color var(--transition-fast); }
  .footer-links a:hover { color: var(--offwhite); }
  .footer-contact { font-size: 0.82rem; color: var(--muted); }
  .footer-contact a { color: var(--muted); text-decoration: none; transition: color var(--transition-fast); }
  .footer-contact a:hover { color: var(--offwhite); }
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
      font-size: 0; border-radius: 50%;
      /* Ícone de envelope como SVG embutido (não emoji ✉️): a fonte de
         emoji varia de sistema para sistema e quase sempre renderiza com
         um deslocamento vertical/horizontal dentro do próprio glifo, o
         que descentra visualmente o ícone dentro do círculo mesmo com o
         fundo bem centrado. Um SVG próprio centra de forma consistente
         em qualquer plataforma. */
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='3' y='5' width='18' height='14' rx='2'/%3E%3Cpath d='m3 7 9 6 9-6'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: center;
      background-size: 1.05rem 1.05rem;
    }
    .mobile-nav-toggle { width: 2.25rem; height: 2.25rem; }
  }

  /* ── TRANSIÇÕES 3D ENTRE SECÇÕES (SceneTransitions.jsx) — partilhado por
     todas as páginas que usem o componente. Ver SceneTransitions.jsx para
     a lógica; aqui só o essencial de layout. ── */
  .scene-fx { position: fixed; inset: 0; width: 100%; height: 100%; z-index: 40; pointer-events: none; }
  .scene-zone { position: relative; height: var(--scene-zone-height-desktop, 260vh); }
  @media (max-width: 900px) { .scene-zone { height: var(--scene-zone-height-mobile, 220vh); } }
  @media (prefers-reduced-motion: reduce) {
    .scene-fx { display: none; }
    .scene-zone { height: 0; }
  }

  /* ── TRANSIÇÃO ENTRE PÁGINAS (PageTransition.jsx) — overlay escuro que
     isola o objeto 3D antes de uma navegação real (full reload) entre
     páginas internas. ── */
  #page-transition-fx {
    position: fixed; inset: 0; z-index: 200;
    background: #050607; opacity: 0; pointer-events: none; transition: opacity .3s ease;
  }
  #page-transition-fx.active { opacity: 1; pointer-events: all; }
  #page-transition-fx canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
`;
