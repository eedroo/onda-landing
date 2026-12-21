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

// Estudo de caso genérico: o conteúdo de cada projeto vive em i18n, em
// `<pageKey>` (texto e imagens) e `seo.<seoKey>`. Campos opcionais:
// `facts` (faixa de números do projeto), `liveUrl`/`liveLabel` (link para o
// projeto publicado), `galleryImages` (capturas desktop: 1 grande + as
// restantes em pares), `galleryMobileImage` (uma captura mobile) ou
// `galleryMobileImages` (fila de capturas mobile, para apps).
const css = `
  .cs-hero { padding-top: 8rem; }
  .cs-hero-inner { max-width: 820px; }
  .cs-hero-eyebrow {
    display: flex; align-items: center; gap: var(--space-sm);
    font-size: 0.78rem; font-weight: 500; letter-spacing: 0.12em;
    text-transform: uppercase; color: var(--accent-text); margin-bottom: var(--space-lg);
  }
  .cs-hero-eyebrow::before { content: ''; display: inline-block; width: 24px; height: 1px; background: var(--accent); }
  .cs-hero-category { font-size: 0.78rem; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); margin-bottom: 0.75rem; }
  .cs-hero h1 { font-family: var(--font-sans); font-size: clamp(2.4rem, 5vw, 4rem); margin: 0 0 1.25rem; }
  .cs-hero-sub { font-size: 1.1rem; color: var(--muted); max-width: 640px; line-height: 1.7; margin-bottom: 2.5rem; }
  .cs-hero-image { border-radius: var(--radius-md); overflow: hidden; border: var(--hairline); aspect-ratio: 21 / 9; }
  .cs-hero-image img { width: 100%; height: 100%; object-fit: cover; object-position: top; display: block; }
  .cs-hero-live { display: inline-block; margin: -1rem 0 2.5rem; font-size: 0.9rem; color: var(--accent-text); }

  /* Números do projeto — faixa horizontal, sem cartões. */
  .cs-facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1.5rem; margin-top: 3rem; border-top: var(--hairline); padding-top: 2rem; }
  .cs-fact-value { font-family: var(--font-sans); font-size: clamp(1.8rem, 3.5vw, 2.6rem); font-weight: 700; color: var(--offwhite); line-height: 1; }
  .cs-fact-label { margin-top: 0.6rem; font-size: 0.85rem; color: var(--muted); line-height: 1.5; }

  /* Contexto / desafio — texto corrido, duas colunas largas. */
  #cs-contexto, #cs-desafio { border-top: var(--hairline); }
  .cs-prose { margin-top: 2rem; max-width: 700px; }
  .cs-prose p { font-size: 1.02rem; color: var(--offwhite); line-height: 1.8; margin-bottom: 1.25rem; }
  .cs-prose p:last-child { margin-bottom: 0; }
  .cs-prose-muted { font-size: 1rem; color: var(--muted); line-height: 1.8; max-width: 700px; margin-top: 2rem; }

  /* Solução — texto + lista de entregáveis em tags. */
  #cs-solucao { border-top: var(--hairline); }
  .cs-solution-items { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 1.5rem; }

  /* Galeria — imagens grandes, ritmo editorial: 1 grande + 2 lado a lado,
     repetido conforme o número de imagens, sem grelha uniforme de thumbs. */
  #cs-galeria { border-top: var(--hairline); }
  .cs-gallery { margin-top: 3rem; display: flex; flex-direction: column; gap: 1.5rem; }
  .cs-gallery-main { border-radius: var(--radius-md); overflow: hidden; border: var(--hairline); aspect-ratio: 16 / 10; }
  .cs-gallery-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
  /* 16/10 = proporção real das capturas desktop: mostram-se inteiras, sem corte. */
  .cs-gallery-row .cs-gallery-item { border-radius: var(--radius-md); overflow: hidden; border: var(--hairline); aspect-ratio: 16 / 10; }
  .cs-gallery-row .cs-gallery-item:last-child:nth-child(odd) { grid-column: 1 / -1; }
  .cs-gallery img { width: 100%; height: 100%; object-fit: cover; object-position: top; display: block; }
  /* Fila de ecrãs mobile (apps): rola na horizontal em ecrãs estreitos. */
  .cs-phones { margin-top: 1.5rem; display: grid; grid-auto-flow: column; grid-auto-columns: minmax(180px, 240px); gap: 1.25rem; overflow-x: auto; padding-bottom: 0.5rem; scroll-snap-type: x mandatory; }
  .cs-phone { scroll-snap-align: start; border-radius: 22px; overflow: hidden; border: var(--hairline); background: var(--card); }
  .cs-phone img { width: 100%; display: block; }
  .cs-gallery-note { margin-top: 1.25rem; font-size: 0.78rem; color: var(--muted); }
  .cs-phone-caption { margin-top: 0.6rem; font-size: 0.8rem; color: var(--muted); }
  .cs-gallery-mobile { margin-top: 1.5rem; max-width: 320px; border-radius: var(--radius-md); overflow: hidden; border: var(--hairline); }
  .cs-gallery-mobile img { width: 100%; display: block; }
  .cs-gallery-mobile-caption { margin-top: 0.75rem; font-size: 0.8rem; color: var(--muted); }

  /* Trabalho realizado — lista objetiva, sem tags/cartões. */
  #cs-entregaveis { border-top: var(--hairline); }
  .cs-deliverables-list { margin-top: 2rem; max-width: 700px; }
  .cs-deliverable-row { display: flex; gap: 1rem; align-items: baseline; padding: 1rem 0; border-bottom: var(--hairline); font-size: 0.98rem; color: var(--offwhite); }
  .cs-deliverables-list .cs-deliverable-row:first-child { border-top: var(--hairline); }
  .cs-deliverable-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--accent); margin-top: 0.55rem; flex-shrink: 0; }

  #cs-resultado { border-top: var(--hairline); }

  #cs-cta { border-top: var(--hairline); text-align: center; }
  .cs-back-link { display: inline-block; margin-top: 2rem; font-size: 0.9rem; color: var(--muted); }
`;

