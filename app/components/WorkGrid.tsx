"use client";

import { useState } from "react";

const workAreas = [
  {
    id: "archviz",
    title: "Archviz",
    summary: "Architectural visualisation for interiors, exteriors, materials, and lighting.",
    detail: "I build and render 3D spaces that make the design easy to understand and present.",
    help: ["3D scene building", "Materials and lighting", "Still renders"],
    tools: "Cinema 4D and Blender",
    className: "practice-card practice-card--architecture",
  },
  {
    id: "product-modelling",
    title: "Product modelling",
    summary: "Practical product models developed from a brief, rough sketch, or early idea.",
    detail: "I turn ideas into clean 3D forms and refine the details as the design develops.",
    help: ["Product concepts", "Hard-surface modelling", "Precise 3D forms"],
    tools: "Fusion 360, Cinema 4D, and Blender",
    className: "practice-card practice-card--product",
  },
  {
    id: "modelling-rendering",
    title: "Modelling + rendering",
    summary: "3D models and finished renders for products, concepts, and experiments.",
    detail: "I work through the model, materials, lighting, and final image so the idea reads clearly.",
    help: ["3D modelling", "Materials and lighting", "Finished still images"],
    tools: "Cinema 4D and Blender",
    className: "practice-card practice-card--render",
  },
  {
    id: "realtime-3d",
    title: "Real-time 3D",
    summary: "Interactive 3D work and visual experiments made for real-time viewing.",
    detail: "I create lightweight 3D scenes and assets that can be explored instead of only viewed as a still image.",
    help: ["Optimised 3D assets", "Interactive scenes", "Real-time experiments"],
    tools: "Blender, Cinema 4D, and RT3D workflows",
    className: "practice-card practice-card--realtime",
  },
];

export function WorkGrid() {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="practice-grid">
      {workAreas.map((item) => {
        const isOpen = openId === item.id;
        const titleId = `${item.id}-title`;
        const panelId = `${item.id}-details`;

        return (
          <article className={item.className} data-open={isOpen} key={item.id}>
            <div className="practice-preview">
              <div className="study-art" aria-hidden="true">
                <div className="study-grid" />
                <div className="study-orbit" />
                <div className="study-object"><span /><i /></div>
              </div>
              <div className="practice-content">
                <div>
                  <h3 id={titleId}>{item.title}</h3>
                  <p>{item.summary}</p>
                </div>
                <button
                  className="work-toggle"
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  aria-label={`${isOpen ? "Close" : "View"} details about ${item.title}`}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                >
                  <span>{isOpen ? "Close" : "View details"}</span>
                  <i aria-hidden="true">{isOpen ? "−" : "+"}</i>
                </button>
              </div>
            </div>

            <div
              className="practice-detail"
              id={panelId}
              role="region"
              aria-labelledby={titleId}
              hidden={!isOpen}
            >
              <p className="practice-detail-lede">{item.detail}</p>
              <div className="practice-detail-grid">
                <div>
                  <h4>I can help with</h4>
                  <ul>{item.help.map((line) => <li key={line}>{line}</li>)}</ul>
                </div>
                <div>
                  <h4>Tools</h4>
                  <p>{item.tools}</p>
                </div>
              </div>
              <a href="#contact">Ask me about this kind of work <span aria-hidden="true">→</span></a>
            </div>
          </article>
        );
      })}
    </div>
  );
}
