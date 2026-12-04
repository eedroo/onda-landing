import { useLanguage } from "../i18n/LanguageProvider.jsx";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";
import FaqAccordion from "../components/FaqAccordion.jsx";
import Seo from "../components/Seo.jsx";
import StructuredData, { organizationJsonLd } from "../components/StructuredData.jsx";
import { trackEvent } from "../analytics.js";
import { NAV_ANCHOR_ITEMS, anchorPath, pathFor, otherLangPath } from "../routes.js";
import { sharedCss } from "../styles/shared.js";
import { useFadeIn, useNavScroll } from "../hooks/scrollEffects.js";

const css = `
  .sw-hero { padding-top: 8rem; }
  .sw-hero-inner { max-width: 820px; }
  .sw-hero h1 { font-family: 'Space Grotesk', sans-serif; font-size: clamp(2.4rem, 5vw, 4rem); margin: 0.75rem 0 1.25rem; }
  .sw-hero-sub { font-size: 1.1rem; color: var(--muted); max-width: 640px; line-height: 1.7; margin-bottom: 2rem; }

  #sw-problemas { border-top: 0.5px solid var(--border); }
  .sw-problem-list { display: flex; flex-direction: column; gap: 0; margin-top: 3rem; max-width: 780px; }
  .sw-problem-item {
    display: flex; gap: 1rem; align-items: flex-start; padding: 1.1rem 0;
    border-bottom: 0.5px solid var(--border); font-size: 1.05rem; color: var(--offwhite);
  }
  .sw-problem-item:first-child { border-top: 0.5px solid var(--border); }
  .sw-problem-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--accent); margin-top: 0.6rem; flex-shrink: 0; }

  #sw-sistemas { border-top: 0.5px solid var(--border); }
  .sw-systems-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.25rem; margin-top: 3rem; }
  .sw-system-card { background: var(--card); border: 0.5px solid var(--border); border-radius: 16px; padding: 1.75rem; }
  .sw-system-name { font-family: 'Space Grotesk', sans-serif; font-weight: 600; color: var(--offwhite); margin-bottom: 0.5rem; }
  .sw-system-desc { font-size: 0.9rem; color: var(--muted); line-height: 1.6; }
  .sw-finance-note { margin-top: 2rem; font-size: 0.85rem; color: var(--muted); max-width: 640px; line-height: 1.6; }

  #sw-modulos { border-top: 0.5px solid var(--border); }
  .sw-modules-list { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem 2rem; margin-top: 3rem; max-width: 780px; }
  .sw-module-item { display: flex; gap: 0.75rem; align-items: baseline; font-size: 0.95rem; color: var(--offwhite); }
  .sw-module-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--border); flex-shrink: 0; }
  .sw-modules-framing { margin-top: 2rem; font-size: 0.95rem; color: var(--offwhite); max-width: 640px; line-height: 1.6; }
  .sw-modules-caveat { margin-top: 0.75rem; font-size: 0.82rem; color: var(--muted); max-width: 640px; line-height: 1.6; }

  #sw-processo { border-top: 0.5px solid var(--border); }
  .sw-process-list { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; margin-top: 3rem; }
  .sw-process-step { padding: 0 1.5rem 0 0; }
  .sw-process-num {
    width: 2.75rem; height: 2.75rem; border-radius: 50%;
    background: var(--card); border: 0.5px solid var(--border);
    display: flex; align-items: center; justify-content: center;
    font-family: 'Space Grotesk', sans-serif; font-size: 0.8rem; font-weight: 700;
    color: var(--accent); margin-bottom: 1.25rem;
  }
  .sw-process-title { font-family: 'Space Grotesk', sans-serif; font-size: 0.95rem; font-weight: 600; color: var(--offwhite); margin-bottom: 0.4rem; }
  .sw-process-desc { font-size: 0.85rem; color: var(--muted); line-height: 1.6; }

  #sw-comparacao { border-top: 0.5px solid var(--border); }
  .sw-comparison-note { margin-top: 2rem; font-size: 0.9rem; color: var(--muted); max-width: 680px; line-height: 1.7; }

  #sw-faq { border-top: 0.5px solid var(--border); }

  #sw-cta { border-top: 0.5px solid var(--border); text-align: center; }
  .sw-cta-inner { max-width: 680px; margin: 0 auto; }
  .sw-cta-note { margin-top: 1.25rem; font-size: 0.82rem; color: var(--muted); }

  @media (max-width: 900px) {
    .sw-systems-grid, .sw-process-list { grid-template-columns: 1fr; }
    .sw-modules-list { grid-template-columns: 1fr; }
  }
`;

