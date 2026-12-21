import { useLanguage } from "../i18n/LanguageProvider.jsx";
import Header from "../components/layout/Header.jsx";
import Footer from "../components/layout/Footer.jsx";
import Button from "../components/ui/Button.jsx";
import SectionHeading from "../components/ui/SectionHeading.jsx";
import CTASection from "../components/sections/CTASection.jsx";
import FaqSection from "../components/sections/FaqSection.jsx";
import ProcessSteps from "../components/sections/ProcessSteps.jsx";
import SceneTransitions from "../components/SceneTransitions.jsx";
import Seo from "../components/seo/Seo.jsx";
import StructuredData, { organizationJsonLd } from "../components/seo/StructuredData.jsx";
import { trackEvent } from "../analytics.js";
import { navRoutes, pathFor, otherLangPath } from "../routes.js";
import { sharedCss } from "../styles/shared.js";
import { useFadeIn, useNavScroll, useStepsReveal } from "../hooks/scrollEffects.js";

// 8 pontos à volta de um círculo (passo de 45º, a começar no topo) — usados
// para posicionar as integrações à volta do nó central. Pré-calculados
// (R=38, centro 50,50) em vez de trigonometria em runtime: são sempre os
// mesmos 8 pontos, não há motivo para recalcular a cada render.
const ECOSYSTEM_POSITIONS = [
  { x: 50, y: 12 }, { x: 77, y: 23 }, { x: 88, y: 50 }, { x: 77, y: 77 },
  { x: 50, y: 88 }, { x: 23, y: 77 }, { x: 12, y: 50 }, { x: 23, y: 23 },
];

