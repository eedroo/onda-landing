import { useLanguage } from "../i18n/LanguageProvider.jsx";
import Header from "../components/layout/Header.jsx";
import Footer from "../components/layout/Footer.jsx";
import CTASection from "../components/sections/CTASection.jsx";
import Seo from "../components/seo/Seo.jsx";
import StructuredData, { organizationJsonLd } from "../components/seo/StructuredData.jsx";
import { trackEvent } from "../analytics.js";
import { navRoutes, pathFor, otherLangPath } from "../routes.js";
import { sharedCss } from "../styles/shared.js";
import { useFadeIn, useNavScroll } from "../hooks/scrollEffects.js";

// Portefólio — linguagem visual própria, mais narrativa do que as páginas
// comerciais: imagem grande e assimétrica por projeto, sem grelha de
// cartões repetidos. Hoje só existe um projeto publicável (Diego — ver
// auditoria do Sprint 6); a composição funciona para 1 ou vários projetos
// sem alterações estruturais quando o segundo for adicionado.
const css = `
  .pr-hero { padding-top: 8rem; }
  .pr-hero-inner { max-width: 820px; }
  .pr-hero-eyebrow {
    display: flex; align-items: center; gap: var(--space-sm);
    font-size: 0.78rem; font-weight: 500; letter-spacing: 0.12em;
    text-transform: uppercase; color: var(--accent); margin-bottom: var(--space-lg);
  }
  .pr-hero-eyebrow::before { content: ''; display: inline-block; width: 24px; height: 1px; background: var(--accent); }
  .pr-hero h1 { font-family: 'Space Grotesk', sans-serif; font-size: clamp(2.4rem, 5vw, 4rem); margin: 0.75rem 0 1.25rem; }
  .pr-hero-sub { font-size: 1.1rem; color: var(--muted); max-width: 640px; line-height: 1.7; }

  #pr-trabalho { border-top: var(--hairline); }
  .pr-projects-list { margin-top: 3rem; display: flex; flex-direction: column; gap: 5rem; }
  .pr-project {
    display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 3rem; align-items: center;
  }
  .pr-project:nth-child(2n) { direction: rtl; }
  .pr-project:nth-child(2n) > * { direction: ltr; }
  .pr-project-image {
    border-radius: var(--radius-md); overflow: hidden; border: var(--hairline);
    aspect-ratio: 16 / 10;
  }
  .pr-project-image img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .pr-project-num { font-family: 'Space Grotesk', sans-serif; font-size: 0.78rem; font-weight: 700; color: var(--accent); margin-bottom: 1rem; display: block; }
  .pr-project-category { font-size: 0.78rem; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); margin-bottom: 0.75rem; }
  .pr-project-name { font-family: 'Space Grotesk', sans-serif; font-size: clamp(1.8rem, 4vw, 2.6rem); font-weight: 700; color: var(--offwhite); margin-bottom: 1rem; }
  .pr-project-desc { font-size: 0.98rem; color: var(--muted); line-height: 1.7; max-width: 480px; margin-bottom: 1.5rem; }

  #pr-cta { border-top: var(--hairline); text-align: center; }

  @media (max-width: 900px) {
    .pr-project, .pr-project:nth-child(2n) { grid-template-columns: 1fr; direction: ltr; gap: 1.5rem; }
  }
`;

export default function Projetos() {
  const { lang, t } = useLanguage();
  const navScrolled = useNavScroll();
  useFadeIn();

  const navItems = navRoutes().map((r) => ({ path: pathFor(r.key, lang), label: t(r.labelKey) }));
  const contactoPath = pathFor('contacto', lang);

  const projects = t('projetosPage.projects');

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: sharedCss + css }} />

      <Seo
        title={t('seo.projetos.title')}
        description={t('seo.projetos.description')}
        path={pathFor('projetos', lang)}
        lang={lang}
        alternatePath={otherLangPath('projetos', lang)}
      />
      <StructuredData id="organization" data={organizationJsonLd(lang)} />

      <Header scrolled={navScrolled} navItems={navItems} ctaHref={contactoPath} ctaLabel={t('nav.ctaContacto')} logoHref={pathFor('home', lang)} />

      <section className="pr-hero">
        <div className="pr-hero-inner">
          <p className="pr-hero-eyebrow">{t('projetosPage.eyebrow')}</p>
          <h1>{t('projetosPage.h1')}</h1>
          <p className="pr-hero-sub">{t('projetosPage.sub')}</p>
        </div>
      </section>

      <section id="pr-trabalho">
        <p className="section-label fade-in">{t('projetosPage.workLabel')}</p>
        <h2 className="section-title fade-in">{t('projetosPage.workTitle')}</h2>
        <div className="pr-projects-list">
          {projects.map((p, i) => (
            <div key={i} className="pr-project fade-in">
              <div>
                <span className="pr-project-num">{String(i + 1).padStart(2, '0')}</span>
                <p className="pr-project-category">{p.category}</p>
                <h3 className="pr-project-name">{p.name}</h3>
                <p className="pr-project-desc">{p.desc}</p>
                <a
                  href={pathFor(p.routeKey, lang)}
                  className="btn-ghost"
                  onClick={() => trackEvent('cta_click', { cta: 'ver_projeto', target: p.routeKey, page: 'projetos', page_language: lang })}
                >
                  {p.cta}
                </a>
              </div>
              <a href={pathFor(p.routeKey, lang)} className="pr-project-image">
                <img src={p.image} alt={p.name} loading="lazy" />
              </a>
            </div>
          ))}
        </div>
      </section>

      <CTASection
        id="pr-cta"
        title={t('projetosPage.ctaTitle')}
        sub={t('projetosPage.ctaSub')}
        buttonLabel={t('projetosPage.ctaButton')}
        buttonHref={contactoPath}
        buttonOnClick={() => trackEvent('cta_click', { cta: 'falar_onda', page: 'projetos_final', page_language: lang })}
      />

      <Footer onHome={false} />
    </>
  );
}
