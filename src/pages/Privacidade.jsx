import { useLanguage } from "../i18n/LanguageProvider.jsx";
import Header from "../components/layout/Header.jsx";
import Footer from "../components/layout/Footer.jsx";
import Seo from "../components/seo/Seo.jsx";
import { navRoutes, pathFor, otherLangPath } from "../routes.js";
import { sharedCss } from "../styles/shared.js";
import { useNavScroll } from "../hooks/scrollEffects.js";

// Email de contacto para questões de privacidade (RGPD). Usado no texto
// da política através do marcador {email} nos dicionários de i18n.
const PRIVACY_EMAIL = "geral@onda.work";

const css = `
  .privacidade-page { max-width: 760px; margin: 0 auto; padding: 7rem 2rem 6rem; }
  .privacidade-eyebrow { font-size: 0.85rem; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); }
  .privacidade-h1 { font-family: var(--font-sans); font-size: clamp(2rem, 4.5vw, 3.2rem); margin: 0.75rem 0 0.5rem; }
  .privacidade-updated { color: var(--muted); font-size: 0.9rem; margin-bottom: 2rem; }
  .privacidade-page h2 { font-family: var(--font-sans); font-size: 1.2rem; margin: 2.5rem 0 0.75rem; }
  .privacidade-page p { line-height: 1.7; margin: 0 0 1rem; }
  .privacidade-intro { font-size: 1.05rem; }
  .privacidade-page a { color: inherit; text-decoration: underline; }
`;

// Substitui {email} por um link mailto, mantendo o resto do texto.
function withEmail(text) {
  const parts = text.split("{email}");
  return parts.flatMap((part, i) =>
    i === 0 ? [part] : [<a key={i} href={`mailto:${PRIVACY_EMAIL}`}>{PRIVACY_EMAIL}</a>, part]
  );
}

export default function Privacidade() {
  const { lang, t } = useLanguage();
  const navScrolled = useNavScroll();

  const navItems = navRoutes().map((r) => ({ path: pathFor(r.key, lang), label: t(r.labelKey) }));
  const sections = t("privacidadePage.sections");

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: sharedCss + css }} />

      <Seo
        title={t("seo.privacidade.title")}
        description={t("seo.privacidade.description")}
        path={pathFor("privacidade", lang)}
        lang={lang}
        alternatePath={otherLangPath("privacidade", lang)}
      />

      <Header scrolled={navScrolled} navItems={navItems} ctaHref={pathFor("contacto", lang)} ctaLabel={t("nav.ctaContacto")} logoHref={pathFor("home", lang)} />

      <main className="privacidade-page">
        <p className="privacidade-eyebrow">{t("privacidadePage.eyebrow")}</p>
        <h1 className="privacidade-h1">{t("privacidadePage.h1")}</h1>
        <p className="privacidade-updated">{t("privacidadePage.updated")}</p>
        <p className="privacidade-intro">{t("privacidadePage.intro")}</p>

        {Array.isArray(sections) && sections.map((s) => (
          <div key={s.h} className="privacidade-section">
            <h2>{s.h}</h2>
            {s.p.map((para, i) => <p key={i}>{withEmail(para)}</p>)}
          </div>
        ))}
      </main>

      <Footer onHome={false} />
    </>
  );
}
