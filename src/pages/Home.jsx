import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Farol } from "@onda/design-system";
import { useLanguage } from "../i18n/LanguageProvider.jsx";
import Header from "../components/layout/Header.jsx";
import Footer from "../components/layout/Footer.jsx";
import ContactForm from "../components/ui/ContactForm.jsx";
import Button from "../components/ui/Button.jsx";
import SectionHeading from "../components/ui/SectionHeading.jsx";
import CTASection from "../components/sections/CTASection.jsx";
import ComparisonSection from "../components/sections/ComparisonSection.jsx";
import FaqSection from "../components/sections/FaqSection.jsx";
import ProcessSteps from "../components/sections/ProcessSteps.jsx";
import SceneTransitions from "../components/SceneTransitions.jsx";
import Seo from "../components/seo/Seo.jsx";
import StructuredData, { organizationJsonLd, websiteJsonLd } from "../components/seo/StructuredData.jsx";
import { trackEvent } from "../analytics.js";
import { navRoutes, pathFor, otherLangPath } from "../routes.js";
import { sharedCss } from "../styles/shared.js";
import { useFadeIn, useNavScroll, sectionProgress } from "../hooks/scrollEffects.js";

/* ─────────────────────────────────────────────
   GLOBAL STYLES
───────────────────────────────────────────── */
const css = `
  /* Paleta "Maré Funda": passou a ser global — ver src/styles/shared.js. */

  /* ── FIO DE ONDA PERSISTENTE ── espiral contínua que atravessa a Home
     inteira (ver #wave-line mais abaixo) — thread narrativo "entra na
     onda", aprovado na proposta v2. Todas as <section> ganham a sua
     própria camada de stacking acima do fio (senão uma secção sem
     position: relative pintaria ATRÁS de um elemento position:absolute
     mais cedo no DOM, mesmo com z-index menor — regra do stacking context). */
  section { position: relative; z-index: 2; }
  #wave-line { position: absolute; left: 0; top: 0; width: 100%; z-index: 1; pointer-events: none; opacity: 0.26; }
  #wave-line path.wave-base { fill: none; stroke: var(--accent-text); stroke-width: 1.5; vector-effect: non-scaling-stroke; }
  /* comete — uma luz curta que percorre o fio inteiro rapidamente, de vez
     em quando (ver intervalo aleatório no JS, função WaveLine). */
  #wave-line path.wave-comet {
    fill: none; stroke: var(--offwhite); stroke-width: 2.5; vector-effect: non-scaling-stroke;
    stroke-dasharray: 3 97; stroke-dashoffset: 100; opacity: 0;
    filter: drop-shadow(0 0 4px var(--accent-text));
  }
  #wave-line path.wave-comet.run { animation: waveComet 2.4s ease-in-out; }
  @keyframes waveComet {
    0% { stroke-dashoffset: 100; opacity: 0; }
    6% { opacity: 1; }
    90% { opacity: 1; }
    100% { stroke-dashoffset: -3; opacity: 0; }
  }
  @media (max-width: 900px) { #wave-line { display: none; } }
  @media (prefers-reduced-motion: reduce) {
    #wave-line { display: none; }
    #wave-line path.wave-comet { display: none; }
  }

  /* As transições 3D entre secções (.scene-zone/.scene-fx) e a transição
     entre páginas usam componentes partilhados — ver SceneTransitions.jsx
     e PageTransition.jsx; CSS comum em src/styles/shared.js. */

  /* ── HERO ── */
  #hero {
    position: relative; min-height: 100vh;
    display: flex; align-items: center;
  }
  #hero-canvas {
    position: fixed; top: 0; left: 0;
    width: 100vw; height: 100vh;
    pointer-events: none;
    z-index: 0;
  }
  /* NOTA: foi testado aqui um mask-image em #hero-canvas como rede de
     segurança adicional, mas mask-image não tem efeito sobre o conteúdo
     WebGL de um <canvas> acelerado por GPU (o CSS aplica-se, confirmado
     via getComputedStyle, mas os pixels desenhados pelo WebGL ignoram-no).
     A solução real está inteiramente em HeroCanvas: posição (baseX),
     crescimento por scroll (scrollScaleMult) e a zona de exclusão
     HERO_TEXT_SAFE_X. Não reintroduzir mask-image à espera que proteja
     este canvas — não protege. */
  .hero-content {
    position: relative; z-index: 2;
    padding: 0 2.5rem;
    max-width: 820px;
    /* #hero é display:flex — sem min-width:0, um flex item não encolhe
       para lá do seu conteúdo mínimo (ex.: a palavra mais longa do
       parágrafo), o que a 360px empurrava este bloco ~20px para lá da
       viewport. Bug pré-existente, não introduzido pela Sprint 10 —
       encontrado ao validar responsividade a 360px, corrigido aqui. */
    min-width: 0;
  }
  .hero-eyebrow {
    font-size: 0.78rem; font-weight: 500;
    letter-spacing: 0.12em; text-transform: uppercase;
    color: var(--accent-text); margin-bottom: 1.5rem;
    display: flex; align-items: center; gap: 0.5rem;
  }
  .hero-eyebrow::before {
    content: ''; display: inline-block;
    width: 24px; height: 1px; background: var(--accent);
  }
  .hero-h1 {
    font-size: var(--text-display);
    font-weight: 300;
    color: var(--offwhite);
    margin-bottom: 1.5rem;
    letter-spacing: -0.01em;
  }
  .hero-h1 em {
    font-style: normal;
    color: var(--offwhite);
    font-weight: 600;
  }
  /* .hero-sub passa a existir só para SEO/leitores de ecrã — ver
     feedback do utilizador no protótipo de redesign do hero: o ecrã
     fica só com o título, sem o parágrafo de apoio por baixo. */

  /* ── GLOW do hero: esferas em gradiente, grandes o suficiente para se
     fundirem numa única mancha de luz viva, que se afastam devagar do
     rato/dedo do utilizador — aprovado no protótipo de redesign do
     hero. Paleta da Onda (azul, violeta, ciano, accent-text). Grão por
     cima para dar textura. Ambos desvanecem ao sair do hero por scroll
     (ver useEffect em HeroGlow) — nunca ficam visíveis atrás do resto
     da página. */
  #glow-wrap { position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden; }
  .glow-orb { position: absolute; border-radius: 50%; filter: blur(130px); will-change: transform; }
  #hero-grain {
    position: fixed; inset: 0; z-index: 1; pointer-events: none; mix-blend-mode: screen; opacity: 0.12;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch' result='t'/%3E%3CfeColorMatrix in='t' type='matrix' values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 2.2 -0.7'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  }
  .hero-actions {
    display: flex; gap: 1rem; flex-wrap: wrap;
  }
  .hero-scroll {
    position: absolute; bottom: 2.5rem; left: 2.5rem;
    display: flex; align-items: center; gap: 0.5rem;
    color: var(--muted); font-size: 0.78rem; letter-spacing: 0.1em;
    text-transform: uppercase;
  }
  .scroll-line {
    width: 40px; height: 1px; background: var(--muted);
    animation: scrollPulse 2s ease-in-out infinite;
  }
  @keyframes scrollPulse {
    0%,100% { opacity: 0.4; width: 40px; }
    50% { opacity: 1; width: 60px; }
  }
  @media (max-width: 900px) {
    /* Em mobile, align-items:center deixava o conteúdo a meio de um
       ecrã cheio (100vh), com um vazio grande por baixo da nav antes
       do olho-mágico e outro vazio por baixo dos botões — sensação de
       "espaçado demais" logo ao abrir. Em vez de centrar, começa mais
       perto do topo, só com a folga da nav fixa. */
    #hero { align-items: flex-start; padding-top: 6.5rem; }
  }

  /* ── PROBLEM ── */
/* ── PROBLEM ── */
  #problema { border-top: var(--hairline); }
  .prob-scroll-track { height: 160vh; position: relative; }
  .prob-sticky {
    position: sticky; top: 0; height: 100vh;
    display: flex; flex-direction: column;
    justify-content: center; align-items: center;
    padding: 0 4rem; overflow: hidden;
  }
  .prob-inner { width: 100%; max-width: 680px; }
  .prob-label-top {
    font-size: 0.75rem; letter-spacing: 0.14em; text-transform: uppercase;
    color: var(--accent-text); margin-bottom: 0.75rem;
    opacity: 0; transform: translateY(16px);
    transition: opacity 0.6s ease, transform 0.6s ease;
  }
  .prob-label-top.vis { opacity: 1; transform: translateY(0); }
  .prob-headline {
    font-family: var(--font-sans);
    font-size: clamp(2rem, 4vw, 3.2rem); font-weight: 700;
    letter-spacing: -0.025em; color: var(--offwhite); margin-bottom: 3rem;
    opacity: 0; transform: translateY(20px);
    transition: opacity 0.6s ease 0.1s, transform 0.6s ease 0.1s;
  }
  .prob-headline.vis { opacity: 1; transform: translateY(0); }
  .prob-row {
    display: grid; grid-template-columns: 3rem 1fr;
    gap: 1.5rem; align-items: baseline;
    padding: 1.1rem 0; border-bottom: var(--hairline);
    opacity: 0; transform: translateX(32px);
    transition: opacity 0.5s ease, transform 0.5s ease;
  }
  .prob-row:first-child { border-top: var(--hairline); }
  .prob-row.vis { opacity: 1; transform: translateX(0); }
  .prob-row-num {
    font-family: var(--font-sans); font-size: 0.7rem; font-weight: 600;
    color: rgba(255,255,255,0.18); letter-spacing: 0.08em; transition: color 0.3s;
  }
  .prob-row.vis .prob-row-num { color: var(--accent-text); }
  .prob-row-text { font-size: 1.15rem; color: var(--muted); line-height: 1.5; transition: color 0.3s; }
  .prob-row.vis .prob-row-text { color: var(--offwhite); }
  .prob-stat-wrap {
    margin-top: 2.5rem; display: flex; align-items: baseline; gap: 1.5rem;
    opacity: 0; transform: translateY(20px);
    transition: opacity 0.6s ease, transform 0.6s ease;
  }
  .prob-stat-wrap.vis { opacity: 1; transform: translateY(0); }
  .prob-stat-num {
    font-family: var(--font-sans); font-size: clamp(3rem, 6vw, 5rem);
    font-weight: 700; letter-spacing: -0.04em; color: var(--offwhite); line-height: 1; white-space: nowrap;
  }
  .prob-stat-num span { color: var(--accent-text); }
  .prob-stat-desc { font-size: 0.88rem; color: var(--muted); line-height: 1.6; max-width: 280px; }
  @media (max-width: 900px) {
    /* Em mobile, com o texto a quebrar em mais linhas, o cabeçalho + 3
       linhas + stat final (tudo acumulado, nada desaparece) passava a
       ocupar mais do que 100vh — mas a caixa ficava presa (sticky) a
       exatamente 100vh com overflow:hidden, por isso o stat final
       (o último a aparecer) ficava sempre cortado, por mais que se
       scrollasse. Sem altura fixa nem overflow escondido, o sticky
       continua a prender no topo, mas a caixa cresce com o conteúdo —
       o próprio scroll pelo resto do track revela naturalmente a parte
       que não cabe num ecrã só (o mesmo padrão aplicado a
       .correntes-pin mais abaixo). */
    .prob-sticky { padding: 0 1.5rem; height: auto; min-height: 100vh; overflow: visible; }
    .prob-scroll-track { height: 400vh; }
    /* O número e a descrição lado a lado (baseline) espremiam a descrição
       numa coluna estreita a mais quebrar — empilhados verticalmente lê-se
       melhor e usa a largura toda do ecrã. */
    .prob-stat-wrap { flex-direction: column; align-items: flex-start; gap: 0.75rem; }
    .prob-stat-desc { max-width: none; }
  }

 /* ── PLANOS ── */
  #planos { border-top: var(--hairline); padding: 7rem 2.5rem; }
  .planos-hero { margin-bottom: 5rem; }
  .planos-hero-title {
    font-family: var(--font-sans);
    font-size: var(--text-display);
    font-weight: 700; line-height: 1.05;
    letter-spacing: -0.03em; color: var(--offwhite);
    max-width: 700px; margin-bottom: 1.5rem;
  }
  .planos-hero-sub {
    font-size: 1rem; color: var(--muted);
    max-width: 480px; line-height: 1.7;
  }
  .planos-cta-wrap {
    margin-top: 5rem;
    display: flex; flex-direction: column;
    align-items: center; gap: 2rem; text-align: center;
  }
  .planos-cta-title {
    font-family: var(--font-sans);
    font-size: clamp(1.8rem, 3vw, 2.8rem);
    font-weight: 700; letter-spacing: -0.025em; color: var(--offwhite);
  }
  .planos-cta-title span { font-weight: 900; }
  /* max-width/height:auto em falta: o SVG tinha width="420" fixo e
     ultrapassava ecrãs mais estreitos que isso — mesma causa do overflow
     horizontal do .pb-glow acima, corrigida da mesma forma (cap, não
     esconder: este elemento é sempre visível, não é um efeito de hover). */
  .spiral-svg { opacity: 0.5; max-width: 100%; height: auto; }
  /* ondulação — propaga-se do centro para fora, como uma pedra lançada
     num lago parado (ver feedback do utilizador, Sprint 10). */
  .spiral-svg path {
    opacity: 0; transform-box: fill-box; transform-origin: center;
    animation: ripple 3.6s ease-out infinite;
  }
  .spiral-svg path:nth-child(5) { animation-delay: 0s; }    /* r10 — centro */
  .spiral-svg path:nth-child(4) { animation-delay: 0.3s; }  /* r20 */
  .spiral-svg path:nth-child(3) { animation-delay: 0.6s; }  /* r30 */
  .spiral-svg path:nth-child(2) { animation-delay: 0.9s; }  /* r40 */
  .spiral-svg path:nth-child(1) { animation-delay: 1.2s; }  /* r50 — fora */
  @keyframes ripple {
    0% { opacity: 0; transform: scale(0.75); }
    18% { opacity: 1; transform: scale(1); }
    45% { opacity: 0.3; transform: scale(1.05); }
    100% { opacity: 0; transform: scale(1.05); }
  }
  @media (prefers-reduced-motion: reduce) {
    .spiral-svg path { opacity: 0.4 !important; animation: none !important; transform: none !important; }
  }


  /* ── SOLUÇÕES: "Três correntes" (substitui o bento 2x2) ──
     Sprint 10: scroll-scrub — uma linha central separa-se em três traços,
     cada um revela uma das 3 capacidades reais (Websites/Software/
     Automação). "One" (serviço de SEO local) deixa de ser um 4º pilar
     visualmente equivalente — fica como item secundário, fora do pin,
     consistente com a auditoria da Sprint 9 (não é uma das 3 capacidades
     centrais da Onda). */
  .correntes-track { height: 260vh; position: relative; }
  .correntes-pin { position: sticky; top: 0; height: 100vh; display: flex; flex-direction: column; justify-content: center; }
  .correntes-stage { position: relative; height: 820px; }
  .corrente-path { position: absolute; inset: 0; width: 100%; height: 100%; }
  .corrente-path path { fill: none; stroke: rgba(255,255,255,0.3); stroke-width: 1.4; vector-effect: non-scaling-stroke; transition: stroke .4s ease, stroke-width .4s ease; }
  .corrente-path path.active { stroke: var(--accent-text); stroke-width: 2; }
  .corrente-item { position: absolute; width: 440px; max-width: 42vw; opacity: 0; transform: translateY(18px); transition: opacity .5s ease, transform .5s ease; }
  .corrente-item.on { opacity: 1; transform: none; }
  .corrente-item .cor-n { font-family: var(--font-sans); color: var(--accent-text); font-size: 0.85rem; font-weight: 700; }
  .corrente-item h4 { font-family: var(--font-sans); font-size: 1.3rem; font-weight: 700; color: var(--offwhite); margin: 0.5rem 0; }
  .corrente-item p { color: var(--muted); font-size: 0.92rem; line-height: 1.6; }
  .corrente-item .cor-cta { font-size: 0.85rem; font-weight: 500; color: rgba(255,255,255,0.5); text-decoration: none; display: inline-flex; gap: 0.4rem; margin-top: 0.75rem; transition: color 0.2s; }
  .corrente-item .cor-cta:hover { color: var(--offwhite); }
  .correntes-progress { max-width: 800px; margin-top: 1.5rem; }
  .correntes-progress-track { height: 2px; background: var(--border); position: relative; border-radius: 2px; overflow: hidden; }
  .correntes-progress-fill { position: absolute; inset: 0; width: 0%; background: var(--accent-text); }

  @media (max-width: 900px) {
    /* Em mobile o texto de cada item quebra em mais linhas (menos largura
       disponível), ficando mais alto do que o espaçamento fixo calculado
       para desktop — o item seguinte acabava visualmente sobreposto ao
       anterior. Em vez de percentagens da altura do estágio (que não
       sabem quantas linhas o texto vai ocupar), cada item passa a ter uma
       posição em pixels com folga medida para o pior caso real (item mais
       longo, ecrã mais estreito testado: ~353px a 320px de largura). */
    .correntes-track { height: 290vh; }
    /* .correntes-pin tinha height:100vh fixo herdado da base, mas o seu
       filho (.correntes-stage) passou a precisar de 1180px — em mobile
       isso costuma exceder 100vh reais (ecrã + barra do Safari), e como
       nada cortava esse overflow, o item mais baixo (Automation) ficava
       a renderizar por cima da secção seguinte (CTA), sobreposto —
       exatamente o "fantasma" reportado. Com altura automática, o pin
       cresce para caber o estágio todo, sem overflow nem sobreposição. */
    .correntes-pin { height: auto; }
    .correntes-stage { height: 1180px; }
    .corrente-item { width: auto; max-width: none; left: 8% !important; right: 8%; }
    .corrente-item:nth-of-type(1) { top: 20px !important; }
    .corrente-item:nth-of-type(2) { top: 403px !important; }
    .corrente-item:nth-of-type(3) { top: 786px !important; }
  }
  @media (prefers-reduced-motion: reduce) {
    .correntes-track { height: auto; }
    .correntes-pin { position: static; height: auto; padding: 2rem 0; }
    .corrente-item { opacity: 1 !important; transform: none !important; transition: none; position: static !important; width: auto !important; max-width: none !important; left: auto !important; top: auto !important; margin-bottom: 2rem; }
    .corrente-path { display: none; }
  }
  
  /* ── MÉTODO ── Sprint 10: .metodo-progress-fill (novo) sobrepõe-se à linha
     ::before já existente, e preenche com o scroll — cada passo acende
     (.lit) em sequência (ver sectionProgress() em Home()). */
  #metodo { border-top: var(--hairline); }
  .metodo-steps {
    display: grid; grid-template-columns: repeat(4,1fr);
    gap: 0; margin-top: 4rem; position: relative;
  }
  .metodo-steps::before {
    content: ''; position: absolute;
    top: 2rem; left: calc(12.5% + 1rem); right: calc(12.5% + 1rem);
    height: 0.5px; background: var(--border);
  }
  .metodo-progress-wrap { position: relative; overflow: hidden; }
  .metodo-progress-fill {
    position: absolute; top: calc(4rem + 2rem); left: calc(12.5% + 1rem); right: calc(12.5% + 1rem); height: 0.5px;
    background: var(--accent-text); z-index: 1; transform: scaleX(0); transform-origin: left;
  }
  .metodo-step { padding: 0 2rem 0 0; position: relative; opacity: 0.45; transition: opacity 0.4s ease; }
  .metodo-step.lit { opacity: 1; }
  .step-num {
    width: 3.5rem; height: 3.5rem; border-radius: 50%;
    background: var(--card); border: var(--hairline);
    display: flex; align-items: center; justify-content: center;
    font-family: var(--font-sans); font-size: 0.85rem; font-weight: 700;
    color: var(--accent-text); margin-bottom: 1.5rem; position: relative; z-index: 2;
    transition: background 0.3s, border-color 0.3s;
  }
  .metodo-step:hover .step-num { background: var(--accent-soft); border-color: var(--accent); }
  .metodo-step.lit .step-num { background: var(--accent-soft); border-color: var(--accent-text); }
  .step-title { font-family: var(--font-sans); font-size: 1rem; font-weight: 600; color: var(--offwhite); margin-bottom: 0.5rem; }
  .step-desc { font-size: 0.875rem; color: var(--muted); line-height: 1.6; }
  @media (prefers-reduced-motion: reduce) {
    .metodo-step { opacity: 1 !important; }
    .metodo-progress-fill { transform: scaleX(1) !important; }
  }

  /* ── DIFERENCIAL (secção embutida na Home — classes .dif-* partilhadas, ver src/styles/shared.js) ── */
  #diferencial { border-top: var(--hairline); }

  /* ── CREATIVE ── Sprint 10: brilho intensifica-se ao entrar na secção
     (.creative-glow, controlado via JS em Home() — ver sectionProgress). */
  #creative { border-top: var(--hairline); }
  .creative-inner {
    border: var(--hairline); border-radius: 24px; padding: 4rem;
    display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; align-items: center;
  }
  /* base: "Luz" oficial do Design System (.o-luz .o-luz--mare, ver
     node_modules/@onda/design-system/src/css/components.css) — gradiente com
     grão incorporado (nunca gradiente sem grão, regra do DS). Aqui ganha uma
     deriva lenta própria da Home (animação abaixo), sem alterar o pacote. */
  #creative .o-luz::before { animation: creativeDrift 22s ease-in-out infinite; }
  @keyframes creativeDrift {
    0%, 100% { transform: translate(0, 0) scale(1); }
    50% { transform: translate(3%, -2.5%) scale(1.06); }
  }
  /* brilho adicional que segue o rato e intensifica ao entrar na secção */
  .creative-glow {
    position: absolute; inset: 0; opacity: 0; transition: opacity 1s ease; pointer-events: none;
    background: radial-gradient(360px at var(--mx, 50%) var(--my, 50%), var(--accent-text), transparent 70%);
    mix-blend-mode: soft-light;
  }
  .creative-glow.on { opacity: 0.55; }
  @media (prefers-reduced-motion: reduce) {
    .creative-glow { opacity: 0.35 !important; }
    #creative .o-luz::before { animation: none; }
  }
  .creative-inner > div:not(.creative-glow) { position: relative; z-index: 1; }
  .creative-tags { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 2rem; }
  /* .tag — partilhada, ver src/styles/shared.js */

  /* ── PROJETOS (nova secção — Sprint 10) ── Caso em destaque: Hedro Casa OS
     (antes era o Diego; os restantes cases vivem em /projetos) — wipe de revelação
     (clip-path) ao entrar no ecrã + parallax leve na imagem. */
  #projetos { border-top: var(--hairline); }
  .projetos-grid { display: grid; grid-template-columns: 1.1fr 1fr; gap: 3rem; align-items: center; margin-top: 3rem; }
  .case-card {
    border: var(--hairline); border-radius: var(--radius-md); overflow: hidden;
    /* 8/5 ≈ proporção real do screenshot desktop (2160×1350) — sem corte.
       Em mobile usa-se o screenshot mobile, mais estreito (ver media query). */
    aspect-ratio: 8/5; position: relative; background: var(--card);
    clip-path: inset(0 100% 0 0); transition: clip-path 1s cubic-bezier(.22,1,.36,1);
  }
  .case-card.revealed { clip-path: inset(0 0 0 0); }
  .case-card picture { display: block; width: 100%; height: 100%; }
  .case-card img { width: 100%; height: 100%; object-fit: cover; object-position: top; display: block; }
  .case-glow {
    position: absolute; inset: 0; pointer-events: none; z-index: 1;
    background: radial-gradient(circle 280px at var(--mx, 50%) var(--my, 30%), rgba(255,255,255,0.22), transparent 70%);
    opacity: 0; transition: opacity 0.35s ease;
  }
  .case-card:hover .case-glow { opacity: 1; }
  @media (hover: none) { .case-glow { display: none; } }
  /* Degradê na base: a legenda branca tem de ler-se também sobre capturas
     claras (ex.: ecrãs de software), não só sobre fotografia escura. */
  .case-card::after {
    content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 55%; z-index: 1; pointer-events: none;
    background: linear-gradient(to top, rgba(0,0,0,0.88), rgba(0,0,0,0.45) 55%, transparent);
  }
  .case-meta { position: absolute; left: 1.5rem; bottom: 1.5rem; right: 1.5rem; z-index: 2; display: flex; justify-content: space-between; align-items: flex-end; gap: 1rem; }
  .case-meta-label { font-size: 0.78rem; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #fff; text-shadow: 0 2px 12px rgba(0,0,0,0.6); }
  .case-meta h3 { color: #fff; font-size: 1.3rem; font-weight: 700; margin: 0.4rem 0 0; text-shadow: 0 2px 12px rgba(0,0,0,0.6); }
  .projetos-side p { color: var(--muted); max-width: 42ch; line-height: 1.7; margin-bottom: 1.5rem; }
  @media (max-width: 900px) {
    .projetos-grid { grid-template-columns: 1fr; }
    /* mostra o cabeçalho completo (incl. botão "Explore More") e uma réstia
       do cartão azul seguinte — a etiqueta sobreposta cai sobre essa réstia
       escura, não sobre texto (ver crops testados em /tmp ao corrigir isto) */
    .case-card { aspect-ratio: 585/850; }
    .case-meta { flex-direction: column; align-items: flex-start; gap: 0; }
  }
  @media (prefers-reduced-motion: reduce) { .case-card { clip-path: inset(0 0 0 0) !important; } }

  /* ── FAQ (secção embutida na Home — classes .faq-* partilhadas, ver src/styles/shared.js) ── */
  #faq { border-top: var(--hairline); }

  /* ── CTA FINAL ── Sprint 10: o brilho cresce ao entrar na secção — o fio
     de onda (ver Home()) desvanece-se perto daqui, como se o percurso
     "chegasse ao destino" ("entra na onda" — ver tema aprovado). */
  #cta-final { border-top: var(--hairline); text-align: center; position: relative; overflow: hidden; }
  /* Fundo construído de raiz em CSS (sem reutilizar a Luz do Design System):
     três manchas radiais em deriva lenta + uma quarta que segue o cursor. */
  #cta-final::before {
    content: ''; position: absolute; inset: -15%; z-index: 0; opacity: 0;
    background:
      radial-gradient(38% 45% at 22% 28%, rgba(53,196,196,0.30), transparent 62%),
      radial-gradient(45% 50% at 78% 72%, rgba(18,58,74,0.65), transparent 66%),
      radial-gradient(55% 60% at 50% 102%, rgba(6,10,13,0.92), transparent 72%);
    background-size: 160% 160%;
    background-repeat: no-repeat;
    animation: ctaDrift 26s ease-in-out infinite alternate;
    transition: opacity 1.2s ease;
  }
  @keyframes ctaDrift {
    0% { background-position: 0% 10%, 100% 90%, 50% 100%; }
    100% { background-position: 18% 0%, 82% 100%, 54% 92%; }
  }
  /* mancha que segue o cursor */
  #cta-final::after {
    content: ''; position: absolute; inset: 0; z-index: 0; opacity: 0; pointer-events: none;
    background: radial-gradient(420px circle at var(--mx, 50%) var(--my, 40%), rgba(127,212,224,0.30), transparent 70%);
    transition: opacity 0.4s ease;
  }
  #cta-final.glow-on::before { opacity: 1; }
  #cta-final.glow-on::after { opacity: 1; }
  #cta-final .cta-inner { position: relative; z-index: 1; }
  /* Título em Anton (var(--font-impact), já carregada globalmente —
     ver Sprint 9) em vez do peso do corpo de texto: tratamento aprovado
     pelo utilizador no protótipo de redesign do CTA final. */
  .cta-title-impact {
    font-family: var(--font-impact); font-weight: 400; text-transform: uppercase;
    font-size: clamp(2.4rem, 7.5vw, 5.2rem); line-height: 0.88; letter-spacing: 0;
    margin: 0 auto 1.5rem;
  }
  @media (prefers-reduced-motion: reduce) {
    #cta-final::before { opacity: 1 !important; animation: none !important; }
    #cta-final::after { display: none; }
  }
  /* .cta-inner / .cta-wave-big — partilhadas, ver CTASection e src/styles/shared.js */

  /* ── FORM (secção embutida na Home — classes .form-* partilhadas, ver src/styles/shared.js) ── */
  #contacto { border-top: var(--hairline); }

  /* ── TICKER — barra mono a deslizar, aprovada via protótipo. ── */
  .ticker { overflow: hidden; border-top: var(--hairline); border-bottom: var(--hairline); padding: 14px 0;
    -webkit-mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
    mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent); }
  .ticker-track { display: flex; width: max-content; gap: 2.5rem; animation: tickerScroll 28s linear infinite; }
  .ticker-track span { font-family: var(--font-mono); font-size: 11px; letter-spacing: .1em; color: var(--muted); white-space: nowrap; text-transform: uppercase; }
  .ticker-track span b { color: var(--accent-text); font-weight: 500; }
  @keyframes tickerScroll { from { transform: translateX(0); } to { transform: translateX(-50%); } }
  @media (prefers-reduced-motion: reduce) { .ticker-track { animation: none; } }

  /* ── MANIFESTO ── Sprint 10: "O Convite" — a secção fica position:sticky
     dentro de um track mais alto (.manifesto-track), para o scroll demorar
     mais a atravessá-la e a revelação por scroll (useScrollTypewriter, já
     existente, inalterada) ter espaço para respirar — a mecânica de
     revelação em si não muda, só o tempo/scroll que leva a percorrê-la. */
  .manifesto-track { height: 200vh; position: relative; }
  #manifesto {
    position: sticky; top: 0;
    min-height: 100vh;
    border-top: var(--hairline);
    display: grid;
    grid-template-columns: 1fr 1.8fr;
    overflow: hidden;
  }
  .manifesto-left {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
  }
  .manifesto-right {
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 6rem 3rem;
    gap: 3rem;
    min-width: 0;
  }
  .manifesto-p {
    font-size: clamp(2.5rem, 3vw, 4.2rem);
    font-family: var(--font-sans);
    font-weight: 500;
    line-height: 1.35;
    letter-spacing: -0.01em;
    text-align: right;
    color: var(--offwhite);
    width: 100%;
    word-wrap: break-word;
    overflow-wrap: break-word;
    hyphens: auto;
    
  }

  .manifesto-sub {
    font-size: 0.78rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    font-family: var(--font-sans);
    text-align: center;
    color: rgba(240,238,232,0.35);
  }
  .tw-char { display: inline; }

  @media (max-width: 900px) {
    .manifesto-track { height: 160vh; }
    #manifesto { grid-template-columns: 1fr; }
    .manifesto-left { min-height: 60vw; }
    .manifesto-right { padding: 3rem 1.5rem; }
    .manifesto-p { font-size: 1.4rem; }
  }
  @media (prefers-reduced-motion: reduce) {
    .manifesto-track { height: auto; }
    #manifesto { position: static; }
  }

  @media (max-width: 900px) {
    .hero-content { padding: 0 1.5rem; }
    .problema-grid, .creative-inner { grid-template-columns: 1fr; }
    .planos-grid { grid-template-columns: 1fr; }
    .metodo-steps { grid-template-columns: 1fr 1fr; gap: 2rem; }
    .metodo-steps::before { display: none; }
  }
`;

