import { useLanguage } from "../i18n/LanguageProvider.jsx";
import Header from "../components/layout/Header.jsx";
import Footer from "../components/layout/Footer.jsx";
import Button from "../components/ui/Button.jsx";
import SectionHeading from "../components/ui/SectionHeading.jsx";
import SceneTransitions from "../components/SceneTransitions.jsx";
import CTASection from "../components/sections/CTASection.jsx";
import FaqSection from "../components/sections/FaqSection.jsx";
import ProcessSteps from "../components/sections/ProcessSteps.jsx";
import Seo from "../components/seo/Seo.jsx";
import StructuredData, { organizationJsonLd } from "../components/seo/StructuredData.jsx";
import { trackEvent } from "../analytics.js";
import { navRoutes, pathFor, otherLangPath } from "../routes.js";
import { sharedCss } from "../styles/shared.js";
import { useFadeIn, useNavScroll, useStepsReveal } from "../hooks/scrollEffects.js";

// Página de consideração comercial — distinta de /software (que vende o
// serviço de desenvolvimento em geral): aqui o objetivo é ajudar o
// visitante a perceber SE precisa de um sistema de gestão, não vender a
// ideia de que precisa de um. Reaproveita os mesmos componentes e a mesma
// linguagem visual de /software (mesma família de página), sem duplicar
// a página em si.
const css = `
  .sg-hero { padding-top: 8rem; }
  .sg-hero-inner { max-width: 820px; }
  .sg-hero-eyebrow {
    display: flex; align-items: center; gap: var(--space-sm);
    font-size: 0.78rem; font-weight: 500; letter-spacing: 0.12em;
    text-transform: uppercase; color: var(--accent-text); margin-bottom: var(--space-lg);
  }
  .sg-hero-eyebrow::before { content: ''; display: inline-block; width: 24px; height: 1px; background: var(--accent); }
  .sg-hero h1 { font-family: var(--font-sans); font-size: clamp(2.4rem, 5vw, 4rem); margin: 0.75rem 0 1.25rem; }
  .sg-hero-sub { font-size: 1.1rem; color: var(--muted); max-width: 640px; line-height: 1.7; margin-bottom: 2rem; }

  #sg-problemas { border-top: var(--hairline); }
  .sg-problems-list { display: grid; grid-template-columns: repeat(2, 1fr); gap: 2rem 3rem; margin-top: 3rem; }
  .sg-problem-item { padding: 0 1.5rem 0 0; }
  .sg-problem-num {
    width: 2.75rem; height: 2.75rem; border-radius: 50%;
    background: var(--card); border: var(--hairline);
    display: flex; align-items: center; justify-content: center;
    font-family: var(--font-sans); font-size: 0.8rem; font-weight: 700;
    color: var(--accent-text); margin-bottom: 1.25rem;
  }
  .sg-problem-title { font-family: var(--font-sans); font-size: 1.05rem; font-weight: 600; color: var(--offwhite); margin-bottom: 0.4rem; }
  .sg-problem-desc { font-size: 0.9rem; color: var(--muted); line-height: 1.6; }

  #sg-modulos { border-top: var(--hairline); }
  .sg-modules-list { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem 2rem; margin-top: 3rem; max-width: 780px; }
  .sg-module-item { display: flex; gap: 0.75rem; align-items: baseline; font-size: 0.95rem; color: var(--offwhite); }
  .sg-module-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--border); flex-shrink: 0; }
  .sg-modules-caveat { margin-top: 1.5rem; font-size: 0.82rem; color: var(--muted); max-width: 640px; line-height: 1.6; }

  #sg-adaptado { border-top: var(--hairline); }
  #sg-personalizar { border-top: var(--hairline); }
  .sg-prose { font-size: 1rem; color: var(--muted); line-height: 1.8; max-width: 680px; margin-top: 1.5rem; }

  #sg-processo { border-top: var(--hairline); }
  .sg-process-list { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; margin-top: 3rem; }
  .sg-process-step { padding: 0 1.5rem 0 0; }
  .sg-process-num {
    width: 2.75rem; height: 2.75rem; border-radius: 50%;
    background: var(--card); border: var(--hairline);
    display: flex; align-items: center; justify-content: center;
    font-family: var(--font-sans); font-size: 0.8rem; font-weight: 700;
    color: var(--accent-text); margin-bottom: 1.25rem;
  }
  .sg-process-title { font-family: var(--font-sans); font-size: 0.95rem; font-weight: 600; color: var(--offwhite); margin-bottom: 0.4rem; }
  .sg-process-desc { font-size: 0.85rem; color: var(--muted); line-height: 1.6; }

  #sg-faq { border-top: var(--hairline); }
  #sg-cta { border-top: var(--hairline); text-align: center; }

  @media (max-width: 900px) {
    .sg-problems-list, .sg-process-list { grid-template-columns: 1fr; }
    .sg-modules-list { grid-template-columns: 1fr; }
  }
`;

