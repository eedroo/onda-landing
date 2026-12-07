// Tokens do Design System — nomeia a escala de espaçamento, raios, contornos,
// transições e tipografia JÁ usada em todo o código. Evolução, não
// reinvenção: nenhum valor visual muda aqui, só ganham nome. As cores ficam
// onde já estavam (src/styles/shared.js :root) — já eram custom properties
// bem feitas, não precisam de mover.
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

    /* Raios */
    --radius-sm: 10px;
    --radius-md: 16px;
    --radius-lg: 20px;
    --radius-pill: 99px;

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
