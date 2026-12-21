import { useLanguage } from "../i18n/LanguageProvider.jsx";
import Header from "../components/layout/Header.jsx";
import Footer from "../components/layout/Footer.jsx";
import Button from "../components/ui/Button.jsx";
import SceneTransitions from "../components/SceneTransitions.jsx";
import Seo from "../components/seo/Seo.jsx";
import StructuredData, { organizationJsonLd, articleJsonLd } from "../components/seo/StructuredData.jsx";
import { trackEvent } from "../analytics.js";
import { navRoutes, pathFor, otherLangPath } from "../routes.js";
import { sharedCss } from "../styles/shared.js";
import { useFadeIn, useNavScroll } from "../hooks/scrollEffects.js";

// Página de artigo genérica, partilhada pelos 3 artigos do Insights — a
// estrutura (hero, índice, secções, CTA contextual, artigos relacionados)
// é idêntica nos três; só o conteúdo muda (vem de i18n, por `articleKey`).
// Criada como componente partilhado desde o início (ao contrário de
// Software/Websites/Automação) porque aqui a repetição é real e imediata:
// 3 artigos com a mesma anatomia, não 1 página com uma variação pontual.
// Imagens de capa reais do lote editorial de dez/2026 (Drive, pasta "07 Blog
// e Google") — versão "_texto" (com título já composto na imagem),
// priorizada a pedido. Servem também como og:image/twitter:image (Seo).
const COVER_IMAGE = {
  'insight-crescimento': '/insights/crescimento-empresarial.jpg',
  'insight-sinais': '/insights/sinais-sistema-gestao.jpg',
  'insight-comparacao': '/insights/software-personalizado-vs-pronto.jpg',
};

const css = `
  .ar-hero { padding-top: 8rem; }
  .ar-hero-inner { max-width: 760px; }
  .ar-hero-eyebrow {
    display: flex; align-items: center; gap: var(--space-sm);
    font-size: 0.78rem; font-weight: 500; letter-spacing: 0.12em;
    text-transform: uppercase; color: var(--accent-text); margin-bottom: var(--space-lg);
  }
  .ar-hero-eyebrow::before { content: ''; display: inline-block; width: 24px; height: 1px; background: var(--accent); }
  .ar-hero-category { font-size: 0.78rem; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); margin-bottom: 0.75rem; }
  .ar-hero h1 { font-family: var(--font-sans); font-size: clamp(2rem, 4.5vw, 3.2rem); line-height: 1.15; margin: 0 0 1.5rem; }
  .ar-hero-intro { font-size: 1.15rem; color: var(--offwhite); max-width: 700px; line-height: 1.8; }
  .ar-cover { margin-top: 3rem; border: var(--hairline); border-radius: var(--radius-md); overflow: hidden; }
  .ar-cover img { display: block; width: 100%; height: auto; }

  /* Índice — âncoras simples, só aparece a partir de um certo número de
     secções (3 artigos têm índice; nada impede uma página mais curta de
     omiti-lo no futuro). */
  #ar-indice { border-top: var(--hairline); padding-top: 3rem; padding-bottom: 3rem; }
  .ar-toc-label { font-size: 0.78rem; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); margin-bottom: 1.25rem; }
  .ar-toc-list { display: flex; flex-direction: column; gap: 0.75rem; max-width: 700px; }
  .ar-toc-list a { color: var(--offwhite); font-size: 0.95rem; text-decoration: none; border-bottom: var(--hairline); padding-bottom: 0.75rem; display: block; }
  .ar-toc-list a:hover { color: var(--accent-text); }

  #ar-corpo { border-top: var(--hairline); }
  .ar-body { max-width: 700px; }
  .ar-section { padding: 2.5rem 0; border-bottom: var(--hairline); }
  .ar-body .ar-section:first-child { padding-top: 0; }
  .ar-body .ar-section:last-child { border-bottom: none; }
  .ar-section h2 { font-family: var(--font-sans); font-size: 1.4rem; font-weight: 700; color: var(--offwhite); margin-bottom: 1.25rem; scroll-margin-top: 6rem; }
  .ar-section p { font-size: 1.02rem; color: var(--muted); line-height: 1.85; margin-bottom: 1.1rem; }
  .ar-section p:last-child { margin-bottom: 0; }

  /* CTA contextual — meio do funil, não o CTA final centrado do site;
     uma caixa discreta alinhada à esquerda, parte do corpo do artigo. */
  #ar-cta-contextual { border-top: var(--hairline); }
  .ar-inline-cta { max-width: 700px; padding: 2rem; border: var(--hairline); border-radius: var(--radius-md); }
  .ar-inline-cta-label { font-size: 0.78rem; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: var(--accent-text); margin-bottom: 0.75rem; }
  .ar-inline-cta-text { font-size: 1.1rem; color: var(--offwhite); margin-bottom: 1.25rem; max-width: 560px; }

  #ar-relacionados { border-top: var(--hairline); }
  .ar-related-list { display: flex; flex-direction: column; gap: 0; max-width: 700px; margin-top: 1.5rem; }
  .ar-related-item { padding: 1.25rem 0; border-bottom: var(--hairline); font-size: 1rem; color: var(--offwhite); text-decoration: none; }
  .ar-related-list .ar-related-item:first-child { border-top: var(--hairline); }
  .ar-related-item:hover { color: var(--accent-text); }

  .ar-back-link { display: inline-block; margin: 2.5rem 0 4rem; font-size: 0.9rem; color: var(--muted); }
`;

