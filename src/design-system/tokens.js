// Tokens do site — nomeia a escala de espaçamento, raios, contornos,
// transições e tipografia já usada em todo o código.
//
// Sprint 9: resolve deliberadamente as 4 colisões de nome com
// @onda/design-system (tokens.css), identificadas na auditoria do
// Sprint 8.2. Nenhuma fica a depender da ordem de carregamento/cascata.
// As cores em si continuam em src/styles/shared.js :root (ver decisões
// lá documentadas) — aqui só os não-cromáticos.
//
//   --radius-pill  → adotado o valor do DS (999px, era 99px). Puramente
//                    cosmético, sem risco (nenhuma diferença visível).
//   --radius-sm    → adotado o valor do DS (16px, era 10px). Seguro:
//                    a única utilização que tinha (inputs do formulário)
//                    foi movida para --radius-input (8px), o token que o
//                    próprio DS reserva para esse caso — não --radius-sm.
//
// Breakpoints (não há var() dentro de @media, por isso ficam como convenção
// documentada aqui, não como custom property): 900px (tablet/mobile),
// 400px (telemóvel pequeno). Qualquer breakpoint novo entra nesta lista
// antes de aparecer disperso no CSS.
export const tokensCss = `
  :root {
    /* Espaçamento */
    --space-xs: 0.5rem;
    --space-sm: 0.75rem;
    --space-md: 1rem;
    --space-lg: 1.5rem;
    --space-xl: 2rem;
    --space-2xl: 3rem;
    --space-3xl: 4rem;
    --space-4xl: 7rem;

    /* Raios — radius-sm e radius-pill alinhados ao valor oficial do DS */
    --radius-sm: 16px;
    --radius-md: 16px;
    --radius-lg: 20px;
    --radius-pill: 999px;

    /* Contorno — "0.5px solid var(--border)" usado em todo o site */
    --hairline: 0.5px solid var(--border);

    /* Transições */
    --transition-fast: 0.2s ease;
    --transition-base: 0.3s ease;
    --transition-slow: 0.6s ease;

    /* Tipografia — nomeia os clamp() já em uso */
    --text-display: clamp(2.8rem, 6vw, 5.5rem);
    --text-h2: clamp(2rem, 4vw, 3.2rem);
    --text-h3: 1rem;
  }
`;
