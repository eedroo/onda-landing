import { useLanguage } from "../i18n/LanguageProvider.jsx";
import Header from "../components/layout/Header.jsx";
import Footer from "../components/layout/Footer.jsx";
import Button from "../components/ui/Button.jsx";
import SectionHeading from "../components/ui/SectionHeading.jsx";
import SceneTransitions from "../components/SceneTransitions.jsx";
import CTASection from "../components/sections/CTASection.jsx";
import ComparisonSection from "../components/sections/ComparisonSection.jsx";
import FaqSection from "../components/sections/FaqSection.jsx";
import ProcessSteps from "../components/sections/ProcessSteps.jsx";
import Seo from "../components/seo/Seo.jsx";
import StructuredData, { organizationJsonLd } from "../components/seo/StructuredData.jsx";
import { trackEvent } from "../analytics.js";
import { navRoutes, pathFor, otherLangPath } from "../routes.js";
import { sharedCss } from "../styles/shared.js";
import { useFadeIn, useNavScroll, useStepsReveal } from "../hooks/scrollEffects.js";

const css = `
  .sw-hero { padding-top: 8rem; }
  .sw-hero-inner { max-width: 820px; }
  /* Sprint 2.5 (Etapa D): gesto tipográfico discreto — regra fina antes do
     eyebrow, mesmo padrão do .hero-eyebrow::before da Home, para dar mais
     presença ao hero sem recorrer a 3D (que a própria copy desta página
     diz ser usado "com intenção, sem excesso"). */
  .sw-hero-eyebrow {
    display: flex; align-items: center; gap: var(--space-sm);
    font-size: 0.78rem; font-weight: 500; letter-spacing: 0.12em;
    text-transform: uppercase; color: var(--accent-text); margin-bottom: var(--space-lg);
  }
  .sw-hero-eyebrow::before { content: ''; display: inline-block; width: 24px; height: 1px; background: var(--accent); }
  .sw-hero h1 { font-family: var(--font-sans); font-size: clamp(2.4rem, 5vw, 4rem); margin: 0.75rem 0 1.25rem; }
  .sw-hero-sub { font-size: 1.1rem; color: var(--muted); max-width: 640px; line-height: 1.7; margin-bottom: 2rem; }

  #sw-problemas { border-top: var(--hairline); }
  .sw-problem-list { display: flex; flex-direction: column; gap: 0; margin-top: 3rem; max-width: 780px; }
  .sw-problem-item {
    display: flex; gap: 1rem; align-items: flex-start; padding: 1.1rem 0;
    border-bottom: var(--hairline); font-size: 1.05rem; color: var(--offwhite);
  }
  .sw-problem-item:first-child { border-top: var(--hairline); }
  .sw-problem-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--accent); margin-top: 0.6rem; flex-shrink: 0; }

  /* Sprint 2.5 (Etapa D): lista editorial numerada em vez de cartões com
     fundo — mesma linguagem visual do Método da Home, ver ProcessSteps. */
  #sw-sistemas { border-top: var(--hairline); }
  .sw-systems-list { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; margin-top: 3rem; }
  .sw-system-item { padding: 0 1.5rem 0 0; }
  .sw-system-num {
    width: 2.75rem; height: 2.75rem; border-radius: 50%;
    background: var(--card); border: var(--hairline);
    display: flex; align-items: center; justify-content: center;
    font-family: var(--font-sans); font-size: 0.8rem; font-weight: 700;
    color: var(--accent-text); margin-bottom: 1.25rem;
  }
  .sw-system-name { font-family: var(--font-sans); font-size: 0.95rem; font-weight: 600; color: var(--offwhite); margin-bottom: 0.4rem; }
  .sw-system-desc { font-size: 0.85rem; color: var(--muted); line-height: 1.6; }
  .sw-finance-note { margin-top: 2rem; font-size: 0.85rem; color: var(--muted); max-width: 640px; line-height: 1.6; }

  #sw-modulos { border-top: var(--hairline); }
  .sw-modules-list { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem 2rem; margin-top: 3rem; max-width: 780px; }
  .sw-module-item { display: flex; gap: 0.75rem; align-items: baseline; font-size: 0.95rem; color: var(--offwhite); }
  .sw-module-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--border); flex-shrink: 0; }
  .sw-modules-framing { margin-top: 2rem; font-size: 0.95rem; color: var(--offwhite); max-width: 640px; line-height: 1.6; }
  .sw-modules-caveat { margin-top: 0.75rem; font-size: 0.82rem; color: var(--muted); max-width: 640px; line-height: 1.6; }

  #sw-processo { border-top: var(--hairline); }
  .sw-process-list { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; margin-top: 3rem; }
  .sw-process-step { padding: 0 1.5rem 0 0; }
  .sw-process-num {
    width: 2.75rem; height: 2.75rem; border-radius: 50%;
    background: var(--card); border: var(--hairline);
    display: flex; align-items: center; justify-content: center;
    font-family: var(--font-sans); font-size: 0.8rem; font-weight: 700;
    color: var(--accent-text); margin-bottom: 1.25rem;
  }
  .sw-process-title { font-family: var(--font-sans); font-size: 0.95rem; font-weight: 600; color: var(--offwhite); margin-bottom: 0.4rem; }
  .sw-process-desc { font-size: 0.85rem; color: var(--muted); line-height: 1.6; }

  #sw-comparacao { border-top: var(--hairline); }
  #sw-faq { border-top: var(--hairline); }
  #sw-cta { border-top: var(--hairline); text-align: center; }

  @media (max-width: 900px) {
    .sw-systems-list, .sw-process-list { grid-template-columns: 1fr; }
    .sw-modules-list { grid-template-columns: 1fr; }
  }
`;

