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

const css = `
  .au-hero { padding-top: 8rem; }
  .au-hero-inner { max-width: 820px; }
  .au-hero-eyebrow {
    display: flex; align-items: center; gap: var(--space-sm);
    font-size: 0.78rem; font-weight: 500; letter-spacing: 0.12em;
    text-transform: uppercase; color: var(--accent-text); margin-bottom: var(--space-lg);
  }
  .au-hero-eyebrow::before { content: ''; display: inline-block; width: 24px; height: 1px; background: var(--accent); }
  .au-hero h1 { font-family: var(--font-sans); font-size: clamp(2.4rem, 5vw, 4rem); margin: 0.75rem 0 1.25rem; }
  .au-hero-sub { font-size: 1.1rem; color: var(--muted); max-width: 640px; line-height: 1.7; margin-bottom: 2rem; }

  /* Problema — lista editorial numerada (ProcessSteps), mesma linguagem
     do Problema em Software/Websites. */
  #au-problemas { border-top: var(--hairline); }
  .au-problems-list { display: grid; grid-template-columns: repeat(2, 1fr); gap: 2rem 3rem; margin-top: 3rem; }
  .au-problem-step { padding: 0 1.5rem 0 0; }
  .au-problem-num {
    width: 2.75rem; height: 2.75rem; border-radius: 50%;
    background: var(--card); border: var(--hairline);
    display: flex; align-items: center; justify-content: center;
    font-family: var(--font-sans); font-size: 0.8rem; font-weight: 700;
    color: var(--accent-text); margin-bottom: 1.25rem;
  }
  .au-problem-title { font-family: var(--font-sans); font-size: 1.05rem; font-weight: 600; color: var(--offwhite); margin-bottom: 0.4rem; }
  .au-problem-desc { font-size: 0.9rem; color: var(--muted); line-height: 1.6; }

  /* O que desenvolvemos — lista editorial número+nome+descrição+tags,
     mesmo padrão das Soluções em Websites. */
  #au-solucoes { border-top: var(--hairline); }
  .au-solutions-list { margin-top: 3rem; }
  .au-solution {
    display: grid; grid-template-columns: 3.5rem 1fr; gap: 1.5rem;
    padding: 2rem 0; border-bottom: var(--hairline);
  }
  .au-solutions-list .au-solution:first-child { border-top: var(--hairline); }
  .au-solution-num { font-family: var(--font-sans); font-size: 0.85rem; font-weight: 700; color: var(--accent-text); }
  .au-solution-name { font-family: var(--font-sans); font-size: 1.4rem; font-weight: 700; color: var(--offwhite); margin-bottom: 0.6rem; }
  .au-solution-desc { font-size: 0.95rem; color: var(--muted); line-height: 1.7; max-width: 640px; margin-bottom: 1.25rem; }
  .au-solution-features { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  .au-solutions-note { margin-top: 2rem; font-size: 0.82rem; color: var(--muted); max-width: 640px; line-height: 1.6; }

  /* Aplicações no negócio — comunicadas como áreas de um todo, não 5
     serviços separados: lista contínua nome+descrição (mesmo padrão das
     Camadas em Websites), mas com rótulo "área" em vez de "camada". */
  #au-areas { border-top: var(--hairline); }
  .au-areas-list { margin-top: 3rem; max-width: 820px; }
  .au-area-row {
    display: grid; grid-template-columns: 220px 1fr; gap: 2rem;
    padding: 1.25rem 0; border-bottom: var(--hairline); align-items: baseline;
  }
  .au-areas-list .au-area-row:first-child { border-top: var(--hairline); }
  .au-area-name { font-family: var(--font-sans); font-size: 1.1rem; font-weight: 600; color: var(--offwhite); }
  .au-area-desc { font-size: 0.9rem; color: var(--muted); line-height: 1.6; }

  /* Como funciona uma automação — diagrama de fluxo próprio: nós ligados
     por uma linha, sequência horizontal no desktop, vertical em mobile.
     Linguagem visual distinta do ecossistema radial da página Websites. */
  #au-fluxo { border-top: var(--hairline); }
  .au-flow-note { margin-top: 1rem; font-size: 0.82rem; color: var(--muted); max-width: 640px; line-height: 1.6; }
  .au-flow { position: relative; display: flex; justify-content: space-between; margin-top: 3rem; }
  .au-flow::before { content: ''; position: absolute; top: 22px; left: 0; right: 0; height: 1px; background: var(--border); z-index: 0; }
  .au-flow-step { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: center; text-align: center; flex: 1; padding: 0 0.75rem; }
  .au-flow-num {
    width: 2.75rem; height: 2.75rem; border-radius: 50%;
    background: var(--black); border: var(--hairline);
    display: flex; align-items: center; justify-content: center;
    font-family: var(--font-sans); font-size: 0.8rem; font-weight: 700;
    color: var(--accent-text); margin-bottom: 1.25rem; flex-shrink: 0;
  }
  .au-flow-title { font-family: var(--font-sans); font-size: 0.95rem; font-weight: 600; color: var(--offwhite); margin-bottom: 0.4rem; }
  .au-flow-desc { font-size: 0.82rem; color: var(--muted); line-height: 1.6; }

  /* IA com função — comparação editorial de três abordagens, sem caixas. */
  #au-ia { border-top: var(--hairline); }
  .au-approaches { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.5rem; margin-top: 3rem; }
  .au-approach { padding-left: 1.5rem; border-left: var(--hairline); }
  .au-approaches .au-approach:first-child { padding-left: 0; border-left: none; }
  .au-approach-title { font-family: var(--font-sans); font-size: 1.05rem; font-weight: 600; color: var(--offwhite); margin-bottom: 0.5rem; }
  .au-approach-desc { font-size: 0.9rem; color: var(--muted); line-height: 1.6; }
  .au-ai-highlight { margin-top: 2.5rem; padding-top: 1.75rem; border-top: var(--hairline); font-size: 1.05rem; color: var(--offwhite); max-width: 680px; line-height: 1.6; }

  /* Tecnologia — categorias com tags, não uma lista "para impressionar". */
  #au-tecnologia { border-top: var(--hairline); }
  .au-tech-categories { display: grid; grid-template-columns: repeat(2, 1fr); gap: 2rem 3rem; margin-top: 3rem; }
  .au-tech-cat-name { font-family: var(--font-sans); font-size: 0.95rem; font-weight: 600; color: var(--offwhite); margin-bottom: 1rem; }
  .au-tech-cat-items { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  .au-tech-caveat { margin-top: 2rem; font-size: 0.82rem; color: var(--muted); max-width: 640px; line-height: 1.6; }

  /* Segurança, controlo e fiabilidade — mesma lógica das áreas acima. */
  #au-seguranca { border-top: var(--hairline); }
  .au-security-list { margin-top: 3rem; max-width: 820px; }
  .au-security-row {
    display: grid; grid-template-columns: 220px 1fr; gap: 2rem;
    padding: 1.25rem 0; border-bottom: var(--hairline); align-items: baseline;
  }
  .au-security-list .au-security-row:first-child { border-top: var(--hairline); }
  .au-security-name { font-family: var(--font-sans); font-size: 1.1rem; font-weight: 600; color: var(--offwhite); }
  .au-security-desc { font-size: 0.9rem; color: var(--muted); line-height: 1.6; }

  #au-processo { border-top: var(--hairline); }
  .au-process-list { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; margin-top: 3rem; }
  .au-process-step { padding: 0 1.5rem 0 0; }
  .au-process-num {
    width: 2.75rem; height: 2.75rem; border-radius: 50%;
    background: var(--card); border: var(--hairline);
    display: flex; align-items: center; justify-content: center;
    font-family: var(--font-sans); font-size: 0.8rem; font-weight: 700;
    color: var(--accent-text); margin-bottom: 1.25rem;
  }
  .au-process-title { font-family: var(--font-sans); font-size: 0.95rem; font-weight: 600; color: var(--offwhite); margin-bottom: 0.4rem; }
  .au-process-desc { font-size: 0.85rem; color: var(--muted); line-height: 1.6; }

  #au-faq { border-top: var(--hairline); }
  #au-cta { border-top: var(--hairline); text-align: center; }

  @media (max-width: 900px) {
    .au-problems-list { grid-template-columns: 1fr; }
    .au-process-list { grid-template-columns: 1fr; }
    .au-area-row, .au-security-row { grid-template-columns: 1fr; gap: 0.5rem; }
    .au-tech-categories { grid-template-columns: 1fr; }
    .au-approaches { grid-template-columns: 1fr; gap: 1.75rem; }
    .au-approach, .au-approaches .au-approach:first-child { padding-left: 0; border-left: none; padding-top: 1.5rem; border-top: var(--hairline); }
    .au-approaches .au-approach:first-child { padding-top: 0; border-top: none; }
  }

  @media (max-width: 700px) {
    .au-flow { flex-direction: column; gap: 2rem; }
    .au-flow::before { top: 0; bottom: 0; left: 22px; right: auto; width: 1px; height: auto; }
    .au-flow-step { flex-direction: row; align-items: flex-start; text-align: left; gap: 1rem; padding: 0; }
    .au-flow-num { margin-bottom: 0; }
  }
`;

