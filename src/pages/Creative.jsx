import { useLanguage } from "../i18n/LanguageProvider.jsx";
import Header from "../components/layout/Header.jsx";
import Footer from "../components/layout/Footer.jsx";
import Button from "../components/ui/Button.jsx";
import CTASection from "../components/sections/CTASection.jsx";
import SceneTransitions from "../components/SceneTransitions.jsx";
import Seo from "../components/seo/Seo.jsx";
import StructuredData, { organizationJsonLd } from "../components/seo/StructuredData.jsx";
import { trackEvent } from "../analytics.js";
import { navRoutes, pathFor, otherLangPath } from "../routes.js";
import { sharedCss } from "../styles/shared.js";
import { useFadeIn, useNavScroll } from "../hooks/scrollEffects.js";

// Creative.Onda pede uma linguagem mais expressiva do que as páginas
// comerciais (Software/Websites/Automação): tipografia maior e mais solta,
// grelha assimétrica nas áreas criativas, itálico no título da abordagem.
// Mantém os mesmos tokens de cor/espaçamento/hairline — não introduz nada
// novo no design system, só uma composição diferente dentro dele.
const css = `
  .cr-hero { padding-top: 8rem; }
  .cr-hero-inner { max-width: 920px; }
  .cr-hero-eyebrow {
    display: flex; align-items: center; gap: var(--space-sm);
    font-size: 0.78rem; font-weight: 500; letter-spacing: 0.14em;
    text-transform: uppercase; color: var(--accent-text); margin-bottom: var(--space-lg);
  }
  .cr-hero-eyebrow::before { content: ''; display: inline-block; width: 24px; height: 1px; background: var(--accent); }
  .cr-hero h1 { font-family: var(--font-sans); font-size: clamp(2.8rem, 7vw, 5.2rem); line-height: 1.05; margin: 0.75rem 0 1.5rem; letter-spacing: -0.01em; }
  .cr-hero-sub { font-size: 1.2rem; color: var(--muted); max-width: 620px; line-height: 1.7; margin-bottom: 2.25rem; }

  /* Abordagem — headline grande em itálico, texto corrido ao lado. */
  #cr-abordagem { border-top: var(--hairline); display: grid; grid-template-columns: 1.1fr 1fr; gap: 3rem; align-items: start; }
  .cr-approach-title { font-family: var(--font-sans); font-style: italic; font-size: clamp(1.6rem, 3.5vw, 2.4rem); font-weight: 600; line-height: 1.3; color: var(--offwhite); }
  .cr-approach-text { font-size: 1.05rem; color: var(--muted); line-height: 1.8; padding-top: 0.5rem; }

  /* Áreas criativas — grelha assimétrica 2x2, cada grupo com número grande
     e tags; alternância de alinhamento para quebrar a simetria de "cartão". */
  #cr-areas { border-top: var(--hairline); }
  .cr-areas-eyebrow {
    font-size: 0.78rem; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase;
    color: var(--accent-text); margin-bottom: 1rem;
  }
  .cr-areas-title { font-family: var(--font-sans); font-size: clamp(1.8rem, 4vw, 2.75rem); font-weight: 700; margin-bottom: 3rem; max-width: 700px; }
  .cr-areas-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0; }
  .cr-area {
    padding: 2.5rem 2rem; border-top: var(--hairline); border-left: var(--hairline);
  }
  .cr-area:nth-child(2n) { border-left: none; }
  .cr-area:nth-child(1), .cr-area:nth-child(2) { border-top: none; }
  .cr-area-num { font-family: var(--font-sans); font-size: 2.25rem; font-weight: 700; color: var(--border); line-height: 1; margin-bottom: 1rem; }
  .cr-area-name { font-family: var(--font-sans); font-size: 1.35rem; font-weight: 700; color: var(--offwhite); margin-bottom: 1.25rem; }
  .cr-area-items { display: flex; flex-wrap: wrap; gap: 0.5rem; }

  /* Relação com a Onda — texto centrado, mais contido. */
  #cr-relacao { border-top: var(--hairline); text-align: center; }
  .cr-relacao-inner { max-width: 680px; margin: 0 auto; }
  .cr-relacao-title { font-family: var(--font-sans); font-size: clamp(1.6rem, 3.5vw, 2.2rem); font-weight: 700; margin-bottom: 1.5rem; }
  .cr-relacao-text { font-size: 1.05rem; color: var(--muted); line-height: 1.8; }

  #cr-cta { border-top: var(--hairline); text-align: center; }

  @media (max-width: 900px) {
    #cr-abordagem { grid-template-columns: 1fr; gap: 1.5rem; }
    .cr-areas-grid { grid-template-columns: 1fr; }
    .cr-area, .cr-area:nth-child(2n) { border-left: none; }
    .cr-area:nth-child(n+2) { border-top: var(--hairline); }
    .cr-area:nth-child(1) { border-top: none; }
  }
`;

