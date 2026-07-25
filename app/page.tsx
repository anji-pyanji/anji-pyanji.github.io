import { LazyArtifactScene } from "./components/LazyArtifactScene";
import { WorkGrid } from "./components/WorkGrid";

export const dynamic = "force-static";

export default function Home() {
  return (
    <main className="portfolio-shell" id="top">
      <div className="optical-atmosphere" aria-hidden="true">
        <i className="light-leak light-leak--amber" />
        <i className="light-leak light-leak--rose" />
        <i className="lens-dust" />
      </div>

      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="Angelina Pyankova, home">
          <span className="wordmark-mark">AP</span><span>Angelina Pyankova</span>
        </a>
        <nav aria-label="Primary navigation">
          <a href="#work">Work</a><a href="#about">About</a><a href="#contact">Contact</a>
        </nav>
        <a className="availability" href="#contact"><span aria-hidden="true" /> Open for freelance work</a>
      </header>

      <section className="hero section-shell" aria-labelledby="hero-title">
        <i className="light-leak light-leak--aqua" aria-hidden="true" />
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-scene">
          <LazyArtifactScene />
          <div className="scene-note scene-note--bottom"><span className="orbit-dot" aria-hidden="true" />Drag the chair · Pull up to look above</div>
        </div>

        <div className="hero-copy">
          <p className="eyebrow">Angelina Pyankova · 3D artist</p>
          <h1 id="hero-title">I turn ideas <span>into 3D.</span></h1>
          <div className="hero-intro">
            <p>I make practical 3D models, renders, product visuals, and real-time scenes using Fusion 360, Cinema 4D, and Blender.</p>
            <div className="hero-actions">
              <a className="button button--light" href="#work">See my work <span aria-hidden="true">↓</span></a>
              <a className="text-link" href="#about">About me <span aria-hidden="true">→</span></a>
            </div>
          </div>
        </div>

        <a className="scroll-cue" href="#work" aria-label="Scroll to my work"><span /></a>
      </section>

      <section className="practice section-shell" id="work" aria-labelledby="work-title">
        <div className="section-heading">
          <p className="eyebrow eyebrow--dark">My work</p>
          <h2 id="work-title">What I make.</h2>
          <p>Archviz, product modelling, rendering, and real-time 3D. Open a card to see what I can help with.</p>
        </div>
        <WorkGrid />
      </section>

      <section className="about" id="about" aria-labelledby="about-title">
        <div className="about-visual" aria-hidden="true"><div className="about-name">Angelina</div><div className="about-sphere" /></div>
        <div className="about-copy">
          <p className="eyebrow">About me</p><h2 id="about-title">Hi, I’m Angelina.</h2>
          <p className="about-lede">I’m a 3D artist with professional experience in Fusion 360, Cinema 4D, and Blender.</p>
          <p>I enjoy turning ideas into practical 3D models, whether it’s product design, modelling, rendering, or something more experimental.</p>
          <p>I’m currently open to freelance projects and happy to work from a clear brief, a rough sketch, or simply an idea that needs shaping.</p>
        </div>
      </section>

      <section className="tools" aria-labelledby="tools-title">
        <div className="tools-heading section-shell">
          <p className="eyebrow">My toolkit</p><h2 id="tools-title">The right tool for the shape.</h2>
          <p>Fusion for precision. Cinema 4D and Blender for modelling, materials, lighting, and final images.</p>
        </div>
        <div className="tool-list section-shell" aria-label="Software experience">
          <span>Fusion 360</span><span>Cinema 4D</span><span>Blender</span><span>RT3D</span>
        </div>
      </section>

      <footer className="contact" id="contact" aria-labelledby="contact-title">
        <div className="contact-top section-shell"><p className="eyebrow">Contact</p><span className="contact-status"><i /> Open for freelance work</span></div>
        <div className="contact-main section-shell">
          <h2 id="contact-title">Have something in mind?</h2>
          <div><p>Send me a brief, a rough sketch, or just the idea. I’d be happy to hear about it.</p><a className="button button--light button--large" href="mailto:?subject=3D%20project%20inquiry%20for%20Angelina%20Pyankova">Email me <span aria-hidden="true">→</span></a></div>
        </div>
        <div className="footer-name" aria-hidden="true">Angelina</div>
        <div className="footer-base section-shell"><span>3D work by Angelina Pyankova</span><a href="#top">Back to top ↑</a><span>© 2026 Angelina Pyankova</span></div>
      </footer>
    </main>
  );
}