const SW_SCENE_ZONES = [
  { id: 'sw-zone-1', from: 'top', to: 'bottom', geo: 'torusKnot', color: 0xadd4ff },
];

export default function Software() {
  const { lang, t } = useLanguage();
  const navScrolled = useNavScroll();
  useFadeIn();
  useStepsReveal();

  const navItems = navRoutes().map((r) => ({ path: pathFor(r.key, lang), label: t(r.labelKey) }));
  const contactoPath = pathFor('contacto', lang);

  const systems = t('softwarePage.systems');
  const modules = t('softwarePage.modules');
  const process = t('softwarePage.process');
  const genericItems = t('softwarePage.genericItems');
  const customItems = t('softwarePage.customItems');
  const faq = t('softwarePage.faq');

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: sharedCss + css }} />

      <Seo
        title={t('seo.software.title')}
        description={t('seo.software.description')}
        path={pathFor('software', lang)}
        lang={lang}
        alternatePath={otherLangPath('software', lang)}
      />
      <StructuredData id="organization" data={organizationJsonLd(lang)} />

      <SceneTransitions page="software" zones={SW_SCENE_ZONES} />

      <Header scrolled={navScrolled} navItems={navItems} ctaHref={contactoPath} ctaLabel={t('nav.ctaContacto')} logoHref={pathFor('home', lang)} />

      <section className="sw-hero">
        <div className="sw-hero-inner">
          <p className="sw-hero-eyebrow">{t('softwarePage.eyebrow')}</p>
          <h1>{t('softwarePage.h1')}</h1>
          <p className="sw-hero-sub">{t('softwarePage.sub')}</p>
          <Button variant="primary" href={contactoPath}>{t('softwarePage.ctaPrimary')}</Button>
        </div>
      </section>

      <section id="sw-problemas">
        <SectionHeading label={t('softwarePage.problemsLabel')} title={t('softwarePage.problemsTitle')} />
        <div className="sw-problem-list fade-in">
          {t('softwarePage.problems').map((p, i) => (
            <div key={i} className="sw-problem-item"><div className="sw-problem-dot" />{p}</div>
          ))}
        </div>
      </section>

      <section id="sw-sistemas">
        <SectionHeading label={t('softwarePage.systemsLabel')} title={t('softwarePage.systemsTitle')} />
        <ProcessSteps
          items={systems.map((s) => ({ title: s.name, desc: s.desc }))}
          listClassName="sw-systems-list"
          stepClassName="sw-system-item"
          numClassName="sw-system-num"
          titleClassName="sw-system-name"
          descClassName="sw-system-desc"
        />
        <p className="sw-finance-note">{t('softwarePage.systemsFinanceNote')}</p>
      </section>

      <div className="scene-zone" id="sw-zone-1" aria-hidden="true" />

      <section id="sw-modulos">
        <SectionHeading label={t('softwarePage.modulesLabel')} title={t('softwarePage.modulesTitle')} />
        <div className="sw-modules-list fade-in">
          {modules.map((m, i) => (
            <div key={i} className="sw-module-item"><div className="sw-module-dot" />{m}</div>
          ))}
        </div>
        <p className="sw-modules-framing">{t('softwarePage.modulesFraming')}</p>
        <p className="sw-modules-caveat">{t('softwarePage.modulesCaveat')}</p>
      </section>

      <section id="sw-processo">
        <SectionHeading label={t('softwarePage.processLabel')} title={t('softwarePage.processTitle')} />
        <ProcessSteps
          items={process}
          reveal
          listClassName="sw-process-list"
          stepClassName="sw-process-step"
          numClassName="sw-process-num"
          titleClassName="sw-process-title"
          descClassName="sw-process-desc"
        />
      </section>

      <ComparisonSection
        id="sw-comparacao"
        label={t('softwarePage.comparisonLabel')}
        title={t('softwarePage.comparisonTitle')}
        genericTitle={t('softwarePage.comparisonGenericTitle')}
        customTitle={t('softwarePage.comparisonCustomTitle')}
        genericItems={genericItems}
        customItems={customItems}
        note={t('softwarePage.comparisonNote')}
      />

      <FaqSection id="sw-faq" label={t('softwarePage.faqLabel')} title={t('softwarePage.faqTitle')} items={faq} />

      <CTASection
        id="sw-cta"
        luz
        title={t('softwarePage.ctaTitle')}
        sub={t('softwarePage.ctaSub')}
        buttonLabel={t('softwarePage.ctaButton')}
        buttonHref={contactoPath}
        buttonOnClick={() => trackEvent('cta_click', { cta: 'diagnostico_gratuito', page: 'software', page_language: lang })}
        note={t('softwarePage.ctaNote')}
      />

      <Footer onHome={false} />
    </>
  );
}
