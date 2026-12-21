import { useLanguage } from "../i18n/LanguageProvider.jsx";
import Header from "../components/layout/Header.jsx";
import Footer from "../components/layout/Footer.jsx";
import CTASection from "../components/sections/CTASection.jsx";
import SceneTransitions from "../components/SceneTransitions.jsx";
import Seo from "../components/seo/Seo.jsx";
import StructuredData, { organizationJsonLd } from "../components/seo/StructuredData.jsx";
import { trackEvent } from "../analytics.js";
import { navRoutes, pathFor, otherLangPath } from "../routes.js";
import { sharedCss } from "../styles/shared.js";
import { useFadeIn, useNavScroll } from "../hooks/scrollEffects.js";

// Centro editorial — linguagem visual própria: lista editorial de artigos
// (número + categoria + título + CTA), não uma grelha de blog genérica.
// Hoje só existem 3 artigos (todos no mesmo estágio inicial do funil); a
// estrutura funciona sem alterações quando mais forem publicados.
const css = `
  .in-hero { padding-top: 8rem; }
  .in-hero-inner { max-width: 820px; }
  .in-hero-eyebrow {
    display: flex; align-items: center; gap: var(--space-sm);
    font-size: 0.78rem; font-weight: 500; letter-spacing: 0.12em;
    text-transform: uppercase; color: var(--accent-text); margin-bottom: var(--space-lg);
  }
  .in-hero-eyebrow::before { content: ''; display: inline-block; width: 24px; height: 1px; background: var(--accent); }
  .in-hero h1 { font-family: var(--font-sans); font-size: clamp(2.4rem, 5vw, 4rem); margin: 0.75rem 0 1.25rem; }
  .in-hero-sub { font-size: 1.1rem; color: var(--muted); max-width: 640px; line-height: 1.7; }

  #in-categorias { border-top: var(--hairline); }
  .in-categories-list { display: flex; flex-wrap: wrap; gap: 0.6rem; margin-top: 2rem; }

  #in-artigos { border-top: var(--hairline); }
  .in-articles-list { margin-top: 3rem; }
  .in-article {
    display: grid; grid-template-columns: 3.5rem 1fr; gap: 1.5rem;
    padding: 2rem 0; border-bottom: var(--hairline);
  }
  .in-articles-list .in-article:first-child { border-top: var(--hairline); }
  .in-article-num { font-family: var(--font-sans); font-size: 0.85rem; font-weight: 700; color: var(--accent-text); }
  .in-article-category { font-size: 0.78rem; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); margin-bottom: 0.6rem; }
  .in-article-title { font-family: var(--font-sans); font-size: 1.35rem; font-weight: 700; color: var(--offwhite); margin-bottom: 0.6rem; max-width: 680px; }
  .in-article-desc { font-size: 0.95rem; color: var(--muted); line-height: 1.7; max-width: 620px; margin-bottom: 1rem; }

  #in-cta { border-top: var(--hairline); text-align: center; }

  @media (max-width: 900px) {
    .in-article { grid-template-columns: 1fr; gap: 0.5rem; }
  }
`;

const IN_SCENE_ZONES = [
  { id: 'in-zone-1', from: 'right', to: 'top', geo: 'icosahedron', color: 0xffffff },
];

export default function Insights() {
  const { lang, t } = useLanguage();
  const navScrolled = useNavScroll();
  useFadeIn();

  const navItems = navRoutes().map((r) => ({ path: pathFor(r.key, lang), label: t(r.labelKey) }));
  const contactoPath = pathFor('contacto', lang);

  const categories = t('insightsPage.categories');
  const articles = t('insightsPage.articles');

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: sharedCss + css }} />

      <Seo
        title={t('seo.insights.title')}
        description={t('seo.insights.description')}
        path={pathFor('insights', lang)}
        lang={lang}
        alternatePath={otherLangPath('insights', lang)}
      />
      <StructuredData id="organization" data={organizationJsonLd(lang)} />

      <SceneTransitions page="insights" zones={IN_SCENE_ZONES} />

      <Header scrolled={navScrolled} navItems={navItems} ctaHref={contactoPath} ctaLabel={t('nav.ctaContacto')} logoHref={pathFor('home', lang)} />

      <section className="in-hero">
        <div className="in-hero-inner">
          <p className="in-hero-eyebrow">{t('insightsPage.eyebrow')}</p>
          <h1>{t('insightsPage.h1')}</h1>
          <p className="in-hero-sub">{t('insightsPage.sub')}</p>
        </div>
      </section>

      <section id="in-categorias">
        <p className="section-label fade-in">{t('insightsPage.categoriesLabel')}</p>
        <div className="in-categories-list fade-in">
          {categories.map((c, i) => <span key={i} className="tag">{c}</span>)}
        </div>
      </section>

      <div className="scene-zone" id="in-zone-1" aria-hidden="true" />

      <section id="in-artigos">
        <p className="section-label fade-in">{t('insightsPage.articlesLabel')}</p>
        <h2 className="section-title fade-in">{t('insightsPage.articlesTitle')}</h2>
        <div className="in-articles-list">
          {articles.map((a, i) => (
            <a key={i} href={pathFor(a.routeKey, lang)} className="in-article fade-in" onClick={() => trackEvent('cta_click', { cta: 'ler_artigo', target: a.routeKey, page: 'insights', page_language: lang })}>
              <div className="in-article-num">{String(i + 1).padStart(2, '0')}</div>
              <div>
                <p className="in-article-category">{a.category}</p>
                <h3 className="in-article-title">{a.title}</h3>
                <p className="in-article-desc">{a.desc}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      <CTASection
        id="in-cta"
        luz
        title={t('insightsPage.ctaTitle')}
        sub={t('insightsPage.ctaSub')}
        buttonLabel={t('insightsPage.ctaButton')}
        buttonHref={contactoPath}
        buttonOnClick={() => trackEvent('cta_click', { cta: 'falar_onda', page: 'insights_final', page_language: lang })}
      />

      <Footer onHome={false} />
    </>
  );
}
