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
  .cs-hero-image img { width: 100%; height: 100%; object-fit: cover; display: block; }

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
  .cs-gallery-row .cs-gallery-item { border-radius: var(--radius-md); overflow: hidden; border: var(--hairline); aspect-ratio: 4 / 3; }
  .cs-gallery img { width: 100%; height: 100%; object-fit: cover; display: block; }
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

export default function ProjetoDiego() {
  const { lang, t } = useLanguage();
  const navScrolled = useNavScroll();
  useFadeIn();

  const navItems = navRoutes().map((r) => ({ path: pathFor(r.key, lang), label: t(r.labelKey) }));
  const contactoPath = pathFor('contacto', lang);
  const projetosPath = pathFor('projetos', lang);

  const solutionItems = t('projetoDiegoPage.solutionItems');
  const galleryImages = t('projetoDiegoPage.galleryImages');
  const galleryMobileImage = t('projetoDiegoPage.galleryMobileImage');
  const deliverables = t('projetoDiegoPage.deliverables');

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: sharedCss + css }} />

      <Seo
        title={t('seo.projetoDiego.title')}
        description={t('seo.projetoDiego.description')}
        path={pathFor('projeto-diego', lang)}
        lang={lang}
        alternatePath={otherLangPath('projeto-diego', lang)}
        image={t('projetoDiegoPage.heroImage')}
      />
      <StructuredData id="organization" data={organizationJsonLd(lang)} />

      <SceneTransitions page="projeto-diego" zones={CS_SCENE_ZONES} />

      <Header scrolled={navScrolled} navItems={navItems} ctaHref={contactoPath} ctaLabel={t('nav.ctaContacto')} logoHref={pathFor('home', lang)} />

      <section className="cs-hero">
        <div className="cs-hero-inner">
          <p className="cs-hero-eyebrow">{t('projetoDiegoPage.eyebrow')}</p>
          <p className="cs-hero-category">{t('projetoDiegoPage.category')}</p>
          <h1>{t('projetoDiegoPage.title')}</h1>
          <p className="cs-hero-sub">{t('projetoDiegoPage.sub')}</p>
        </div>
        <div className="cs-hero-image fade-in">
          <img src={t('projetoDiegoPage.heroImage')} alt={t('projetoDiegoPage.title')} />
        </div>
      </section>

      <section id="cs-contexto">
        <p className="section-label fade-in">{t('projetoDiegoPage.contextLabel')}</p>
        <h2 className="section-title fade-in">{t('projetoDiegoPage.contextTitle')}</h2>
        <div className="cs-prose fade-in">
          <p>{t('projetoDiegoPage.contextText1')}</p>
          <p>{t('projetoDiegoPage.contextText2')}</p>
        </div>
      </section>

      <section id="cs-desafio">
        <p className="section-label fade-in">{t('projetoDiegoPage.challengeLabel')}</p>
        <h2 className="section-title fade-in">{t('projetoDiegoPage.challengeTitle')}</h2>
        <p className="cs-prose-muted fade-in">{t('projetoDiegoPage.challengeText')}</p>
      </section>

      <section id="cs-solucao">
        <p className="section-label fade-in">{t('projetoDiegoPage.solutionLabel')}</p>
        <h2 className="section-title fade-in">{t('projetoDiegoPage.solutionTitle')}</h2>
        <p className="cs-prose-muted fade-in" style={{ marginTop: '1.5rem' }}>{t('projetoDiegoPage.solutionText')}</p>
        <div className="cs-solution-items fade-in">
          {solutionItems.map((item, i) => <span key={i} className="tag">{item}</span>)}
        </div>
      </section>

      <div className="scene-zone" id="cs-zone-1" aria-hidden="true" />

      <section id="cs-galeria">
        <p className="section-label fade-in">{t('projetoDiegoPage.galleryLabel')}</p>
        <h2 className="section-title fade-in">{t('projetoDiegoPage.galleryTitle')}</h2>
        <div className="cs-gallery fade-in">
          <div className="cs-gallery-main">
            <img src={galleryImages[0].src} alt={galleryImages[0].alt} loading="lazy" />
          </div>
          <div className="cs-gallery-row">
            {galleryImages.slice(1).map((img, i) => (
              <div key={i} className="cs-gallery-item">
                <img src={img.src} alt={img.alt} loading="lazy" />
              </div>
            ))}
          </div>
        </div>
        <div className="cs-gallery-mobile fade-in">
          <img src={galleryMobileImage.src} alt={galleryMobileImage.alt} loading="lazy" />
        </div>
      </section>

      <section id="cs-entregaveis">
        <p className="section-label fade-in">{t('projetoDiegoPage.deliverablesLabel')}</p>
        <h2 className="section-title fade-in">{t('projetoDiegoPage.deliverablesTitle')}</h2>
        <div className="cs-deliverables-list fade-in">
          {deliverables.map((d, i) => (
            <div key={i} className="cs-deliverable-row"><div className="cs-deliverable-dot" />{d}</div>
          ))}
        </div>
      </section>

      <div className="scene-zone" id="cs-zone-2" aria-hidden="true" />

      <section id="cs-resultado">
        <p className="section-label fade-in">{t('projetoDiegoPage.resultLabel')}</p>
        <h2 className="section-title fade-in">{t('projetoDiegoPage.resultTitle')}</h2>
        <p className="cs-prose-muted fade-in">{t('projetoDiegoPage.resultText')}</p>
      </section>

      <CTASection
        id="cs-cta"
        luz
        title={t('projetoDiegoPage.ctaTitle')}
        buttonLabel={t('projetoDiegoPage.ctaButton')}
        buttonHref={contactoPath}
        buttonOnClick={() => trackEvent('cta_click', { cta: 'falar_onda', page: 'projeto_diego_final', page_language: lang })}
      />
      <div style={{ textAlign: 'center', paddingBottom: '4rem' }}>
        <a href={projetosPath} className="cs-back-link">← {t('projetoDiegoPage.backToProjects')}</a>
      </div>

      <Footer onHome={false} />
    </>
  );
}