/* ─────────────────────────────────────────────
   THREE.JS HERO CANVAS
───────────────────────────────────────────── */
// Nenhum objeto que varra para a esquerda (dirX -1) pode entrar em coordenadas
// de mundo abaixo disto — é onde começa a zona de texto do Hero. Ver nota
// completa junto ao array `objects`.
const HERO_TEXT_SAFE_X = 1.3;

/* ─────────────────────────────────────────────
   HERO GLOW — esferas em gradiente grandes o suficiente para se
   fundirem numa única mancha de luz viva atrás do hero, que reagem ao
   rato/dedo do utilizador afastando-se dele (nunca o perseguem) e
   regressam devagar à posição de origem. Aprovado via protótipo.
───────────────────────────────────────────── */
const GLOW_ORB_SPECS = [
  { x: 0.14, y: 0.26, size: 1100, color: 'rgba(35,64,255,0.42)' },   // azul
  { x: 0.46, y: 0.02, size: 820, color: 'rgba(62,230,212,0.24)' },   // ciano
  { x: 0.74, y: 0.34, size: 1200, color: 'rgba(122,43,255,0.34)' },  // violeta
  { x: 0.92, y: 0.70, size: 950, color: 'rgba(143,160,255,0.26)' },  // accent-text
  { x: 0.50, y: 0.82, size: 760, color: 'rgba(224,60,255,0.14)' },   // magenta, discreto
  { x: 0.04, y: 0.74, size: 700, color: 'rgba(35,64,255,0.20)' },    // azul, mais fraco
];

