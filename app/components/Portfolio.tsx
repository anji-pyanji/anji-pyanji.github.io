"use client";

import { languages } from "../content";
import { LanguageProvider, useLanguage } from "./LanguageProvider";
import { LazyArtifactScene } from "./LazyArtifactScene";
import { WorkGrid } from "./WorkGrid";

function LanguagePicker() {
  const { language, copy, setLanguage } = useLanguage();

  return (
    <div className="language-picker" role="group" aria-label={copy.language.label}>
      {languages.map((option) => (
        <button
          type="button"
          key={option}
          lang={option}
          aria-label={copy.language.options[option].label}
          aria-pressed={language === option}
          onClick={() => setLanguage(option)}
        >
          {copy.language.options[option].short}
        </button>
      ))}
    </div>
  );
}

function PortfolioContent() {
  const { language, copy } = useLanguage();
  const emailHref = `mailto:?subject=${encodeURIComponent(copy.contact.emailSubject)}`;

  return (
    <main className="portfolio-shell" id="top" data-language={language}>
      <div className="optical-atmosphere" aria-hidden="true">
        <i className="light-leak light-leak--amber" />
        <i className="light-leak light-leak--rose" />
        <i className="lens-dust" />
      </div>

      <header className="site-header">
        <a className="wordmark" href="#top" aria-label={copy.brand.homeLabel}>
          <span className="wordmark-mark">{copy.brand.mark}</span><span>{copy.brand.name}</span>
        </a>
        <nav aria-label={copy.nav.label}>
          <a href="#work">{copy.nav.work}</a><a href="#about">{copy.nav.about}</a><a href="#contact">{copy.nav.contact}</a>
        </nav>
        <div className="header-actions">
          <LanguagePicker />
          <a className="availability" href="#contact">
            <span className="availability-dot" aria-hidden="true" />
            <span className="availability-label">{copy.availability}</span>
            <span className="availability-short">{copy.availabilityShort}</span>
          </a>
        </div>
      </header>

      <section className="hero section-shell" aria-labelledby="hero-title">
        <i className="light-leak light-leak--aqua" aria-hidden="true" />
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-scene">
          <LazyArtifactScene />
          <div className="scene-note scene-note--bottom"><span className="orbit-dot" aria-hidden="true" />{copy.hero.sceneNote}</div>
        </div>

        <div className="hero-copy">
          <p className="eyebrow">{copy.hero.eyebrow}</p>
          <h1 id="hero-title">{copy.hero.titleLead} <span>{copy.hero.titleAccent}</span></h1>
          <div className="hero-intro">
            <p>{copy.hero.intro}</p>
            <div className="hero-actions">
              <a className="button button--light" href="#work">{copy.hero.workCta} <span aria-hidden="true">↓</span></a>
              <a className="text-link" href="#about">{copy.hero.aboutCta} <span aria-hidden="true">→</span></a>
            </div>
          </div>
        </div>

        <a className="scroll-cue" href="#work" aria-label={copy.hero.scrollLabel}><span /></a>
      </section>

      <section className="practice section-shell" id="work" aria-labelledby="work-title">
        <div className="section-heading">
          <p className="eyebrow eyebrow--dark">{copy.work.eyebrow}</p>
          <h2 id="work-title">{copy.work.title}</h2>
          <p>{copy.work.intro}</p>
        </div>
        <WorkGrid />
      </section>

      <section className="about" id="about" aria-labelledby="about-title">
        <div className="about-visual" aria-hidden="true"><div className="about-name">{copy.brand.decorativeName}</div><div className="about-sphere" /></div>
        <div className="about-copy">
          <p className="eyebrow">{copy.about.eyebrow}</p><h2 id="about-title">{copy.about.title}</h2>
          <p className="about-lede">{copy.about.lede}</p>
          {copy.about.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </section>

      <section className="tools" aria-labelledby="tools-title">
        <div className="tools-heading section-shell">
          <p className="eyebrow">{copy.tools.eyebrow}</p><h2 id="tools-title">{copy.tools.title}</h2>
          <p>{copy.tools.intro}</p>
        </div>
        <div className="tool-list section-shell" aria-label={copy.tools.experienceLabel}>
          {copy.tools.items.map((tool) => <span key={tool}>{tool}</span>)}
        </div>
      </section>

      <footer className="contact" id="contact" aria-labelledby="contact-title">
        <div className="contact-top section-shell"><p className="eyebrow">{copy.contact.eyebrow}</p><span className="contact-status"><i /> {copy.availability}</span></div>
        <div className="contact-main section-shell">
          <h2 id="contact-title">{copy.contact.title}</h2>
          <div><p>{copy.contact.intro}</p><a className="button button--light button--large" href={emailHref}>{copy.contact.emailCta} <span aria-hidden="true">→</span></a></div>
        </div>
        <div className="footer-name" aria-hidden="true">{copy.brand.decorativeName}</div>
        <div className="footer-base section-shell"><span>{copy.contact.credit}</span><a href="#top">{copy.contact.backToTop}</a><span>{copy.contact.copyright}</span></div>
      </footer>
    </main>
  );
}

export function Portfolio() {
  return <LanguageProvider><PortfolioContent /></LanguageProvider>;
}