const css = `
  .ws-hero { padding-top: 8rem; }
  .ws-hero-inner { max-width: 820px; }
  .ws-hero-eyebrow {
    display: flex; align-items: center; gap: var(--space-sm);
    font-size: 0.78rem; font-weight: 500; letter-spacing: 0.12em;
    text-transform: uppercase; color: var(--accent-text); margin-bottom: var(--space-lg);
  }
  .ws-hero-eyebrow::before { content: ''; display: inline-block; width: 24px; height: 1px; background: var(--accent); }
  .ws-hero h1 { font-family: var(--font-sans); font-size: clamp(2.4rem, 5vw, 4rem); margin: 0.75rem 0 1.25rem; }
  .ws-hero-sub { font-size: 1.1rem; color: var(--muted); max-width: 640px; line-height: 1.7; margin-bottom: 2rem; }

  /* Problema — lista editorial numerada (ver nota no Sprint 3: evitar
     cartões convencionais com ícones). Reaproveita ProcessSteps. */
  #ws-problemas { border-top: var(--hairline); }
  .ws-problems-list { display: grid; grid-template-columns: repeat(2, 1fr); gap: 2rem 3rem; margin-top: 3rem; }
  .ws-problem-step { padding: 0 1.5rem 0 0; }
  .ws-problem-num {
    width: 2.75rem; height: 2.75rem; border-radius: 50%;
    background: var(--card); border: var(--hairline);
    display: flex; align-items: center; justify-content: center;
    font-family: var(--font-sans); font-size: 0.8rem; font-weight: 700;
    color: var(--accent-text); margin-bottom: 1.25rem;
  }
  .ws-problem-title { font-family: var(--font-sans); font-size: 1.05rem; font-weight: 600; color: var(--offwhite); margin-bottom: 0.4rem; }
  .ws-problem-desc { font-size: 0.9rem; color: var(--muted); line-height: 1.6; }

  /* O que desenvolvemos — lista editorial, não grid de cartões de preço.
     Cada solução é uma "linha" com número + nome + descrição + tags de
     funcionalidades possíveis (não uma tabela de features). */
  #ws-solucoes { border-top: var(--hairline); }
  .ws-solutions-list { margin-top: 3rem; }
  .ws-solution {
    display: grid; grid-template-columns: 3.5rem 1fr; gap: 1.5rem;
    padding: 2rem 0; border-bottom: var(--hairline);
  }
  .ws-solutions-list .ws-solution:first-child { border-top: var(--hairline); }
  .ws-solution-num { font-family: var(--font-sans); font-size: 0.85rem; font-weight: 700; color: var(--accent-text); }
  .ws-solution-name { font-family: var(--font-sans); font-size: 1.4rem; font-weight: 700; color: var(--offwhite); margin-bottom: 0.6rem; }
  .ws-solution-desc { font-size: 0.95rem; color: var(--muted); line-height: 1.7; max-width: 640px; margin-bottom: 1.25rem; }
  .ws-solution-features { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  .ws-solutions-note { margin-top: 2rem; font-size: 0.82rem; color: var(--muted); max-width: 640px; line-height: 1.6; }

  /* Camadas — comunicadas como trabalho integrado, não 5 serviços
     separados: uma lista contínua nome+descrição, não cartões nem círculos
     (padrão visual diferente do Problema e do Processo, de propósito). */
  #ws-camadas { border-top: var(--hairline); }
  .ws-layers-list { margin-top: 3rem; max-width: 820px; }
  .ws-layer-row {
    display: grid; grid-template-columns: 220px 1fr; gap: 2rem;
    padding: 1.25rem 0; border-bottom: var(--hairline); align-items: baseline;
  }
  .ws-layers-list .ws-layer-row:first-child { border-top: var(--hairline); }
  .ws-layer-name { font-family: var(--font-sans); font-size: 1.1rem; font-weight: 600; color: var(--offwhite); }
  .ws-layer-desc { font-size: 0.9rem; color: var(--muted); line-height: 1.6; }

  /* Integrações — ecossistema: nó central + nós à volta, ligados por
     linhas finas. Em ecrãs estreitos troca para uma lista de tags simples
     (o layout radial não cabe com legibilidade abaixo de ~600px). */
  #ws-integracoes { border-top: var(--hairline); }
  .ws-ecosystem-wrap { position: relative; width: 100%; max-width: 560px; aspect-ratio: 1; margin: 3rem auto 0; }
  .ws-ecosystem-lines { position: absolute; inset: 0; width: 100%; height: 100%; }
  .ws-ecosystem-center {
    position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
    width: 120px; height: 120px; border-radius: 50%;
    background: var(--card); border: var(--hairline);
    display: flex; align-items: center; justify-content: center; text-align: center;
    font-family: var(--font-sans); font-weight: 600; font-size: 0.85rem;
    color: var(--offwhite); padding: 0.5rem; z-index: 2;
  }
  .ws-ecosystem-node {
    position: absolute; transform: translate(-50%, -50%);
    background: var(--black); border: var(--hairline); border-radius: var(--radius-pill);
    padding: 0.45rem 0.9rem; font-size: 0.72rem; color: var(--muted);
    white-space: nowrap; z-index: 2;
  }
  .ws-ecosystem-fallback { display: none; margin-top: 3rem; flex-wrap: wrap; gap: 0.6rem; }
  .ws-integrations-caveat { margin-top: 2rem; font-size: 0.82rem; color: var(--muted); max-width: 640px; line-height: 1.6; }

  #ws-processo { border-top: var(--hairline); }
  .ws-process-list { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; margin-top: 3rem; }
  .ws-process-step { padding: 0 1.5rem 0 0; }
  .ws-process-num {
    width: 2.75rem; height: 2.75rem; border-radius: 50%;
    background: var(--card); border: var(--hairline);
    display: flex; align-items: center; justify-content: center;
    font-family: var(--font-sans); font-size: 0.8rem; font-weight: 700;
    color: var(--accent-text); margin-bottom: 1.25rem;
  }
  .ws-process-title { font-family: var(--font-sans); font-size: 0.95rem; font-weight: 600; color: var(--offwhite); margin-bottom: 0.4rem; }
  .ws-process-desc { font-size: 0.85rem; color: var(--muted); line-height: 1.6; }

  /* Tecnologia — lista simples de tags, não uma lista "para impressionar". */
  #ws-tecnologia { border-top: var(--hairline); }
  .ws-tech-list { display: flex; flex-wrap: wrap; gap: 0.6rem; margin-top: 2rem; }

  #ws-faq { border-top: var(--hairline); }
  #ws-cta { border-top: var(--hairline); text-align: center; }

  @media (max-width: 900px) {
    .ws-problems-list { grid-template-columns: 1fr; }
    .ws-process-list { grid-template-columns: 1fr; }
    .ws-layer-row { grid-template-columns: 1fr; gap: 0.5rem; }
  }

  @media (max-width: 600px) {
    .ws-ecosystem-wrap { display: none; }
    .ws-ecosystem-fallback { display: flex; }
  }
`;

const WS_SCENE_ZONES = [
  { id: 'ws-zone-1', from: 'bottom', to: 'right', geo: 'icosahedron', color: 0xadd4ff },
  { id: 'ws-zone-2', from: 'right', to: 'left', geo: 'sphere', color: 0xffffff },
];