function HeroGlow() {
  const wrapRef = useRef(null);
  const grainRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const heroEl = wrap?.closest('#hero');
    if (!wrap || !heroEl) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const orbs = GLOW_ORB_SPECS.map((s) => {
      const el = document.createElement('div');
      el.className = 'glow-orb';
      el.style.width = `${s.size}px`;
      el.style.height = `${s.size}px`;
      el.style.background = `radial-gradient(circle, ${s.color} 0%, transparent 70%)`;
      wrap.appendChild(el);
      return { el, home: { x: s.x, y: s.y }, pos: { x: s.x, y: s.y }, vel: { x: 0, y: 0 } };
    });

    function place(o) {
      o.el.style.left = `${o.pos.x * 100}%`;
      o.el.style.top = `${o.pos.y * 100}%`;
      o.el.style.transform = 'translate(-50%,-50%)';
    }

    if (reduced) {
      orbs.forEach(place);
      return () => orbs.forEach((o) => o.el.remove());
    }

    const mouse = { x: -1, y: -1, active: false };
    const setMouse = (clientX, clientY) => {
      const r = heroEl.getBoundingClientRect();
      mouse.x = (clientX - r.left) / r.width;
      mouse.y = (clientY - r.top) / r.height;
      mouse.active = true;
    };
    const onMouseMove = (e) => setMouse(e.clientX, e.clientY);
    const onMouseLeave = () => { mouse.active = false; };
    const onTouchMove = (e) => { if (e.touches[0]) setMouse(e.touches[0].clientX, e.touches[0].clientY); };
    const onTouchEnd = () => { mouse.active = false; };
    heroEl.addEventListener('mousemove', onMouseMove);
    heroEl.addEventListener('mouseleave', onMouseLeave);
    heroEl.addEventListener('touchmove', onTouchMove, { passive: true });
    heroEl.addEventListener('touchend', onTouchEnd);

    const REPEL_RADIUS = 0.42, REPEL_STRENGTH = 0.022, SPRING = 0.018, DAMP = 0.94;
    let frame;
    const tick = () => {
      orbs.forEach((o) => {
        o.vel.x += (o.home.x - o.pos.x) * SPRING;
        o.vel.y += (o.home.y - o.pos.y) * SPRING;
        if (mouse.active) {
          const dx = o.pos.x - mouse.x;
          const dy = (o.pos.y - mouse.y) * 0.6;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < REPEL_RADIUS && dist > 0.0001) {
            const force = (1 - dist / REPEL_RADIUS) * REPEL_STRENGTH;
            o.vel.x += (dx / dist) * force;
            o.vel.y += (dy / dist) * force;
          }
        }
        o.vel.x *= DAMP; o.vel.y *= DAMP;
        o.pos.x += o.vel.x; o.pos.y += o.vel.y;
        place(o);
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    // O glow e o grão são só do hero — desvanecem ao sair dele por
    // scroll, em vez de ficarem visíveis atrás do resto da página.
    const onScroll = () => {
      const h = heroEl.offsetHeight || window.innerHeight;
      const opacity = Math.max(0, 1 - window.scrollY / (h * 0.9));
      wrap.style.opacity = opacity;
      if (grainRef.current) grainRef.current.style.opacity = 0.12 * opacity;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      cancelAnimationFrame(frame);
      heroEl.removeEventListener('mousemove', onMouseMove);
      heroEl.removeEventListener('mouseleave', onMouseLeave);
      heroEl.removeEventListener('touchmove', onTouchMove);
      heroEl.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('scroll', onScroll);
      orbs.forEach((o) => o.el.remove());
    };
  }, []);

  return (
    <>
      <div ref={wrapRef} id="glow-wrap" />
      <div ref={grainRef} id="hero-grain" />
    </>
  );
}

function HeroCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    const scene  = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.z = 6;

    /* Em ecrãs estreitos (retrato), aspect=w/h é bem menor do que no
       desktop — o FOV horizontal efetivo fica mais fechado, por isso os
       objetos (posicionados em baseX pensados para desktop) projetavam
       fora do NDC visível e desapareciam quase por completo (fade por
       estarem "out" do ecrã). Em mobile aproximamo-los do centro
       (xScale) e reforçamos a opacidade (opBoost) para ficarem
       claramente visíveis sem precisar de reposicionar tudo à mão. */
    const isMobile = window.matchMedia('(max-width: 900px)').matches;
    const xScale = isMobile ? 0.5 : 1;
    const opBoost = isMobile ? 1.8 : 1;

    const wMat = () => new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, opacity: 0.32, transparent: true });
    const aMat = () => new THREE.MeshBasicMaterial({ color: 0xadd4ff, wireframe: true, opacity: 0.26, transparent: true });
    const gMat = () => new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, opacity: 0.20, transparent: true });

    /*
      dir X: +1 = começa à direita, vai para a esquerda no scroll
             -1 = começa à esquerda, vai para a direita no scroll
      dir Y: +1 = sobe no scroll, -1 = desce no scroll
      baseScale: tamanho inicial
      scrollScaleMult: quanto cresce por unidade de scroll normalizada

      Zona de exclusão de texto: .hero-content ocupa até ~860px a partir da
      esquerda (padding + max-width), ou seja, quase toda a metade
      esquerda do ecrã em larguras desktop (1024–1440px+). Por isso
      qualquer objeto precisa de baseX ≳ +1.3 (considerando o seu próprio
      raio) para ficar fora do texto — "mais à esquerda" NÃO é mais seguro,
      é o oposto. A esfera e o torus-knot (antes em -3.0/-1.8, dentro da
      zona de texto) foram movidos para o lado direito, juntando-se ao
      cluster que já lá estava (torus, icosaedro, octaedro).
    */
    const objects = [
      {
        mesh: new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.35, 24, 80), aMat()),
        baseX: 3.8, baseY: 0.3, baseScale: 1.0,
        dirX: 0, dirY: 1,
        speed: 0.0006, phase: 0, maxOp: 0.26, scrollScaleMult: 0.45,
      },
      {
        mesh: new THREE.Mesh(new THREE.SphereGeometry(0.9, 24, 24), wMat()),
        baseX: 3.6, baseY: -2.3, baseScale: 1.0,
        dirX: 1, dirY: -1,
        speed: 0.0009, phase: 1.3, maxOp: 0.32, scrollScaleMult: 0.7,
      },
      {
        mesh: new THREE.Mesh(new THREE.IcosahedronGeometry(0.7, 1), aMat()),
        baseX: 2.6, baseY: 2.2, baseScale: 0.9,
        dirX: 0, dirY: 1,
        speed: 0.0007, phase: 2.1, maxOp: 0.26, scrollScaleMult: 0.5,
      },
      {
        mesh: new THREE.Mesh(new THREE.TorusKnotGeometry(0.55, 0.18, 100, 16), wMat()),
        baseX: 4.6, baseY: 1.6, baseScale: 0.9,
        dirX: 1, dirY: -1,
        speed: 0.0005, phase: 0.7, maxOp: 0.32, scrollScaleMult: 0.8,
      },
      {
        mesh: new THREE.Mesh(new THREE.OctahedronGeometry(0.6), gMat()),
        baseX: 0.4, baseY: 3.0, baseScale: 0.85,
        dirX: -1, dirY: 1,
        speed: 0.0008, phase: 1.8, maxOp: 0.20, scrollScaleMult: 1.2,
      },
    ];

    objects.forEach(o => {
      o.baseX *= xScale;
      o.mesh.position.set(o.baseX, o.baseY, 0);
      o.mesh.scale.setScalar(o.baseScale);
      scene.add(o.mesh);
    });

    const resize = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let scrollY = 0;
    let animFrame;
    const onScroll = () => { scrollY = window.scrollY; };
    window.addEventListener('scroll', onScroll, { passive: true });

    /* Blur canvas element conforme scroll — simula depth of field */
    const blurCanvas = () => {
      const blurPx = Math.min(scrollY * 0.008, 5);
      canvas.style.filter = blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px)` : '';
    };

    const tick = (t) => {
      animFrame = requestAnimationFrame(tick);
      blurCanvas();

      /* Scroll normalizado — 0 = topo, 1 = depois de 1 viewport de scroll */
      const scrollNorm = scrollY / (window.innerHeight || 800);

      objects.forEach((o) => {
        /* Flutuação orgânica */
        const floatY = Math.sin(t * o.speed + o.phase) * 0.5;
        const floatX = Math.cos(t * o.speed * 0.7 + o.phase) * 0.15 * xScale;

        /* Movimento de scroll */
        const moveX = o.dirX * scrollNorm * 4.5 * xScale;   /* cruza a tela horizontalmente */
        const moveY = o.dirY * scrollNorm * 3.5;   /* sobe ou desce */

        /* Zona de exclusão de texto: objetos que varrem para a esquerda
           (dirX -1) não podem ultrapassar este limite enquanto varrem —
           ficam "a repousar" na borda da zona segura em vez de continuar
           por cima do texto. Flutuação e rotação continuam a animar
           normalmente, por isso não há um "congelar" abrupto. */
        let targetX = o.baseX + floatX + moveX;
        if (o.dirX < 0) targetX = Math.max(HERO_TEXT_SAFE_X * xScale, targetX);

        o.mesh.position.x = targetX;
        o.mesh.position.y = o.baseY + floatY + moveY;

        /* Escala cresce com o scroll */
        const s = o.baseScale + scrollNorm * o.scrollScaleMult;
        o.mesh.scale.setScalar(s);

        /* Rotação diretamente pela posição do scroll — para se parar, recua se voltar */
        const rotScroll = scrollNorm * Math.PI * 2;
        o.mesh.rotation.x = rotScroll * (0.8 + (o.phase % 1) * 0.6);
        o.mesh.rotation.y = rotScroll * (1.0 + (o.phase % 1) * 0.4);
        o.mesh.rotation.z = rotScroll * (o.dirX * 0.3);

        /* Opacidade: máxima enquanto dentro do viewport NDC, fade só na borda */
        const worldPos = new THREE.Vector3();
        o.mesh.getWorldPosition(worldPos);
        const proj = worldPos.clone().project(camera);

        /* proj.x e proj.y em NDC: -1 a 1 = dentro do ecrã */
        const marginX = isMobile ? 0.3 : 0.15;
        const marginY = isMobile ? 0.3 : 0.15;
        const outX = Math.max(0, Math.abs(proj.x) - (1 + marginX));
        const outY = Math.max(0, Math.abs(proj.y) - (1 + marginY));
        const out  = Math.max(outX, outY);
        const fade = Math.max(0, 1 - out * 4);

        o.mesh.material.opacity = Math.min(1, o.maxOp * fade * opBoost);
      });

      renderer.render(scene, camera);
    };
    animFrame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animFrame);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} id="hero-canvas" />;
}

/* ─────────────────────────────────────────────
   DODECAHEDRON CANVAS
───────────────────────────────────────────── */
function DodecaCanvas({ canvasId, size }) {
  const canvasRef = useRef(null);
  const wrapRef   = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap   = wrapRef.current;
    if (!canvas || !wrap) return;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    const scene  = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = size === 'mini' ? 4.0 : 4.2;

    const geo = new THREE.DodecahedronGeometry(1.5, 0);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffffff, wireframe: true, opacity: 0, transparent: true,
    });
    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);

    const resize = () => {
      const w = wrap.clientWidth || 300;
      renderer.setSize(w, w, false);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const maxOp  = size === 'mini' ? 0.22 : 0.38;
    let entered  = false;
    let t        = size === 'mini' ? 2.0 : 0;
    let animFrame;

    /* Só começa a animar quando visível */
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) entered = true;
    }, { threshold: 0.05 });
    io.observe(wrap);

    const tick = () => {
      animFrame = requestAnimationFrame(tick);
      if (!entered) return;

      t += size === 'mini' ? 0.005 : 0.007;

      /* Fade-in rápido */
      mat.opacity = Math.min(mat.opacity + 0.015, maxOp + Math.sin(t * 0.9) * 0.04);

      mesh.rotation.x = t * 0.14;
      mesh.rotation.y = t * 0.22;
      mesh.rotation.z = t * 0.07;
      mesh.scale.setScalar(1 + Math.sin(t * 1.0) * 0.025);

      renderer.render(scene, camera);
    };
    animFrame = requestAnimationFrame(tick);

    return () => { cancelAnimationFrame(animFrame); ro.disconnect(); io.disconnect(); renderer.dispose(); };
  }, []);

  return (
    <div ref={wrapRef} style={{ width: '100%', aspectRatio: '1' }}>
      <canvas ref={canvasRef} id={canvasId} style={{ width: '100%', height: '100%', display: 'block' }} />
    </div>
  );
}

/* ─────────────────────────────────────────────
   SCROLL TYPEWRITER HOOK
───────────────────────────────────────────── */
function useScrollTypewriter(sectionId) {
  useEffect(() => {
    const section = document.getElementById(sectionId);
    if (!section) return;
    const spans = section.querySelectorAll('.tw-char');
    if (!spans.length) return;
    const total = spans.length;
    const update = () => {
      const rect = section.getBoundingClientRect();
      const winH = window.innerHeight;
      const prog = Math.max(0, Math.min(1, (winH - rect.top) / (rect.height + winH * 0.3)));
      const reveal = Math.floor(prog * total);
      spans.forEach((s, i) => { s.style.opacity = i < reveal ? '1' : '0.12'; });
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
    return () => window.removeEventListener('scroll', update);
  }, []);
}

function TypewriterText({ text, style }) {
  const words = text.split(' ');
  let charIndex = 0;
  return (
    <span style={style}>
      {words.map((word, wi) => {
        const wordSpans = word.split('').map((ch, ci) => {
          const idx = charIndex++;
          return <span key={idx} className="tw-char" style={{ opacity: 0.12, transition: 'opacity 0.03s' }}>{ch}</span>;
        });
        if (wi < words.length - 1) charIndex++; // espaço
        return (
          <span key={wi} style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>
            {wordSpans}
            {wi < words.length - 1 && (
              <span className="tw-char" style={{ opacity: 0.12, transition: 'opacity 0.03s' }}>&nbsp;</span>
            )}
          </span>
        );
      })}
    </span>
  );
}
/* ─────────────────────────────────────────────
   PROBLEMA — scroll storytelling
───────────────────────────────────────────── */
function ProblemaSection() {
  const { t } = useLanguage();
  const trackRef  = useRef(null);
  const headerRef = useRef(null);
  const titleRef  = useRef(null);
  const rowRefs   = useRef([]);
  const statRef   = useRef(null);

  const problems = t('homePage.problemaItems');

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const STEPS = problems.length + 3;
    const onScroll = () => {
      const rect    = track.getBoundingClientRect();
      const trackH  = track.offsetHeight;
      const winH    = window.innerHeight;
      const scrolled = Math.max(0, winH - rect.top - 300); // 300px de margem para começar a animar antes de entrar totalmente
      const total   = trackH - winH; // 200% da altura da viewport para terminar a animação
      const prog    = Math.min(1, scrolled / total);
      const step    = prog * STEPS;
      if (headerRef.current) headerRef.current.classList.toggle('vis', step >= 0.1);
      if (titleRef.current)  titleRef.current.classList.toggle('vis', step >= 0.2);
      rowRefs.current.forEach((el, i) => {
        if (el) el.classList.toggle('vis', step >= 1.5 + i * 1.8);
      });
      const statVisible = step >= STEPS - 1 // aparece no final, depois de todos os rows
if (statRef.current && !statRef.current.classList.contains('vis') && statVisible) {
  statRef.current.classList.add('vis');
  /* animação de contagem */
  const el = document.getElementById('count7');
  if (el) {
    let n = 0;
    const interval = setInterval(() => {
      n++;
      el.textContent = n;
      if (n >= 7) clearInterval(interval);
    }, 80);
  }
} else if (!statVisible) {
  statRef.current?.classList.remove('vis');
  const el = document.getElementById('count7');
  if (el) el.textContent = '0';
}
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section id="problema">
      <div className="prob-scroll-track" ref={trackRef}>
        <div className="prob-sticky">
          <div className="prob-inner">
            <p className="prob-label-top" ref={headerRef}>{t('homePage.problemaLabel')}</p>
            <h2 className="prob-headline" ref={titleRef}>{t('homePage.problemaTitle')}</h2>
            {problems.map((item, i) => (
              <div key={i} className="prob-row" ref={el => rowRefs.current[i] = el}>
                <span className="prob-row-num">0{i + 1}</span>
                <span className="prob-row-text">{item}</span>
              </div>
            ))}
            <div className="prob-stat-wrap" ref={statRef}>
              <div className="prob-stat-num">+<span id="count7">0</span> {t('homePage.problemaStatUnit')}</div>
              <p className="prob-stat-desc">{t('homePage.problemaStatDesc')}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}




/* ─────────────────────────────────────────────
   MANIFESTO SECTION
───────────────────────────────────────────── */
function ManifestoSection() {
  useScrollTypewriter('manifesto');

  const line1 = 'Na Onda, acreditamos que a tecnologia deve adaptar-se ao negócio — e não o contrário.';
  const line2 = 'Transformamos processos manuais, informação dispersa e tarefas repetitivas em sistemas mais simples, conectados e preparados para evoluir.';

  return (
    <div className="manifesto-track">
    <section id="manifesto">

      {/* ESQUERDA — dodecaedro grande + mini no canto inferior direito */}
      <div className="manifesto-left">
        {/* Principal — ocupa ~70% da coluna */}
        <div style={{ width: '72%', maxWidth: '400px' }}>
          <DodecaCanvas canvasId="dodeca-main" size="main" />
        </div>
        {/* Mini — canto inferior direito da coluna esquerda */}
        <div style={{
          position: 'absolute', bottom: '8%', right: '6%',
          width: '20%', maxWidth: '110px',
        }}>
          <DodecaCanvas canvasId="dodeca-mini" size="mini" />
        </div>
      </div>

      {/* DIREITA — texto */}
      <div className="manifesto-right">
        <p className="manifesto-p" lang="pt">
          <TypewriterText text={line1} />
        </p>
        <p className="manifesto-p" lang="pt">
          <TypewriterText text={line2} />
        </p>
        <p className="manifesto-sub">
          <TypewriterText text="Digitalização · Sistemas · Automação · Crescimento" />
        </p>
      </div>

    </section>
    </div>
  );
}

/* ─────────────────────────────────────────────
   SOLUÇÕES — "Três correntes" (substitui o bento 2x2 — ver CSS)
───────────────────────────────────────────── */
const SOLUCOES_ROUTE_KEYS = ['websites', 'software', 'automacao-ia'];

function SolucoesCorrentes() {
  const { t, lang } = useLanguage();
  const trackRef = useRef(null);
  const itemRefs = useRef([]);
  const branchRefs = useRef([]);
  const fillRef = useRef(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const onScroll = () => {
      const rect = track.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const prog = Math.max(0, Math.min(1, -rect.top / total));
      if (fillRef.current) fillRef.current.style.width = `${(prog * 100).toFixed(1)}%`;
      // item 0 fica visível assim que a secção fixa (prog=0); os seguintes
      // vão aparecendo ao longo do scroll, com folga no fim para leitura.
      itemRefs.current.forEach((el, i) => el && el.classList.toggle('on', prog >= i / 3));
      branchRefs.current.forEach((el, i) => el && el.classList.toggle('active', prog >= i / 3));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const planos = t('homePage.planos');
  const correntes = planos.slice(1);

  return (
    <>
      <div className="correntes-track" ref={trackRef}>
        <div className="correntes-pin">
          <div className="correntes-stage">
            <svg className="corrente-path" viewBox="0 0 800 820" preserveAspectRatio="none" aria-hidden="true">
              <path ref={el => branchRefs.current[0] = el} d="M0,410 C200,410 250,410 800,115" />
              <path ref={el => branchRefs.current[1] = el} d="M0,410 C200,410 250,410 800,410" />
              <path ref={el => branchRefs.current[2] = el} d="M0,410 C200,410 250,410 800,705" />
            </svg>
            {correntes.map((p, i) => (
              <div
                key={p.name}
                className="corrente-item"
                ref={el => itemRefs.current[i] = el}
                style={{ left: '56%', top: `${2 + i * 35}%` }}
              >
                <div className="cor-n">{String(i + 1).padStart(2, '0')}</div>
                <h4>{p.name}</h4>
                <p>{p.desc}</p>
                <a className="cor-cta" href={pathFor(SOLUCOES_ROUTE_KEYS[i], lang)}>{t('homePage.planoCta')}</a>
              </div>
            ))}
          </div>
          <div className="correntes-progress">
            <div className="correntes-progress-track"><div className="correntes-progress-fill" ref={fillRef} /></div>
          </div>
        </div>
      </div>
      {/* "One" (serviço de visibilidade pontual, à parte das 3 correntes)
          deixou de aparecer na Home — ver feedback do utilizador, Sprint 10.
          Continua disponível normalmente em /solucoes. */}
    </>
  );
}


/* ─────────────────────────────────────────────
   FIO DE ONDA — espiral contínua, decorativa, que atravessa a Home
   inteira (aprovado na proposta v2 da Sprint 10). Um só traço sinusoidal
   cuja amplitude/período/centro variam lentamente — dá a sensação de
   uma espiral a percorrer a página, não um elemento repetido por secção.
   Desenhado uma vez (no load/resize) em coordenadas de pixel reais, sem
   recalcular a cada scroll; near a margem direita, nunca sobre o texto.
   Oculto em mobile (<900px) e com prefers-reduced-motion (ver CSS).
───────────────────────────────────────────── */
function waveX(y, w) {
  const amp = w * 0.1 + Math.sin(y / 2600) * w * 0.07;
  const period = 460 + Math.sin(y / 3100) * 170;
  const cx = Math.min(w - 40, w * 0.94);
  return cx + Math.sin((y / period) * Math.PI * 2) * amp;
}

function WaveLine() {
  const pathRef = useRef(null);
  const cometRef = useRef(null);
  const svgRef = useRef(null);

  useEffect(() => {
    const svg = svgRef.current;
    const path = pathRef.current;
    const comet = cometRef.current;
    if (!svg || !path || !comet) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const build = () => {
      svg.style.height = '0px'; // nunca medir a própria altura do fio
      const w = window.innerWidth;
      const h = document.body.scrollHeight;
      const pts = [];
      for (let y = 0; y <= h; y += 24) pts.push(`${waveX(y, w).toFixed(1)},${y}`);
      const d = `M${pts.join(' L')}`;
      path.setAttribute('d', d);
      comet.setAttribute('d', d);
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      svg.style.height = `${h}px`;
    };
    build();
    window.addEventListener('resize', build);

    // Reconstrói sempre que a altura real da página mudar depois da
    // montagem (fontes a carregar, imagens, conteúdo assíncrono como o
    // contacto no footer) — senão o fio fica com uma altura desatualizada
    // e o documento passa a ter mais scroll do que conteúdo real (scroll
    // "vazio" no fim da página).
    let frame;
    const scheduleBuild = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(build);
    };
    const resizeObserver = new ResizeObserver(scheduleBuild);
    resizeObserver.observe(document.body);

    // Comete: percorre o fio inteiro de vez em quando (não contínuo).
    let timer;
    const runComet = () => {
      comet.classList.remove('run');
      void comet.offsetWidth; // força reflow para reiniciar a animação
      comet.classList.add('run');
      timer = setTimeout(runComet, 8000 + Math.random() * 7000);
    };
    timer = setTimeout(runComet, 3000);

    return () => {
      window.removeEventListener('resize', build);
      resizeObserver.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, []);

  return (
    <svg ref={svgRef} id="wave-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path ref={pathRef} className="wave-base" d="" />
      <path ref={cometRef} className="wave-comet" d="" pathLength="100" />
    </svg>
  );
}

// Zonas da Home, na ordem em que aparecem — cada uma liga-se a uma das 5
// geometrias/materiais já usados no Hero (mesmos parâmetros, para serem
// reconhecíveis como o mesmo objeto, não uma forma nova). Componente
// partilhado: ver src/components/SceneTransitions.jsx.
const HOME_SCENE_ZONES = [
  { id: 'scene-zone-1', from: 'left', to: 'top', geo: 'sphere', color: 0xffffff },
  { id: 'scene-zone-2', from: 'bottom', to: 'right', geo: 'torusKnot', color: 0xffffff },
  { id: 'scene-zone-3', from: 'top-right', to: 'bottom-left', geo: 'icosahedron', color: 0xadd4ff },
  { id: 'scene-zone-4', from: 'right', to: 'left', geo: 'torus', color: 0xadd4ff },
];

/* ─────────────────────────────────────────────
   FAQ ITEM
───────────────────────────────────────────── */
// Quebra de linha visual que não concatena palavras no texto extraído
// (leitores de ecrã, crawlers, innerText) — usar em vez de <br /> solto
// em qualquer título/parágrafo partido em várias linhas.
function LineBreak() {
  return (
    <>
      <br />
      <span className="sr-only"> </span>
    </>
  );
}


/* ─────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────── */
export default function Home() {
  const navScrolled = useNavScroll();
  useFadeIn();
  const { lang, t } = useLanguage();

  const navItems = navRoutes().map((r) => ({ path: pathFor(r.key, lang), label: t(r.labelKey) }));

  // Sprint 10 — Método (linha de progresso + passos acendem em sequência),
  // Projetos (wipe da imagem ao entrar), Creative.Onda (brilho intensifica)
  // e CTA final (brilho cresce + fio de onda desvanece-se perto do fim):
  // todas secções curtas, sem pin/sticky, só reagem enquanto atravessam o
  // ecrã — ver sectionProgress() em src/hooks/scrollEffects.js.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const metodoSection = document.getElementById('metodo');
    const metodoFill = document.getElementById('metodo-progress-fill');
    const metodoSteps = metodoSection ? metodoSection.querySelectorAll('.metodo-step') : [];

    const projetosSection = document.getElementById('projetos');
    const caseCard = document.getElementById('case-card');

    const creativeSection = document.getElementById('creative');
    const creativeGlow = document.getElementById('creative-glow');

    const ctaSection = document.getElementById('cta-final');
    const wave = document.getElementById('wave-line');

    const onScroll = () => {
      if (metodoSection) {
        const p = sectionProgress(metodoSection);
        if (metodoFill) metodoFill.style.transform = `scaleX(${p.toFixed(3)})`;
        metodoSteps.forEach((el, i) => el.classList.toggle('lit', p >= (i + 0.5) / metodoSteps.length));
      }
      if (projetosSection && caseCard && sectionProgress(projetosSection) > 0.15) {
        caseCard.classList.add('revealed');
      }
      if (creativeSection && creativeGlow) {
        creativeGlow.classList.toggle('on', sectionProgress(creativeSection) > 0.25);
      }
      if (ctaSection) {
        const p = sectionProgress(ctaSection);
        ctaSection.classList.toggle('glow-on', p > 0.2);
        if (wave) wave.style.opacity = String(0.26 * (1 - p));
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const onCtaMouseMove = (e) => {
      const r = ctaSection.getBoundingClientRect();
      ctaSection.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
      ctaSection.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
    };
    if (ctaSection) ctaSection.addEventListener('mousemove', onCtaMouseMove);

    return () => {
      window.removeEventListener('scroll', onScroll);
      if (ctaSection) ctaSection.removeEventListener('mousemove', onCtaMouseMove);
    };
  }, []);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: sharedCss + css }} />

      <Seo
        title={t('seo.home.title')}
        description={t('seo.home.description')}
        path={pathFor('home', lang)}
        lang={lang}
        alternatePath={otherLangPath('home', lang)}
      />
      <StructuredData id="organization" data={organizationJsonLd(lang)} />
      <StructuredData id="website" data={websiteJsonLd(lang)} />

      <WaveLine />
      <SceneTransitions zones={HOME_SCENE_ZONES} />

      <Header scrolled={navScrolled} navItems={navItems} ctaHref="#contacto" ctaLabel={t('nav.ctaContacto')} />

      <section id="hero">
        <HeroGlow />
        <HeroCanvas />
        <div className="hero-content">
          <p className="hero-eyebrow">{t('hero.eyebrow')}</p>
          <h1 className="hero-h1">
            {t('hero.h1Line1')}<LineBreak />
            {t('hero.h1Line2')}<LineBreak />
            <em>{t('hero.h1Em')}</em>
          </h1>
          <p className="hero-sub sr-only">
            {t('hero.sub')}
          </p>
          <div className="hero-actions">
            <Button variant="primary" href="#contacto" onClick={() => trackEvent('cta_click', { cta: 'hero_primary' })}>{t('hero.ctaPrimary')}</Button>
            <Button variant="ghost" href="#planos" onClick={() => trackEvent('cta_click', { cta: 'hero_ghost' })}>{t('hero.ctaGhost')}</Button>
          </div>
        </div>
        <div className="hero-scroll">
          <div className="scroll-line" />
          {t('hero.scroll')}
        </div>
      </section>

      {/* ── MANIFESTO ── */}
      <ManifestoSection />

      <div className="scene-zone" id="scene-zone-1" aria-hidden="true" />

      {/* ── PROBLEMA  ── */}
      <ProblemaSection />

      <section id="planos">
        <div className="planos-hero fade-in">
          <SectionHeading
            label={t('homePage.planosLabel')}
            title={<>{t('homePage.planosTitleLine1')}<LineBreak />{t('homePage.planosTitleLine2')}</>}
            sub={t('homePage.planosSub')}
            titleClassName="planos-hero-title"
            subClassName="planos-hero-sub"
          />
        </div>

        <SolucoesCorrentes />

        <div className="planos-cta-wrap fade-in">
          <svg className="spiral-svg" width="420" height="420" viewBox="0 0 120 120" fill="none">
            <path d="M60 60 m0 -50 a50 50 0 1 1 -0.1 0" stroke="white" strokeWidth="0.8" fill="none" opacity="0.6"/>
            <path d="M60 60 m0 -40 a40 40 0 1 1 -0.1 0" stroke="white" strokeWidth="0.7" fill="none" opacity="0.5"/>
            <path d="M60 60 m0 -30 a30 30 0 1 1 -0.1 0" stroke="white" strokeWidth="0.6" fill="none" opacity="0.4"/>
            <path d="M60 60 m0 -20 a20 20 0 1 1 -0.1 0" stroke="white" strokeWidth="0.5" fill="none" opacity="0.3"/>
            <path d="M60 60 m0 -10 a10 10 0 1 1 -0.1 0" stroke="white" strokeWidth="0.4" fill="none" opacity="0.2"/>
          </svg>
          <p className="planos-cta-title">{t('homePage.planosCtaTitle')} <span>{t('homePage.planosCtaTitleSpan')}</span></p>
          <Button variant="primary" href="#contacto" style={{ fontSize:'1rem', padding:'0.9rem 2.2rem' }}>
            {t('homePage.planosCtaButton')}
          </Button>
        </div>
      </section>

      <div className="scene-zone" id="scene-zone-2" aria-hidden="true" />

      <section id="metodo">
        <div className="fade-in">
          <SectionHeading label={t('homePage.metodoLabel')} title={t('homePage.metodoTitle')} />
        </div>
        <div className="metodo-progress-wrap">
          <div className="metodo-progress-fill" id="metodo-progress-fill" />
          <ProcessSteps
            items={t('homePage.metodoSteps')}
            listClassName="metodo-steps"
            stepClassName="metodo-step"
            numClassName="step-num"
            titleClassName="step-title"
            descClassName="step-desc"
          />
        </div>
      </section>

      <div className="scene-zone" id="scene-zone-3" aria-hidden="true" />

      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          <span>LISBOA, PORTUGAL</span><span>·</span><span>WEBSITES</span><span>·</span><span>SISTEMAS PERSONALIZADOS</span><span>·</span><span>AUTOMAÇÃO & IA</span><span>·</span><span>TRANSFORMAÇÃO DIGITAL</span><span>·</span>
          <span>LISBOA, PORTUGAL</span><span>·</span><span>WEBSITES</span><span>·</span><span>SISTEMAS PERSONALIZADOS</span><span>·</span><span>AUTOMAÇÃO & IA</span><span>·</span><span>TRANSFORMAÇÃO DIGITAL</span><span>·</span>
        </div>
      </div>

      {/* ── PROJETOS (nova secção) — caso em destaque: Hedro Casa OS.
          Os restantes cases estão em /projetos. ── */}
      <section id="projetos">
        <div className="fade-in">
          <SectionHeading label={t('nav.projetos')} title={t('homePage.projetosTitle')} sub={t('homePage.projetosSub')} />
        </div>
        <div className="projetos-grid">
          <div
            className="case-card"
            id="case-card"
            onMouseMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
              e.currentTarget.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
            }}
          >
            <picture>
              <source media="(max-width: 900px)" srcSet="/projetos/hedro-casa-os/hedro-casa-os-dashboard-mobile.jpg" />
              <img src="/projetos/hedro-casa-os/hedro-casa-os-servicos-desktop.jpg" alt={t('homePage.projetosCaseAlt')} />
            </picture>
            <div className="case-glow" aria-hidden="true" />
            <div className="case-meta">
              <span className="case-meta-label">{t('homePage.projetosCaseLabel')}</span>
              <h3>{t('homePage.projetosCaseName')}</h3>
            </div>
          </div>
          <div className="projetos-side fade-in">
            <p>{t('homePage.projetosSide')}</p>
            <Button variant="ghost" href={pathFor('projeto-hedro-casa-os', lang)}>{t('homePage.projetosCta')}</Button>
          </div>
        </div>
      </section>

      <ComparisonSection
        id="diferencial"
        label={t('homePage.diferencialLabel')}
        title={<>{t('homePage.diferencialTitleLine1')}<LineBreak />{t('homePage.diferencialTitleLine2')}</>}
        genericTitle={t('homePage.diferencialGenericTitle')}
        customTitle={t('homePage.diferencialCustomTitle')}
        genericItems={t('homePage.diferencialGenericItems')}
        customItems={t('homePage.diferencialCustomItems')}
      />

      <section id="creative">
        <div
          className="creative-inner o-luz o-luz--mare fade-in"
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
            e.currentTarget.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
          }}
        >
          <div className="creative-glow" id="creative-glow" />
          <div>
            <p className="section-label">{t('homePage.creativeLabel')}</p>
            <h2 className="section-title">Creative<span style={{ color:'var(--accent-text)' }}>.</span>Onda</h2>
            <p className="section-sub" style={{ marginTop:'1rem' }}>{t('homePage.creativeDesc')}</p>
            <div className="creative-tags">
              {t('homePage.creativeTags').map(tag => (
                <span key={tag} className="tag">{tag}</span>
              ))}
            </div>
            <Button variant="primary" href="#contacto" style={{ marginTop:'2rem', display:'inline-block' }}>{t('homePage.creativeButton')}</Button>
          </div>
          <div style={{ textAlign:'center' }}>
            <div style={{ width:'240px', height:'240px', margin:'0 auto', borderRadius:'50%', border:'0.5px solid var(--accent)', display:'flex', alignItems:'center', justifyContent:'center' }}><Farol size={64} aria-hidden="true" /></div>
            <p style={{ marginTop:'1.5rem', fontSize:'0.85rem', color:'var(--muted)', fontStyle:'italic' }}>{t('homePage.creativeCaptionLine1')}<LineBreak />{t('homePage.creativeCaptionLine2')}</p>
          </div>
        </div>
      </section>

      <div className="scene-zone" id="scene-zone-4" aria-hidden="true" />

      <FaqSection id="faq" label={t('homePage.faqLabel')} title={t('homePage.faqTitle')} items={t('homePage.faq')} />

      <CTASection
        id="cta-final"
        wave="🌊"
        label="Pronto para surfar?"
        title={<>O seu próximo movimento<LineBreak />começa aqui.</>}
        titleClassName="cta-title-impact"
        sub="Conte-nos como a sua empresa funciona hoje. Vamos identificar onde a tecnologia pode organizar, simplificar e acelerar o seu negócio."
        subStyle={{ margin: '1.5rem auto 2.5rem' }}
        buttonLabel="Falar com a Onda"
        buttonHref="#contacto"
        buttonStyle={{ fontSize: '1.05rem', padding: '1rem 2.5rem' }}
      />

      <section id="contacto">
        <div className="fade-in" style={{ maxWidth:'720px' }}>
          <p className="section-label">Contacto</p>
          <h2 className="section-title">Vamos conversar sobre<LineBreak />o seu negócio.</h2>
          <p className="section-sub" style={{ marginTop:'0.75rem' }}>Preencha os dados abaixo. Entraremos em contacto para compreender o seu projeto e identificar a melhor solução.</p>
        </div>
        <ContactForm onSubmitted={() => trackEvent('form_submit', { form: 'contacto', page_language: lang })} />
      </section>

      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          <span>ONDA.WORK</span><span>·</span><span>GERAL@ONDA.WORK</span><span>·</span><span>LISBOA, PORTUGAL</span><span>·</span><span>#TUDO_É_ONDA</span><span>·</span>
          <span>ONDA.WORK</span><span>·</span><span>GERAL@ONDA.WORK</span><span>·</span><span>LISBOA, PORTUGAL</span><span>·</span><span>#TUDO_É_ONDA</span><span>·</span>
        </div>
      </div>

      <Footer />
    </>
  );
}