export default function Software() {
  const { lang, t } = useLanguage();
  const navScrolled = useNavScroll();
  useFadeIn();

  const navItems = NAV_ANCHOR_ITEMS.map((item) => ({ path: anchorPath(item.anchor, false, lang), label: t(item.labelKey) }));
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

      <Header scrolled={navScrolled} navItems={navItems} ctaHref={contactoPath} ctaLabel={t('nav.ctaContacto')} logoHref={pathFor('home', lang)} />

      <section className="sw-hero">
        <div className="sw-hero-inner">
          <p className="section-label">{t('softwarePage.eyebrow')}</p>
          <h1>{t('softwarePage.h1')}</h1>
          <p className="sw-hero-sub">{t('softwarePage.sub')}</p>
          <a href={contactoPath} className="btn-primary">{t('softwarePage.ctaPrimary')}</a>
        </div>
      </section>

      <section id="sw-problemas">
        <p className="section-label">{t('softwarePage.problemsLabel')}</p>
        <h2 className="section-title">{t('softwarePage.problemsTitle')}</h2>
        <div className="sw-problem-list fade-in">
          {t('softwarePage.problems').map((p, i) => (
            <div key={i} className="sw-problem-item"><div className="sw-problem-dot" />{p}</div>
          ))}
        </div>
      </section>

      <section id="sw-sistemas">
        <p className="section-label">{t('softwarePage.systemsLabel')}</p>
        <h2 className="section-title">{t('softwarePage.systemsTitle')}</h2>
        <div className="sw-systems-grid fade-in">
          {systems.map((s, i) => (
            <div key={i} className="sw-system-card">
              <div className="sw-system-name">{s.name}</div>
              <div className="sw-system-desc">{s.desc}</div>
            </div>
          ))}
        </div>
        <p className="sw-finance-note">{t('softwarePage.systemsFinanceNote')}</p>
      </section>

      <section id="sw-modulos">
        <p className="section-label">{t('softwarePage.modulesLabel')}</p>
        <h2 className="section-title">{t('softwarePage.modulesTitle')}</h2>
        <div className="sw-modules-list fade-in">
          {modules.map((m, i) => (
            <div key={i} className="sw-module-item"><div className="sw-module-dot" />{m}</div>
          ))}
        </div>
        <p className="sw-modules-framing">{t('softwarePage.modulesFraming')}</p>
        <p className="sw-modules-caveat">{t('softwarePage.modulesCaveat')}</p>
      </section>

      <section id="sw-processo">
        <p className="section-label">{t('softwarePage.processLabel')}</p>
        <h2 className="section-title">{t('softwarePage.processTitle')}</h2>
        <div className="sw-process-list fade-in">
          {process.map((step, i) => (
            <div key={i} className="sw-process-step">
              <div className="sw-process-num">{String(i + 1).padStart(2, '0')}</div>
              <div className="sw-process-title">{step.title}</div>
              <div className="sw-process-desc">{step.desc}</div>
            </div>
          ))}
        </div>
      </section>

      <section id="sw-comparacao">
        <p className="section-label">{t('softwarePage.comparisonLabel')}</p>
        <h2 className="section-title">{t('softwarePage.comparisonTitle')}</h2>
        <div className="dif-grid fade-in">
          <div className="dif-card">
            <div className="dif-card-title">{t('softwarePage.comparisonGenericTitle')}</div>
            <div className="dif-items">
              {genericItems.map((item, i) => (
                <div key={i} className="dif-item strike"><div className="dif-dot gray" />{item}</div>
              ))}
            </div>
          </div>
          <div className="dif-card" style={{ borderColor: 'rgba(61,142,255,0.2)' }}>
            <div className="dif-card-title" style={{ color: 'var(--accent)' }}>{t('softwarePage.comparisonCustomTitle')}</div>
            <div className="dif-items">
              {customItems.map((item, i) => (
                <div key={i} className="dif-item highlight"><div className="dif-dot blue" />{item}</div>
              ))}
            </div>
          </div>
        </div>
        <p className="sw-comparison-note">{t('softwarePage.comparisonNote')}</p>
      </section>

      <section id="sw-faq">
        <p className="section-label">{t('softwarePage.faqLabel')}</p>
        <h2 className="section-title">{t('softwarePage.faqTitle')}</h2>
        <FaqAccordion items={faq} />
      </section>

      <section id="sw-cta">
        <div className="sw-cta-inner fade-in">
          <h2 className="section-title">{t('softwarePage.ctaTitle')}</h2>
          <p className="section-sub" style={{ margin: '0 auto 2rem' }}>{t('softwarePage.ctaSub')}</p>
          <a
            href={contactoPath}
            className="btn-primary"
            onClick={() => trackEvent('cta_click', { cta: 'diagnostico_gratuito', page: 'software', page_language: lang })}
          >
            {t('softwarePage.ctaButton')}
          </a>
          <p className="sw-cta-note">{t('softwarePage.ctaNote')}</p>
        </div>
      </section>

      <Footer onHome={false} />
    </>
  );
}