export default function Websites() {
  const { lang, t } = useLanguage();
  const navScrolled = useNavScroll();
  useFadeIn();
  useStepsReveal();

  const navItems = navRoutes().map((r) => ({ path: pathFor(r.key, lang), label: t(r.labelKey) }));
  const contactoPath = pathFor('contacto', lang);

  const problems = t('websitesPage.problems');
  const solutions = t('websitesPage.solutions');
  const layers = t('websitesPage.layers');
  const integrations = t('websitesPage.integrations');
  const process = t('websitesPage.process');
  const techList = t('websitesPage.techList');
  const faq = t('websitesPage.faq');

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: sharedCss + css }} />

      <Seo
        title={t('seo.websites.title')}
        description={t('seo.websites.description')}
        path={pathFor('websites', lang)}
        lang={lang}
        alternatePath={otherLangPath('websites', lang)}
      />
      <StructuredData id="organization" data={organizationJsonLd(lang)} />

      <SceneTransitions page="websites" zones={WS_SCENE_ZONES} />

      <Header scrolled={navScrolled} navItems={navItems} ctaHref={contactoPath} ctaLabel={t('nav.ctaContacto')} logoHref={pathFor('home', lang)} />

      <section className="ws-hero">
        <div className="ws-hero-inner">
          <p className="ws-hero-eyebrow">{t('websitesPage.eyebrow')}</p>
          <h1>{t('websitesPage.h1')}</h1>
          <p className="ws-hero-sub">{t('websitesPage.sub')}</p>
          <Button
            variant="primary"
            href={contactoPath}
            onClick={() => trackEvent('cta_click', { cta: 'analise_projeto', page: 'websites', page_language: lang })}
          >
            {t('websitesPage.ctaPrimary')}
          </Button>
        </div>
      </section>

      <section id="ws-problemas">
        <SectionHeading label={t('websitesPage.problemsLabel')} title={t('websitesPage.problemsTitle')} sub={t('websitesPage.problemsSub')} />
        <ProcessSteps
          items={problems}
          listClassName="ws-problems-list"
          stepClassName="ws-problem-step"
          numClassName="ws-problem-num"
          titleClassName="ws-problem-title"
          descClassName="ws-problem-desc"
        />
      </section>

      <section id="ws-solucoes">
        <SectionHeading label={t('websitesPage.solutionsLabel')} title={t('websitesPage.solutionsTitle')} sub={t('websitesPage.solutionsSub')} />
        <div className="ws-solutions-list fade-in">
          {solutions.map((s, i) => (
            <div key={i} className="ws-solution">
              <div className="ws-solution-num">{String(i + 1).padStart(2, '0')}</div>
              <div>
                <h3 className="ws-solution-name">{s.name}</h3>
                <p className="ws-solution-desc">{s.desc}</p>
                <div className="ws-solution-features">
                  {s.features.map((f, fi) => <span key={fi} className="tag">{f}</span>)}
                </div>
              </div>
            </div>
          ))}
        </div>
        <p className="ws-solutions-note">{t('websitesPage.solutionsNote')}</p>
      </section>

      <div className="scene-zone" id="ws-zone-1" aria-hidden="true" />

      <section id="ws-camadas">
        <SectionHeading label={t('websitesPage.layersLabel')} title={t('websitesPage.layersTitle')} />
        <div className="ws-layers-list fade-in">
          {layers.map((l, i) => (
            <div key={i} className="ws-layer-row">
              <div className="ws-layer-name">{l.name}</div>
              <p className="ws-layer-desc">{l.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="ws-integracoes">
        <SectionHeading label={t('websitesPage.integrationsLabel')} title={t('websitesPage.integrationsTitle')} sub={t('websitesPage.integrationsSub')} />

        <div className="ws-ecosystem-wrap fade-in">
          <svg className="ws-ecosystem-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {ECOSYSTEM_POSITIONS.map((p, i) => (
              <line key={i} x1="50" y1="50" x2={p.x} y2={p.y} stroke="var(--border)" strokeWidth="0.3" />
            ))}
          </svg>
          <div className="ws-ecosystem-center">{t('websitesPage.integrationsCenter')}</div>
          {integrations.map((label, i) => (
            <div key={i} className="ws-ecosystem-node" style={{ left: `${ECOSYSTEM_POSITIONS[i].x}%`, top: `${ECOSYSTEM_POSITIONS[i].y}%` }}>
              {label}
            </div>
          ))}
        </div>

        <div className="ws-ecosystem-fallback fade-in">
          {integrations.map((label, i) => <span key={i} className="tag">{label}</span>)}
        </div>

        <p className="ws-integrations-caveat">{t('websitesPage.integrationsCaveat')}</p>
      </section>

      <div className="scene-zone" id="ws-zone-2" aria-hidden="true" />

      <section id="ws-processo">
        <SectionHeading label={t('websitesPage.processLabel')} title={t('websitesPage.processTitle')} />
        <ProcessSteps
          items={process}
          reveal
          listClassName="ws-process-list"
          stepClassName="ws-process-step"
          numClassName="ws-process-num"
          titleClassName="ws-process-title"
          descClassName="ws-process-desc"
        />
      </section>

      <section id="ws-tecnologia">
        <SectionHeading label={t('websitesPage.techLabel')} title={t('websitesPage.techTitle')} sub={t('websitesPage.techSub')} />
        <div className="ws-tech-list fade-in">
          {techList.map((item, i) => <span key={i} className="tag">{item}</span>)}
        </div>
      </section>

      <FaqSection id="ws-faq" label={t('websitesPage.faqLabel')} title={t('websitesPage.faqTitle')} items={faq} />

      <CTASection
        id="ws-cta"
        luz
        label={t('websitesPage.ctaLabel')}
        title={t('websitesPage.ctaTitle')}
        sub={t('websitesPage.ctaSub')}
        buttonLabel={t('websitesPage.ctaButton')}
        buttonHref={contactoPath}
        buttonOnClick={() => trackEvent('cta_click', { cta: 'analise_projeto', page: 'websites_final', page_language: lang })}
        note={t('websitesPage.ctaNote')}
      />

      <Footer onHome={false} />
    </>
  );
}