const CS_SCENE_ZONES = [
  { id: 'cs-zone-1', from: 'top-right', to: 'bottom-left', geo: 'torusKnot', color: 0xffffff },
  { id: 'cs-zone-2', from: 'left', to: 'top', geo: 'octahedron', color: 0xadd4ff },
];

export default function CaseStudy({ pageKey, routeKey, seoKey, trackingPage }) {
  const { lang, t } = useLanguage();
  const navScrolled = useNavScroll();
  useFadeIn();

  const navItems = navRoutes().map((r) => ({ path: pathFor(r.key, lang), label: t(r.labelKey) }));
  const contactoPath = pathFor('contacto', lang);
  const projetosPath = pathFor('projetos', lang);

  const k = (key) => t(`${pageKey}.${key}`);
  // t() devolve a própria chave quando ela não existe — campos opcionais
  // só contam se vierem com o tipo certo.
  const opt = (key, isOk) => { const v = k(key); return isOk(v) ? v : null; };
  const solutionItems = k('solutionItems');
  const galleryImages = opt('galleryImages', Array.isArray) ?? [];
  const galleryMobileImage = opt('galleryMobileImage', (v) => v && typeof v === 'object' && v.src);
  const galleryMobileImages = opt('galleryMobileImages', Array.isArray) ?? [];
  const facts = opt('facts', Array.isArray) ?? [];
  const liveUrl = opt('liveUrl', (v) => typeof v === 'string' && v.startsWith('http'));
  const galleryNote = opt('galleryNote', (v) => typeof v === 'string' && v !== `${pageKey}.galleryNote`);
  const deliverables = k('deliverables');

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: sharedCss + css }} />

      <Seo
        title={t(`seo.${seoKey}.title`)}
        description={t(`seo.${seoKey}.description`)}
        path={pathFor(routeKey, lang)}
        lang={lang}
        alternatePath={otherLangPath(routeKey, lang)}
        image={k('heroImage')}
      />
      <StructuredData id="organization" data={organizationJsonLd(lang)} />

      <SceneTransitions zones={CS_SCENE_ZONES} />

      <Header scrolled={navScrolled} navItems={navItems} ctaHref={contactoPath} ctaLabel={t('nav.ctaContacto')} logoHref={pathFor('home', lang)} />

      <section className="cs-hero">
        <div className="cs-hero-inner">
          <p className="cs-hero-eyebrow">{k('eyebrow')}</p>
          <p className="cs-hero-category">{k('category')}</p>
          <h1>{k('title')}</h1>
          <p className="cs-hero-sub">{k('sub')}</p>
          {liveUrl && (
            <a href={liveUrl} className="cs-hero-live" target="_blank" rel="noopener noreferrer"
              onClick={() => trackEvent('cta_click', { cta: 'ver_online', page: trackingPage, page_language: lang })}>
              {k('liveLabel')} ↗
            </a>
          )}
        </div>
        <div className="cs-hero-image fade-in">
          <img src={k('heroImage')} alt={k('title')} />
        </div>
        {facts.length > 0 && (
          <div className="cs-facts fade-in">
            {facts.map((f, i) => (
              <div key={i}>
                <div className="cs-fact-value">{f.value}</div>
                <div className="cs-fact-label">{f.label}</div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section id="cs-contexto">
        <p className="section-label fade-in">{k('contextLabel')}</p>
        <h2 className="section-title fade-in">{k('contextTitle')}</h2>
        <div className="cs-prose fade-in">
          <p>{k('contextText1')}</p>
          <p>{k('contextText2')}</p>
        </div>
      </section>

      <section id="cs-desafio">
        <p className="section-label fade-in">{k('challengeLabel')}</p>
        <h2 className="section-title fade-in">{k('challengeTitle')}</h2>
        <p className="cs-prose-muted fade-in">{k('challengeText')}</p>
      </section>

      <section id="cs-solucao">
        <p className="section-label fade-in">{k('solutionLabel')}</p>
        <h2 className="section-title fade-in">{k('solutionTitle')}</h2>
        <p className="cs-prose-muted fade-in" style={{ marginTop: '1.5rem' }}>{k('solutionText')}</p>
        <div className="cs-solution-items fade-in">
          {solutionItems.map((item, i) => <span key={i} className="tag">{item}</span>)}
        </div>
      </section>

      <div className="scene-zone" id="cs-zone-1" aria-hidden="true" />

      <section id="cs-galeria">
        <p className="section-label fade-in">{k('galleryLabel')}</p>
        <h2 className="section-title fade-in">{k('galleryTitle')}</h2>
        {galleryImages.length > 0 && (
          <div className="cs-gallery fade-in">
            <div className="cs-gallery-main">
              <img src={galleryImages[0].src} alt={galleryImages[0].alt} loading="lazy" />
            </div>
            {galleryImages.length > 1 && (
              <div className="cs-gallery-row">
                {galleryImages.slice(1).map((img, i) => (
                  <div key={i} className="cs-gallery-item">
                    <img src={img.src} alt={img.alt} loading="lazy" />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {galleryMobileImage && (
          <div className="cs-gallery-mobile fade-in">
            <img src={galleryMobileImage.src} alt={galleryMobileImage.alt} loading="lazy" />
          </div>
        )}
        {galleryMobileImages.length > 0 && (
          <div className="cs-phones fade-in">
            {galleryMobileImages.map((img, i) => (
              <figure key={i} style={{ margin: 0 }}>
                <div className="cs-phone"><img src={img.src} alt={img.alt} loading="lazy" /></div>
                {img.caption && <figcaption className="cs-phone-caption">{img.caption}</figcaption>}
              </figure>
            ))}
          </div>
        )}
        {galleryNote && <p className="cs-gallery-note fade-in">{galleryNote}</p>}
      </section>

      <section id="cs-entregaveis">
        <p className="section-label fade-in">{k('deliverablesLabel')}</p>
        <h2 className="section-title fade-in">{k('deliverablesTitle')}</h2>
        <div className="cs-deliverables-list fade-in">
          {deliverables.map((d, i) => (
            <div key={i} className="cs-deliverable-row"><div className="cs-deliverable-dot" />{d}</div>
          ))}
        </div>
      </section>

      <div className="scene-zone" id="cs-zone-2" aria-hidden="true" />

      <section id="cs-resultado">
        <p className="section-label fade-in">{k('resultLabel')}</p>
        <h2 className="section-title fade-in">{k('resultTitle')}</h2>
        <p className="cs-prose-muted fade-in">{k('resultText')}</p>
      </section>

      <CTASection
        id="cs-cta"
        luz
        title={k('ctaTitle')}
        buttonLabel={k('ctaButton')}
        buttonHref={contactoPath}
        buttonOnClick={() => trackEvent('cta_click', { cta: 'falar_onda', page: `${trackingPage}_final`, page_language: lang })}
      />
      <div style={{ textAlign: 'center', paddingBottom: '4rem' }}>
        <a href={projetosPath} className="cs-back-link">← {k('backToProjects')}</a>
      </div>

      <Footer onHome={false} />
    </>
  );
}