const CR_SCENE_ZONES = [
  { id: 'cr-zone-1', from: 'top', to: 'bottom-left', geo: 'torusKnot', color: 0xadd4ff },
];

export default function Creative() {
  const { lang, t } = useLanguage();
  const navScrolled = useNavScroll();
  useFadeIn();

  const navItems = navRoutes().map((r) => ({ path: pathFor(r.key, lang), label: t(r.labelKey) }));
  const contactoPath = pathFor('contacto', lang);

  const areas = t('creativePage.areas');

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: sharedCss + css }} />

      <Seo
        title={t('seo.creative.title')}
        description={t('seo.creative.description')}
        path={pathFor('creative', lang)}
        lang={lang}
        alternatePath={otherLangPath('creative', lang)}
      />
      <StructuredData id="organization" data={organizationJsonLd(lang)} />

      <SceneTransitions page="creative" zones={CR_SCENE_ZONES} />

      <Header scrolled={navScrolled} navItems={navItems} ctaHref={contactoPath} ctaLabel={t('nav.ctaContacto')} logoHref={pathFor('home', lang)} />

      <section className="cr-hero">
        <div className="cr-hero-inner">
          <p className="cr-hero-eyebrow">{t('creativePage.eyebrow')}</p>
          <h1>{t('creativePage.h1')}</h1>
          <p className="cr-hero-sub">{t('creativePage.sub')}</p>
          <Button
            variant="primary"
            href={contactoPath}
            onClick={() => trackEvent('cta_click', { cta: 'falar_projeto', page: 'creative_hero', page_language: lang })}
          >
            {t('creativePage.ctaPrimary')}
          </Button>
        </div>
      </section>

      <section id="cr-abordagem" className="fade-in">
        <h2 className="cr-approach-title">{t('creativePage.approachTitle')}</h2>
        <p className="cr-approach-text">{t('creativePage.approachText')}</p>
      </section>

      <section id="cr-areas">
        <p className="cr-areas-eyebrow fade-in">{t('creativePage.areasLabel')}</p>
        <h2 className="cr-areas-title fade-in">{t('creativePage.areasTitle')}</h2>
        <div className="cr-areas-grid fade-in">
          {areas.map((a, i) => (
            <div key={i} className="cr-area">
              <div className="cr-area-num">{String(i + 1).padStart(2, '0')}</div>
              <div className="cr-area-name">{a.name}</div>
              <div className="cr-area-items">
                {a.items.map((item, ii) => <span key={ii} className="tag">{item}</span>)}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="scene-zone" id="cr-zone-1" aria-hidden="true" />

      <section id="cr-relacao">
        <div className="cr-relacao-inner fade-in">
          <p className="section-label">{t('creativePage.relationLabel')}</p>
          <h2 className="cr-relacao-title">{t('creativePage.relationTitle')}</h2>
          <p className="cr-relacao-text">{t('creativePage.relationText')}</p>
        </div>
      </section>

      <CTASection
        id="cr-cta"
        luz
        title={t('creativePage.ctaTitle')}
        buttonLabel={t('creativePage.ctaButton')}
        buttonHref={contactoPath}
        buttonOnClick={() => trackEvent('cta_click', { cta: 'falar_projeto', page: 'creative_final', page_language: lang })}
      />

      <Footer onHome={false} />
    </>
  );
}
