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
import { useFadeIn, useNavScroll, useStepsReveal } from "../hooks/scrollEffects.js";

const css = `
  .so-hero { padding-top: 8rem; }
  .so-hero-inner { max-width: 820px; }
  .so-hero-eyebrow {
    display: flex; align-items: center; gap: var(--space-sm);
    font-size: 0.78rem; font-weight: 500; letter-spacing: 0.12em;
    text-transform: uppercase; color: var(--accent-text); margin-bottom: var(--space-lg);
  }
  .so-hero-eyebrow::before { content: ''; display: inline-block; width: 24px; height: 1px; background: var(--accent); }
  .so-hero h1 { font-family: var(--font-sans); font-size: clamp(2.4rem, 5vw, 4rem); margin: 0.75rem 0 1.25rem; }
  .so-hero-sub { font-size: 1.1rem; color: var(--muted); max-width: 640px; line-height: 1.7; margin-bottom: 2rem; }

  /* A nossa abordagem — 3 princípios editoriais, sem caixas. */
  #so-abordagem { border-top: var(--hairline); }
  .so-approach-list { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.5rem; margin-top: 3rem; }
  .so-approach { padding-left: 1.5rem; border-left: var(--hairline); }
  .so-approach-list .so-approach:first-child { padding-left: 0; border-left: none; }
  .so-approach-num { font-family: var(--font-sans); font-size: 0.78rem; font-weight: 700; color: var(--accent-text); margin-bottom: 0.75rem; display: block; }
  .so-approach-title { font-family: var(--font-sans); font-size: 1.1rem; font-weight: 600; color: var(--offwhite); margin-bottom: 0.5rem; }
  .so-approach-desc { font-size: 0.9rem; color: var(--muted); line-height: 1.6; }

  /* As três soluções — o centro da página: lista editorial grande, cada
     bloco com índice, headline próprio, descrição, tags de projetos
     possíveis e CTA direto para a página comercial. Mesma estrutura nas
     três (coerência), sem se tornarem cartões idênticos (sem caixa, sem
     fundo, divididas apenas por uma linha fina). */
  #so-solucoes { border-top: var(--hairline); }
  .so-solutions-list { margin-top: 3rem; }
  .so-solution {
    display: grid; grid-template-columns: 4.5rem 1fr; gap: 2rem;
    padding: 3rem 0; border-bottom: var(--hairline);
  }
  .so-solutions-list .so-solution:first-child { border-top: var(--hairline); }
  .so-solution-num { font-family: var(--font-sans); font-size: 2.5rem; font-weight: 700; color: var(--border); line-height: 1; }
  .so-solution-name { font-size: 0.78rem; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: var(--accent-text); margin-bottom: 0.75rem; }
  .so-solution-headline { font-family: var(--font-sans); font-size: 1.6rem; font-weight: 700; color: var(--offwhite); margin-bottom: 0.75rem; max-width: 620px; }
  .so-solution-desc { font-size: 0.95rem; color: var(--muted); line-height: 1.7; max-width: 620px; margin-bottom: 1.25rem; }
  .so-solution-items { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1.5rem; }

  /* Por onde começar — 3 situações em lista contínua pergunta+resposta. */
  #so-escolha { border-top: var(--hairline); }
  .so-choose-list { margin-top: 3rem; max-width: 820px; }
  .so-choose-row { padding: 1.5rem 0; border-bottom: var(--hairline); }
  .so-choose-list .so-choose-row:first-child { border-top: var(--hairline); }
  .so-choose-q { font-family: var(--font-sans); font-size: 1.05rem; font-weight: 600; color: var(--offwhite); margin-bottom: 0.4rem; }
  .so-choose-a { font-size: 0.9rem; color: var(--muted); line-height: 1.6; }
  .so-choose-note { margin-top: 2rem; font-size: 0.82rem; color: var(--muted); max-width: 640px; line-height: 1.6; }
  .so-choose-cta { margin-top: 2rem; }

  #so-processo { border-top: var(--hairline); }
  .so-process-list { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; margin-top: 3rem; }
  .so-process-step { padding: 0 1.5rem 0 0; }
  .so-process-num {
    width: 2.75rem; height: 2.75rem; border-radius: 50%;
    background: var(--card); border: var(--hairline);
    display: flex; align-items: center; justify-content: center;
    font-family: var(--font-sans); font-size: 0.8rem; font-weight: 700;
    color: var(--accent-text); margin-bottom: 1.25rem;
  }
  .so-process-title { font-family: var(--font-sans); font-size: 0.95rem; font-weight: 600; color: var(--offwhite); margin-bottom: 0.4rem; }
  .so-process-desc { font-size: 0.85rem; color: var(--muted); line-height: 1.6; }

  #so-cta { border-top: var(--hairline); text-align: center; }

  @media (max-width: 900px) {
    .so-approach-list { grid-template-columns: 1fr; gap: 1.75rem; }
    .so-approach, .so-approach-list .so-approach:first-child { padding-left: 1.5rem; border-left: var(--hairline); }
    .so-process-list { grid-template-columns: 1fr; }
    .so-solution { grid-template-columns: 1fr; gap: 1rem; }
    .so-solution-num { font-size: 1.75rem; }
  }
`;

