import { useLanguage } from "../i18n/LanguageProvider.jsx";
import Header from "../components/layout/Header.jsx";
import Footer from "../components/layout/Footer.jsx";
import Button from "../components/ui/Button.jsx";
import SectionHeading from "../components/ui/SectionHeading.jsx";
import SceneTransitions from "../components/SceneTransitions.jsx";
import CTASection from "../components/sections/CTASection.jsx";
import ProcessSteps from "../components/sections/ProcessSteps.jsx";
import Seo from "../components/seo/Seo.jsx";
import StructuredData, { organizationJsonLd } from "../components/seo/StructuredData.jsx";
import { trackEvent } from "../analytics.js";
import { navRoutes, pathFor, otherLangPath } from "../routes.js";
import { sharedCss } from "../styles/shared.js";
import { useFadeIn, useNavScroll } from "../hooks/scrollEffects.js";

const css = `
  .sb-hero { padding-top: 8rem; }
  .sb-hero-inner { max-width: 820px; }
  .sb-hero-eyebrow {
    display: flex; align-items: center; gap: var(--space-sm);
    font-size: 0.78rem; font-weight: 500; letter-spacing: 0.12em;
    text-transform: uppercase; color: var(--accent-text); margin-bottom: var(--space-lg);
  }
  .sb-hero-eyebrow::before { content: ''; display: inline-block; width: 24px; height: 1px; background: var(--accent); }
  .sb-hero h1 { font-family: var(--font-sans); font-size: clamp(2.4rem, 5vw, 4rem); margin: 0.75rem 0 1.25rem; }
  .sb-hero-sub { font-size: 1.1rem; color: var(--muted); max-width: 640px; line-height: 1.7; }

  /* Quem somos / Visão — texto corrido editorial, sem listas, para marcar
     diferença das páginas comerciais (que são orientadas a listas). */
  #sb-quem { border-top: var(--hairline); }
  #sb-visao { border-top: var(--hairline); }
  .sb-prose { margin-top: 2rem; max-width: 700px; }
  .sb-prose p { font-size: 1.05rem; color: var(--offwhite); line-height: 1.8; margin-bottom: 1.25rem; }
  .sb-prose p:last-child { margin-bottom: 0; }

  /* Como pensamos — 4 princípios editoriais. */
  #sb-pensamos { border-top: var(--hairline); }
  .sb-think-list { display: grid; grid-template-columns: repeat(2, 1fr); gap: 2rem 3rem; margin-top: 3rem; }
  .sb-think-item { padding: 0 1.5rem 0 0; }
  .sb-think-num {
    width: 2.75rem; height: 2.75rem; border-radius: 50%;
    background: var(--card); border: var(--hairline);
    display: flex; align-items: center; justify-content: center;
    font-family: var(--font-sans); font-size: 0.8rem; font-weight: 700;
    color: var(--accent-text); margin-bottom: 1.25rem;
  }
  .sb-think-title { font-family: var(--font-sans); font-size: 1.05rem; font-weight: 600; color: var(--offwhite); margin-bottom: 0.4rem; }
  .sb-think-desc { font-size: 0.9rem; color: var(--muted); line-height: 1.6; }

  /* O que nos orienta — manifesto visual: 3 linhas grandes centradas. */
  #sb-manifesto { border-top: var(--hairline); text-align: center; }
  .sb-manifesto-title { font-family: var(--font-sans); font-size: clamp(1.8rem, 4vw, 2.75rem); font-weight: 700; margin: 0 auto 2.5rem; max-width: 700px; }
  .sb-manifesto-list { display: flex; flex-direction: column; gap: 1rem; align-items: center; }
  .sb-manifesto-item { font-family: var(--font-sans); font-size: clamp(1.1rem, 2.5vw, 1.4rem); color: var(--muted); }

  /* As nossas áreas — 3 capacidades + nota Creative.Onda. */
  #sb-areas { border-top: var(--hairline); }
  .sb-areas-list { margin-top: 3rem; max-width: 820px; }
  .sb-area-row {
    display: grid; grid-template-columns: 220px 1fr auto; gap: 2rem;
    padding: 1.5rem 0; border-bottom: var(--hairline); align-items: center;
  }
  .sb-areas-list .sb-area-row:first-child { border-top: var(--hairline); }
  .sb-area-name { font-family: var(--font-sans); font-size: 1.1rem; font-weight: 600; color: var(--offwhite); }
  .sb-area-desc { font-size: 0.9rem; color: var(--muted); line-height: 1.6; }
  .sb-creative-note { margin-top: 2rem; font-size: 0.95rem; color: var(--offwhite); max-width: 640px; line-height: 1.6; }

  #sb-cta { border-top: var(--hairline); text-align: center; }

  @media (max-width: 900px) {
    .sb-think-list { grid-template-columns: 1fr; }
    .sb-area-row { grid-template-columns: 1fr; gap: 0.5rem; text-align: left; }
    .sb-area-row a { margin-top: 0.5rem; }
  }
`;