const SG_SCENE_ZONES = [
  { id: 'sg-zone-1', from: 'right', to: 'bottom-left', geo: 'icosahedron', color: 0xadd4ff },
  { id: 'sg-zone-2', from: 'bottom', to: 'top-right', geo: 'torus', color: 0xffffff },
];

export default function SoftwareGestao() {
  const { lang, t } = useLanguage();
  const navScrolled = useNavScroll();
  useFadeIn();
  useStepsReveal();

  const navItems = navRoutes().map((r) => ({ path: pathFor(r.key, lang), label: t(r.labelKey) }));
  const contactoPath = pathFor('contacto', lang);

  const problems = t('softwareGestaoPage.problems');
  const modules = t('softwareGestaoPage.modules');
  const process = t('softwareGestaoPage.process');
  const faq = t('softwareGestaoPage.faq');

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: sharedCss + css }} />

      <Seo
        title={t('seo.softwareGestao.title')}
        description={t('seo.softwareGestao.description')}
        path={pathFor('software-gestao', lang)}
        lang={lang}
        alternatePath={otherLangPath('software-gestao', lang)}
        image="/insights/software-gestao.jpg"
      />
      <StructuredData id="organization" data={organizationJsonLd(lang)} />

      <SceneTransitions page="software-gestao" zones={SG_SCENE_ZONES} />

      <Header scrolled={navScrolled} navItems={navItems} ctaHref={contactoPath} ctaLabel={t('nav.ctaContacto')} logoHref={pathFor('home', lang)} />

      <section className="sg-hero">
        <div className="sg-hero-inner">
          <p className="sg-hero-eyebrow">{t('softwareGestaoPage.eyebrow')}</p>
          <h1>{t('softwareGestaoPage.h1')}</h1>
          <p className="sg-hero-sub">{t('softwareGestaoPage.sub')}</p>
          <Button
            variant="primary"
            href={contactoPath}
            onClick={() => trackEvent('cta_click', { cta: 'diagnostico_gratuito', page: 'software_gestao', page_language: lang })}
          >
            {t('softwareGestaoPage.ctaPrimary')}
          </Button>
        </div>
      </section>

      <section id="sg-problemas">
        <SectionHeading label={t('softwareGestaoPage.problemsLabel')} title={t('softwareGestaoPage.problemsTitle')} />
        <ProcessSteps
          items={problems}
          listClassName="sg-problems-list"
          stepClassName="sg-problem-item"
          numClassName="sg-problem-num"
          titleClassName="sg-problem-title"
          descClassName="sg-problem-desc"
        />
      </section>

      <section id="sg-modulos">
        <SectionHeading label={t('softwareGestaoPage.modulesLabel')} title={t('softwareGestaoPage.modulesTitle')} />
        <div className="sg-modules-list fade-in">
          {modules.map((m, i) => (
            <div key={i} className="sg-module-item"><div className="sg-module-dot" />{m}</div>
          ))}
        </div>
        <p className="sg-modules-caveat">{t('softwareGestaoPage.modulesCaveat')}</p>
      </section>

      <div className="scene-zone" id="sg-zone-1" aria-hidden="true" />

      <section id="sg-adaptado">
        <SectionHeading label={t('softwareGestaoPage.adaptLabel')} title={t('softwareGestaoPage.adaptTitle')} />
        <p className="sg-prose fade-in">{t('softwareGestaoPage.adaptText')}</p>
      </section>

      <section id="sg-personalizar">
        <SectionHeading label={t('softwareGestaoPage.whenCustomLabel')} title={t('softwareGestaoPage.whenCustomTitle')} />
        <p className="sg-prose fade-in">{t('softwareGestaoPage.whenCustomText')}</p>
      </section>

      <div className="scene-zone" id="sg-zone-2" aria-hidden="true" />

      <section id="sg-processo">
        <SectionHeading label={t('softwareGestaoPage.processLabel')} title={t('softwareGestaoPage.processTitle')} />
        <ProcessSteps
          items={process}
          reveal
          listClassName="sg-process-list"
          stepClassName="sg-process-step"
          numClassName="sg-process-num"
          titleClassName="sg-process-title"
          descClassName="sg-process-desc"
        />
      </section>

      <FaqSection id="sg-faq" label={t('softwareGestaoPage.faqLabel')} title={t('softwareGestaoPage.faqTitle')} items={faq} />

      <CTASection
        id="sg-cta"
        luz
        title={t('softwareGestaoPage.ctaTitle')}
        sub={t('softwareGestaoPage.ctaSub')}
        buttonLabel={t('softwareGestaoPage.ctaButton')}
        buttonHref={contactoPath}
        buttonOnClick={() => trackEvent('cta_click', { cta: 'diagnostico_gratuito', page: 'software_gestao_final', page_language: lang })}
        note={t('softwareGestaoPage.ctaNote')}
      />

      <Footer onHome={false} />
    </>
  );
}