const SO_SCENE_ZONES = [
  { id: 'so-zone-1', from: 'bottom-left', to: 'top-right', geo: 'sphere', color: 0xadd4ff },
];

export default function Solucoes() {
  const { lang, t } = useLanguage();
  const navScrolled = useNavScroll();
  useFadeIn();
  useStepsReveal();

  const navItems = navRoutes().map((r) => ({ path: pathFor(r.key, lang), label: t(r.labelKey) }));
  const contactoPath = pathFor('contacto', lang);

  const approach = t('solucoesPage.approach');
  const solutions = t('solucoesPage.solutions');
  const choose = t('solucoesPage.choose');
  const process = t('solucoesPage.process');

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: sharedCss + css }} />

      <Seo
        title={t('seo.solutions.title')}
        description={t('seo.solutions.description')}
        path={pathFor('solutions', lang)}
        lang={lang}
        alternatePath={otherLangPath('solutions', lang)}
      />
      <StructuredData id="organization" data={organizationJsonLd(lang)} />

      <SceneTransitions page="solucoes" zones={SO_SCENE_ZONES} />

      <Header scrolled={navScrolled} navItems={navItems} ctaHref={contactoPath} ctaLabel={t('nav.ctaContacto')} logoHref={pathFor('home', lang)} />

      <section className="so-hero">
        <div className="so-hero-inner">
          <p className="so-hero-eyebrow">{t('solucoesPage.eyebrow')}</p>
          <h1>{t('solucoesPage.h1')}</h1>
          <p className="so-hero-sub">{t('solucoesPage.sub')}</p>
          <Button
            variant="primary"
            href={contactoPath}
            onClick={() => trackEvent('cta_click', { cta: 'falar_onda', page: 'solucoes_hero', page_language: lang })}
          >
            {t('solucoesPage.ctaPrimary')}
          </Button>
        </div>
      </section>

      <section id="so-abordagem">
        <SectionHeading label={t('solucoesPage.approachLabel')} title={t('solucoesPage.approachTitle')} sub={t('solucoesPage.approachSub')} />
        <div className="so-approach-list fade-in">
          {approach.map((a, i) => (
            <div key={i} className="so-approach">
              <span className="so-approach-num">{String(i + 1).padStart(2, '0')}</span>
              <div className="so-approach-title">{a.title}</div>
              <p className="so-approach-desc">{a.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="so-solucoes">
        <SectionHeading label={t('solucoesPage.solutionsLabel')} title={t('solucoesPage.solutionsTitle')} />
        <div className="so-solutions-list fade-in">
          {solutions.map((s, i) => (
            <div key={i} className="so-solution">
              <div className="so-solution-num">{String(i + 1).padStart(2, '0')}</div>
              <div>
                <div className="so-solution-name">{s.name}</div>
                <h3 className="so-solution-headline">{s.headline}</h3>
                <p className="so-solution-desc">{s.desc}</p>
                <div className="so-solution-items">
                  {s.items.map((item, ii) => <span key={ii} className="tag">{item}</span>)}
                </div>
                <Button
                  variant="ghost"
                  href={pathFor(s.routeKey, lang)}
                  onClick={() => trackEvent('cta_click', { cta: 'explorar_solucao', target: s.routeKey, page: 'solucoes', page_language: lang })}
                >
                  {s.cta}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="scene-zone" id="so-zone-1" aria-hidden="true" />

      <section id="so-escolha">
        <SectionHeading label={t('solucoesPage.chooseLabel')} title={t('solucoesPage.chooseTitle')} />
        <div className="so-choose-list fade-in">
          {choose.map((c, i) => (
            <div key={i} className="so-choose-row">
              <div className="so-choose-q">{c.q}</div>
              <p className="so-choose-a">{c.a}</p>
            </div>
          ))}
        </div>
        <p className="so-choose-note">{t('solucoesPage.chooseNote')}</p>
        <div className="so-choose-cta">
          <Button
            variant="primary"
            href={contactoPath}
            onClick={() => trackEvent('cta_click', { cta: 'falar_onda', page: 'solucoes_escolha', page_language: lang })}
          >
            {t('solucoesPage.chooseCta')}
          </Button>
        </div>
      </section>

      <section id="so-processo">
        <SectionHeading label={t('solucoesPage.processLabel')} title={t('solucoesPage.processTitle')} />
        <ProcessSteps
          items={process}
          reveal
          listClassName="so-process-list"
          stepClassName="so-process-step"
          numClassName="so-process-num"
          titleClassName="so-process-title"
          descClassName="so-process-desc"
        />
      </section>

      <CTASection
        id="so-cta"
        luz
        title={t('solucoesPage.ctaTitle')}
        sub={t('solucoesPage.ctaSub')}
        buttonLabel={t('solucoesPage.ctaButton')}
        buttonHref={contactoPath}
        buttonOnClick={() => trackEvent('cta_click', { cta: 'falar_onda', page: 'solucoes_final', page_language: lang })}
      />

      <Footer onHome={false} />
    </>
  );
}