const SB_SCENE_ZONES = [
  { id: 'sb-zone-1', from: 'bottom', to: 'top-right', geo: 'sphere', color: 0xffffff },
  { id: 'sb-zone-2', from: 'left', to: 'right', geo: 'torus', color: 0xadd4ff },
];

export default function Sobre() {
  const { lang, t } = useLanguage();
  const navScrolled = useNavScroll();
  useFadeIn();

  const navItems = navRoutes().map((r) => ({ path: pathFor(r.key, lang), label: t(r.labelKey) }));
  const contactoPath = pathFor('contacto', lang);

  const think = t('sobrePage.think');
  const philosophyItems = t('sobrePage.philosophyItems');
  const areas = t('sobrePage.areas');

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: sharedCss + css }} />

      <Seo
        title={t('seo.sobre.title')}
        description={t('seo.sobre.description')}
        path={pathFor('sobre', lang)}
        lang={lang}
        alternatePath={otherLangPath('sobre', lang)}
      />
      <StructuredData id="organization" data={organizationJsonLd(lang)} />

      <SceneTransitions page="sobre" zones={SB_SCENE_ZONES} />

      <Header scrolled={navScrolled} navItems={navItems} ctaHref={contactoPath} ctaLabel={t('nav.ctaContacto')} logoHref={pathFor('home', lang)} />

      <section className="sb-hero">
        <div className="sb-hero-inner">
          <p className="sb-hero-eyebrow">{t('sobrePage.eyebrow')}</p>
          <h1>{t('sobrePage.h1')}</h1>
          <p className="sb-hero-sub">{t('sobrePage.sub')}</p>
        </div>
      </section>

      <section id="sb-quem">
        <SectionHeading label={t('sobrePage.whoLabel')} title={t('sobrePage.whoTitle')} />
        <div className="sb-prose fade-in">
          <p>{t('sobrePage.whoText1')}</p>
          <p>{t('sobrePage.whoText2')}</p>
          <p>{t('sobrePage.whoText3')}</p>
        </div>
      </section>

      <section id="sb-visao">
        <SectionHeading label={t('sobrePage.visionLabel')} title={t('sobrePage.visionTitle')} />
        <div className="sb-prose fade-in">
          <p>{t('sobrePage.visionText1')}</p>
          <p>{t('sobrePage.visionText2')}</p>
          <p>{t('sobrePage.visionText3')}</p>
        </div>
      </section>

      <div className="scene-zone" id="sb-zone-1" aria-hidden="true" />

      <section id="sb-pensamos">
        <SectionHeading label={t('sobrePage.thinkLabel')} title={t('sobrePage.thinkTitle')} />
        <ProcessSteps
          items={think}
          listClassName="sb-think-list"
          stepClassName="sb-think-item"
          numClassName="sb-think-num"
          titleClassName="sb-think-title"
          descClassName="sb-think-desc"
        />
      </section>

      <section id="sb-manifesto">
        <h2 className="sb-manifesto-title fade-in">{t('sobrePage.philosophyTitle')}</h2>
        <div className="sb-manifesto-list fade-in">
          {philosophyItems.map((item, i) => <p key={i} className="sb-manifesto-item">{item}</p>)}
        </div>
      </section>

      <div className="scene-zone" id="sb-zone-2" aria-hidden="true" />

      <section id="sb-areas">
        <SectionHeading label={t('sobrePage.areasLabel')} title={t('sobrePage.areasTitle')} />
        <div className="sb-areas-list fade-in">
          {areas.map((a, i) => (
            <div key={i} className="sb-area-row">
              <div className="sb-area-name">{a.name}</div>
              <p className="sb-area-desc">{a.desc}</p>
              <Button variant="ghost" href={pathFor(a.routeKey, lang)}>→</Button>
            </div>
          ))}
        </div>
        <p className="sb-creative-note fade-in">
          {t('sobrePage.creativeNote')}{' '}
          <a href={pathFor('creative', lang)} style={{ color: 'var(--accent-text)' }}>{t('sobrePage.creativeLink')} →</a>
        </p>
      </section>

      <CTASection
        id="sb-cta"
        luz
        title={t('sobrePage.ctaTitle')}
        sub={t('sobrePage.ctaSub')}
        buttonLabel={t('sobrePage.ctaButton')}
        buttonHref={contactoPath}
        buttonOnClick={() => trackEvent('cta_click', { cta: 'falar_onda', page: 'sobre_final', page_language: lang })}
      />

      <Footer onHome={false} />
    </>
  );
}
