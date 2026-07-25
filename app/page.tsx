import { LazyArtifactScene } from "./components/LazyArtifactScene";

const practices = [
  { index: "01", title: "Archviz", copy: "Spaces shaped through light, material, and scale.", meta: "Space / Light / Atmosphere", className: "practice-card practice-card--architecture" },
  { index: "02", title: "Product design", copy: "Practical forms developed from first thought to resolved 3D model.", meta: "Form / Function / Detail", className: "practice-card practice-card--product" },
  { index: "03", title: "Model + render", copy: "Clean geometry and considered imagery for products and concepts.", meta: "Geometry / Material / Image", className: "practice-card practice-card--render" },
  { index: "04", title: "Real-time 3D", copy: "Interactive scenes and visual studies made for real-time environments.", meta: "Scene / Motion / Interaction", className: "practice-card practice-card--realtime" },
];

const process = [
  ["01", "Brief", "A clear brief, rough sketch, or simply the beginning of an idea."],
  ["02", "Shape", "Form and function developed in the most suitable 3D workflow."],
  ["03", "Refine", "Geometry, materials, light, and detail brought into focus."],
  ["04", "Deliver", "A considered model, render, or real-time result."],
];

export default function Home() {
  return (
    <main id="top">
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="Angelina Pyankova, home">
          <span className="wordmark-mark">AP</span><span>Angelina Pyankova</span>
        </a>
        <nav aria-label="Primary navigation">
          <a href="#practice">Work</a><a href="#process">Process</a><a href="#about">About</a>
        </nav>
        <a className="availability" href="#contact"><span aria-hidden="true" /> Available for freelance</a>
      </header>

      <section className="hero section-shell" aria-labelledby="hero-title">
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-scene">
          <LazyArtifactScene />
          <div className="scene-note scene-note--top"><span>Object study 001</span><span>Interactive / WebGL</span></div>
          <div className="scene-note scene-note--bottom"><span className="orbit-dot" aria-hidden="true" />360° orbit / upward view · Scroll transforms</div>
        </div>

        <div className="hero-copy">
          <p className="eyebrow">3D artist · Archviz · Product · RT3D</p>
          <h1 id="hero-title">Ideas, shaped<span>in three dimensions.</span></h1>
          <div className="hero-intro">
            <p>I create practical 3D models, polished renders, and visual experiments across Fusion 360, Cinema 4D, and Blender.</p>
            <div className="hero-actions">
              <a className="button button--light" href="#practice">Explore the work <span aria-hidden="true">↘</span></a>
              <a className="text-link" href="#contact">Start a project <span aria-hidden="true">→</span></a>
            </div>
          </div>
        </div>

        <div className="hero-index" aria-hidden="true"><span>01</span><span>05</span></div>
        <a className="scroll-cue" href="#practice" aria-label="Scroll to selected practice"><span /></a>
      </section>

      <section className="practice section-shell" id="practice" aria-labelledby="practice-title">
        <div className="section-heading">
          <p className="eyebrow eyebrow--dark">01 · Selected practice</p>
          <h2 id="practice-title">A practice built around form.</h2>
          <p>From spatial visualization to product form, every project begins with an idea worth resolving.</p>
        </div>
        <div className="practice-grid">
          {practices.map((item) => (
            <article className={item.className} key={item.title} tabIndex={0}>
              <div className="study-art" aria-hidden="true">
                <div className="study-grid" /><div className="study-orbit" />
                <div className="study-object"><span /><i /></div><p>{item.meta}</p>
              </div>
              <div className="practice-content">
                <span>{item.index}</span><div><h3>{item.title}</h3><p>{item.copy}</p></div><span className="card-arrow" aria-hidden="true">↗</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="tools" aria-labelledby="tools-title">
        <div className="tools-heading section-shell">
          <p className="eyebrow">02 · Tools + expertise</p><h2 id="tools-title">Built with the right tool for the form.</h2>
          <p>Precision modeling, visual development, rendering, and real-time exploration.</p>
        </div>
        <div className="tool-rail" aria-label="Software expertise">
          <div>
            <span>Fusion 360</span><i>✦</i><span>Cinema 4D</span><i>✦</i><span>Blender</span><i>✦</i><span>RT3D</span><i>✦</i>
            <span aria-hidden="true">Fusion 360</span><i aria-hidden="true">✦</i><span aria-hidden="true">Cinema 4D</span><i aria-hidden="true">✦</i><span aria-hidden="true">Blender</span><i aria-hidden="true">✦</i><span aria-hidden="true">RT3D</span><i aria-hidden="true">✦</i>
          </div>
        </div>
        <div className="tool-specs section-shell" aria-label="Core disciplines">
          <div><span>01</span><p>Hard-surface + precision modeling</p></div><div><span>02</span><p>Materials, lighting + rendering</p></div><div><span>03</span><p>Spatial + product visualization</p></div><div><span>04</span><p>Real-time scenes + experiments</p></div>
        </div>
      </section>

      <section className="process section-shell" id="process" aria-labelledby="process-title">
        <div className="process-intro">
          <p className="eyebrow eyebrow--dark">03 · Process</p><h2 id="process-title">From first line to final frame.</h2>
          <p>Clear thinking, an adaptable toolset, and just enough experimentation to find the strongest answer.</p>
        </div>
        <ol className="process-list">
          {process.map(([index, title, copy]) => <li key={title}><span>{index}</span><h3>{title}</h3><p>{copy}</p><i aria-hidden="true" /></li>)}
        </ol>
      </section>

      <section className="about" id="about" aria-labelledby="about-title">
        <div className="about-visual" aria-hidden="true"><div className="about-sphere" /><span className="axis axis--x">X</span><span className="axis axis--y">Y</span><span className="axis axis--z">Z</span><p>Form study / Material 04</p></div>
        <div className="about-copy">
          <p className="eyebrow">04 · About</p><h2 id="about-title">Practical thinking. Visual precision.</h2>
          <p className="about-lede">I’m Angelina Pyankova, a 3D artist working across product design, modeling, rendering, architectural visualization, and real-time 3D.</p>
          <p>I enjoy turning early ideas into considered, practical forms using Fusion 360, Cinema 4D, and Blender—whether the starting point is a clear brief, a rough sketch, or something more experimental.</p>
          <div className="about-signature">Angelina Pyankova</div>
        </div>
      </section>

      <footer className="contact" id="contact" aria-labelledby="contact-title">
        <div className="contact-top section-shell"><p className="eyebrow">05 · Contact</p><span className="contact-status"><i /> Currently open to freelance work</span></div>
        <div className="contact-main section-shell">
          <h2 id="contact-title">Have an idea that needs shape?</h2>
          <div><p>Bring a clear brief, a rough sketch, or just the idea—we can begin there.</p><a className="button button--light button--large" href="mailto:?subject=3D%20project%20inquiry%20for%20Angelina%20Pyankova">Draft a project email <span aria-hidden="true">↗</span></a></div>
        </div>
        <div className="footer-name" aria-hidden="true">Angelina</div>
        <div className="footer-base section-shell"><span>3D artist · Archviz · Product · RT3D</span><a href="#top">Back to top ↑</a><span>© 2026 Angelina Pyankova</span></div>
      </footer>
    </main>
  );
}