const AR_SCENE_ZONES = [
  { id: 'ar-zone-1', from: 'left', to: 'right', geo: 'octahedron', color: 0xffffff },
];

export default function InsightArticle({ articleKey, routeKey }) {
  const { lang, t } = useLanguage();
  const navScrolled = useNavScroll();
  useFadeIn();

  const navItems = navRoutes().map((r) => ({ path: pathFor(r.key, lang), label: t(r.labelKey) }));
  const contactoPath = pathFor('contacto', lang);
  const insightsPath = pathFor('insights', lang);

  const base = `insightArticles.${articleKey}`;
  const sections = t(`${base}.sections`);
  const related = t(`${base}.related`);
  const seoKey = {
    'insight-crescimento': 'insightCrescimento',
    'insight-sinais': 'insightSinais',
    'insight-comparacao': 'insightComparacao',
  }[routeKey];
  const coverImage = COVER_IMAGE[routeKey];

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: sharedCss + css }} />

      <Seo
        title={t(`seo.${seoKey}.title`)}
        description={t(`seo.${seoKey}.description`)}
        path={pathFor(routeKey, lang)}
        lang={lang}
        alternatePath={otherLangPath(routeKey, lang)}
        image={coverImage}
      />
      <StructuredData id="organization" data={organizationJsonLd(lang)} />
      <StructuredData
        id="article"
        data={articleJsonLd({
          title: t(`${base}.title`),
          description: t(`seo.${seoKey}.description`),
          path: pathFor(routeKey, lang),
          lang,
          image: coverImage,
        })}
      />

      <SceneTransitions page="artigo" zones={AR_SCENE_ZONES} />

      <Header scrolled={navScrolled} navItems={navItems} ctaHref={contactoPath} ctaLabel={t('nav.ctaContacto')} logoHref={pathFor('home', lang)} />

      <section className="ar-hero">
        <div className="ar-hero-inner">
          <p className="ar-hero-eyebrow">{t(`${base}.eyebrow`)}</p>
          <p className="ar-hero-category">{t(`${base}.category`)}</p>
          <h1>{t(`${base}.title`)}</h1>
          <p className="ar-hero-intro">{t(`${base}.intro`)}</p>
          {coverImage && (
            <div className="ar-cover fade-in">
              <img src={coverImage} alt={t(`${base}.title`)} width="1200" height="630" loading="eager" />
            </div>
          )}
        </div>
      </section>

      <section id="ar-indice">
        <p className="ar-toc-label fade-in">{t('insightsPage.tocLabel')}</p>
        <div className="ar-toc-list fade-in">
          {sections.map((s, i) => (
            <a key={i} href={`#ar-sec-${i}`}>{s.heading}</a>
          ))}
        </div>
      </section>

      <section id="ar-corpo">
        <div className="ar-body">
          {sections.map((s, i) => (
            <div key={i} className="ar-section">
              <h2 id={`ar-sec-${i}`}>{s.heading}</h2>
              {s.paragraphs.map((p, pi) => <p key={pi}>{p}</p>)}
            </div>
          ))}
        </div>
      </section>

      <div className="scene-zone" id="ar-zone-1" aria-hidden="true" />

      <section id="ar-cta-contextual">
        <div className="ar-inline-cta fade-in">
          <p className="ar-inline-cta-label">{t(`${base}.ctaLabel`)}</p>
          <p className="ar-inline-cta-text">{t(`${base}.ctaText`)}</p>
          <Button
            variant="primary"
            href={pathFor(t(`${base}.ctaRouteKey`), lang)}
            onClick={() => trackEvent('cta_click', { cta: 'insight_proximo_passo', target: t(`${base}.ctaRouteKey`), page: routeKey, page_language: lang })}
          >
            {t(`${base}.ctaButton`)}
          </Button>
        </div>
      </section>

      {related.length > 0 && (
        <section id="ar-relacionados">
          <p className="section-label fade-in">{t(`${base}.relatedLabel`)}</p>
          <div className="ar-related-list fade-in">
            {related.map((r, i) => (
              <a key={i} href={pathFor(r.routeKey, lang)} className="ar-related-item">{r.title} →</a>
            ))}
          </div>
        </section>
      )}

      <div style={{ textAlign: 'center' }}>
        <a href={insightsPath} className="ar-back-link">← {t('insightsPage.backToInsights')}</a>
      </div>

      <Footer onHome={false} />
    </>
  );
}
