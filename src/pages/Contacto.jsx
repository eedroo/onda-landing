import { useEffect, useState } from "react";
import { useLanguage } from "../i18n/LanguageProvider.jsx";
import { getDadosOnda, loadDadosOnda } from "../lib/dadosOnda.js";
import Header from "../components/layout/Header.jsx";
import Footer from "../components/layout/Footer.jsx";
import ContactForm from "../components/ui/ContactForm.jsx";
import Seo from "../components/seo/Seo.jsx";
import StructuredData, { organizationJsonLd } from "../components/seo/StructuredData.jsx";
import { trackEvent } from "../analytics.js";
import { navRoutes, pathFor, otherLangPath } from "../routes.js";
import { sharedCss } from "../styles/shared.js";
import { useFadeIn, useNavScroll } from "../hooks/scrollEffects.js";

const css = `
  .contacto-page { max-width: 1100px; margin: 0 auto; padding: 7rem 2rem 6rem; }
  .contacto-eyebrow { font-size: 0.85rem; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); }
  .contacto-h1 { font-family: var(--font-sans); font-size: clamp(2rem, 4.5vw, 3.2rem); margin: 0.75rem 0 1rem; }
  .contacto-sub { max-width: 640px; color: var(--muted); font-size: 1.05rem; line-height: 1.6; margin-bottom: 3rem; }
  .contacto-steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; margin-bottom: 4rem; }
  .contacto-step { background: var(--card); border: var(--hairline); border-radius: var(--radius-md); padding: 1.5rem; }
  .contacto-step-num { font-family: var(--font-sans); font-size: 1.5rem; color: var(--accent-text, inherit); opacity: 0.6; }
  .contacto-step h3 { margin: 0.5rem 0 0.4rem; font-size: 1rem; }
  .contacto-step p { margin: 0; color: var(--muted); font-size: 0.9rem; line-height: 1.5; }
  @media (max-width: 720px) {
    .contacto-steps { grid-template-columns: 1fr; }
  }
  .contacto-direct { margin: 0 0 3rem; padding: 1.5rem; background: var(--card); border: var(--hairline); border-radius: var(--radius-md); }
  .contacto-direct h3 { margin: 0 0 0.75rem; font-size: 0.95rem; }
  .contacto-direct-list { display: flex; flex-wrap: wrap; gap: 0.5rem 2rem; list-style: none; margin: 0; padding: 0; }
  .contacto-direct-list a { color: var(--muted); font-size: 0.92rem; text-decoration: none; }
  .contacto-direct-list a:hover { color: var(--offwhite); }
`;

export default function Contacto() {
  const { lang, t } = useLanguage();
  const navScrolled = useNavScroll();
  useFadeIn();
  const [dados, setDados] = useState(getDadosOnda());

  useEffect(() => {
    let active = true;
    loadDadosOnda().then((d) => { if (active) setDados(d); });
    return () => { active = false; };
  }, []);

  const contactosDiretos = [
    dados.email && { href: `mailto:${dados.email}`, label: dados.email },
    dados.telefone && { href: `tel:${dados.telefone.replace(/\s+/g, '')}`, label: dados.telefone },
    dados.whatsapp && { href: `https://wa.me/${dados.whatsapp.replace(/\D/g, '')}`, label: `${t('contactoPage.whatsappLabel')}: ${dados.whatsapp}` },
  ].filter(Boolean);

  const navItems = navRoutes().map((r) => ({ path: pathFor(r.key, lang), label: t(r.labelKey) }));

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: sharedCss + css }} />

      <Seo
        title={t('seo.contacto.title')}
        description={t('seo.contacto.description')}
        path={pathFor('contacto', lang)}
        lang={lang}
        alternatePath={otherLangPath('contacto', lang)}
      />
      <StructuredData id="organization" data={organizationJsonLd(lang)} />

      <Header scrolled={navScrolled} navItems={navItems} ctaHref="#form" ctaLabel={t('nav.ctaContacto')} logoHref={pathFor('home', lang)} />

      <main className="contacto-page">
        <p className="contacto-eyebrow">{t('contactoPage.eyebrow')}</p>
        <h1 className="contacto-h1">{t('contactoPage.h1')}</h1>
        <p className="contacto-sub">{t('contactoPage.sub')}</p>

        <div className="contacto-steps">
          <div className="contacto-step">
            <div className="contacto-step-num">01</div>
            <h3>{t('contactoPage.step1')}</h3>
            <p>{t('contactoPage.step1Desc')}</p>
          </div>
          <div className="contacto-step">
            <div className="contacto-step-num">02</div>
            <h3>{t('contactoPage.step2')}</h3>
            <p>{t('contactoPage.step2Desc')}</p>
          </div>
          <div className="contacto-step">
            <div className="contacto-step-num">03</div>
            <h3>{t('contactoPage.step3')}</h3>
            <p>{t('contactoPage.step3Desc')}</p>
          </div>
        </div>

        {contactosDiretos.length > 0 && (
          <div className="contacto-direct">
            <h3>{t('contactoPage.directTitle')}</h3>
            <ul className="contacto-direct-list">
              {contactosDiretos.map((c) => (
                <li key={c.href}><a href={c.href}>{c.label}</a></li>
              ))}
            </ul>
          </div>
        )}

        <section id="form">
          <ContactForm onSubmitted={() => trackEvent('form_submit', { form: 'contacto_page', page_language: lang })} />
        </section>
      </main>

      <Footer onHome={false} />
    </>
  );
}