const AU_SCENE_ZONES = [
  { id: 'au-zone-1', from: 'left', to: 'top', geo: 'torus', color: 0xadd4ff },
  { id: 'au-zone-2', from: 'top-right', to: 'bottom-left', geo: 'octahedron', color: 0xffffff },
];

export default function Automacao() {
  const { lang, t } = useLanguage();
  const navScrolled = useNavScroll();
  useFadeIn();
  useStepsReveal();

  const navItems = navRoutes().map((r) => ({ path: pathFor(r.key, lang), label: t(r.labelKey) }));
  const contactoPath = pathFor('contacto', lang);

  const problems = t('automacaoPage.problems');
  const solutions = t('automacaoPage.solutions');
  const areas = t('automacaoPage.areas');
  const flow = t('automacaoPage.flow');
  const aiApproaches = t('automacaoPage.aiApproaches');
  const techCategories = t('automacaoPage.techCategories');
  const security = t('automacaoPage.security');
  const process = t('automacaoPage.process');
  const faq = t('automacaoPage.faq');

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: sharedCss + css }} />

      <Seo
        title={t('seo.automacaoIa.title')}
        description={t('seo.automacaoIa.description')}
        path={pathFor('automacao-ia', lang)}
        lang={lang}
        alternatePath={otherLangPath('automacao-ia', lang)}
      />
      <StructuredData id="organization" data={organizationJsonLd(lang)} />

      <SceneTransitions page="automacao" zones={AU_SCENE_ZONES} />

      <Header scrolled={navScrolled} navItems={navItems} ctaHref={contactoPath} ctaLabel={t('nav.ctaContacto')} logoHref={pathFor('home', lang)} />

      <section className="au-hero">
        <div className="au-hero-inner">
          <p className="au-hero-eyebrow">{t('automacaoPage.eyebrow')}</p>
          <h1>{t('automacaoPage.h1')}</h1>
          <p className="au-hero-sub">{t('automacaoPage.sub')}</p>
          <Button
            variant="primary"
            href={contactoPath}
            onClick={() => trackEvent('cta_click', { cta: 'identificar_automacao', page: 'automacao_ia', page_language: lang })}
          >
            {t('automacaoPage.ctaPrimary')}
          </Button>
        </div>
      </section>

      <section id="au-problemas">
        <SectionHeading label={t('automacaoPage.problemsLabel')} title={t('automacaoPage.problemsTitle')} sub={t('automacaoPage.problemsSub')} />
        <ProcessSteps
          items={problems}
          listClassName="au-problems-list"
          stepClassName="au-problem-step"
          numClassName="au-problem-num"
          titleClassName="au-problem-title"
          descClassName="au-problem-desc"
        />
      </section>

      <section id="au-solucoes">
        <SectionHeading label={t('automacaoPage.solutionsLabel')} title={t('automacaoPage.solutionsTitle')} sub={t('automacaoPage.solutionsSub')} />
        <div className="au-solutions-list fade-in">
          {solutions.map((s, i) => (
            <div key={i} className="au-solution">
              <div className="au-solution-num">{String(i + 1).padStart(2, '0')}</div>
              <div>
                <h3 className="au-solution-name">{s.name}</h3>
                <p className="au-solution-desc">{s.desc}</p>
                <div className="au-solution-features">
                  {s.features.map((f, fi) => <span key={fi} className="tag">{f}</span>)}
                </div>
              </div>
            </div>
          ))}
        </div>
        <p className="au-solutions-note">{t('automacaoPage.solutionsNote')}</p>
      </section>

      <div className="scene-zone" id="au-zone-1" aria-hidden="true" />

      <section id="au-areas">
        <SectionHeading label={t('automacaoPage.areasLabel')} title={t('automacaoPage.areasTitle')} />
        <div className="au-areas-list fade-in">
          {areas.map((a, i) => (
            <div key={i} className="au-area-row">
              <div className="au-area-name">{a.name}</div>
              <p className="au-area-desc">{a.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="au-fluxo">
        <SectionHeading label={t('automacaoPage.flowLabel')} title={t('automacaoPage.flowTitle')} />
        <p className="au-flow-note">{t('automacaoPage.flowNote')}</p>
        <div className="au-flow fade-in">
          {flow.map((step, i) => (
            <div key={i} className="au-flow-step">
              <div className="au-flow-num">{String(i + 1).padStart(2, '0')}</div>
              <div>
                <div className="au-flow-title">{step.title}</div>
                <div className="au-flow-desc">{step.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="au-ia">
        <SectionHeading label={t('automacaoPage.aiLabel')} title={t('automacaoPage.aiTitle')} sub={t('automacaoPage.aiSub')} />
        <div className="au-approaches fade-in">
          {aiApproaches.map((a, i) => (
            <div key={i} className="au-approach">
              <div className="au-approach-title">{a.title}</div>
              <p className="au-approach-desc">{a.desc}</p>
            </div>
          ))}
        </div>
        <p className="au-ai-highlight fade-in">{t('automacaoPage.aiHighlight')}</p>
      </section>

      <div className="scene-zone" id="au-zone-2" aria-hidden="true" />

      <section id="au-tecnologia">
        <SectionHeading label={t('automacaoPage.techLabel')} title={t('automacaoPage.techTitle')} sub={t('automacaoPage.techSub')} />
        <div className="au-tech-categories fade-in">
          {techCategories.map((cat, i) => (
            <div key={i}>
              <div className="au-tech-cat-name">{cat.name}</div>
              <div className="au-tech-cat-items">
                {cat.items.map((item, ii) => <span key={ii} className="tag">{item}</span>)}
              </div>
            </div>
          ))}
        </div>
        <p className="au-tech-caveat">{t('automacaoPage.techCaveat')}</p>
      </section>

      <section id="au-seguranca">
        <SectionHeading label={t('automacaoPage.securityLabel')} title={t('automacaoPage.securityTitle')} sub={t('automacaoPage.securitySub')} />
        <div className="au-security-list fade-in">
          {security.map((s, i) => (
            <div key={i} className="au-security-row">
              <div className="au-security-name">{s.name}</div>
              <p className="au-security-desc">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="au-processo">
        <SectionHeading label={t('automacaoPage.processLabel')} title={t('automacaoPage.processTitle')} />
        <ProcessSteps
          items={process}
          reveal
          listClassName="au-process-list"
          stepClassName="au-process-step"
          numClassName="au-process-num"
          titleClassName="au-process-title"
          descClassName="au-process-desc"
        />
      </section>

      <FaqSection id="au-faq" label={t('automacaoPage.faqLabel')} title={t('automacaoPage.faqTitle')} items={faq} />

      <CTASection
        id="au-cta"
        luz
        label={t('automacaoPage.ctaLabel')}
        title={t('automacaoPage.ctaTitle')}
        sub={t('automacaoPage.ctaSub')}
        buttonLabel={t('automacaoPage.ctaButton')}
        buttonHref={contactoPath}
        buttonOnClick={() => trackEvent('cta_click', { cta: 'identificar_automacao', page: 'automacao_ia_final', page_language: lang })}
        note={t('automacaoPage.ctaNote')}
      />

      <Footer onHome={false} />
    </>
  );
}
