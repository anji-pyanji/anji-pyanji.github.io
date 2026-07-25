"use client";

import type { CSSProperties, MouseEvent as ReactMouseEvent } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./WorkGrid.module.css";

type WorkArea = {
  id: string;
  title: string;
  summary: string;
  detail: string;
  help: string[];
  tools: string;
  className: string;
  visualClassName: string;
  palette: {
    color: string;
    rgb: string;
    ink: string;
  };
};

const workAreas: WorkArea[] = [
  {
    id: "archviz",
    title: "Archviz",
    summary: "Architectural visualisation for interiors, exteriors, materials, and lighting.",
    detail: "I build and render 3D spaces that make the design easy to understand and present.",
    help: ["3D scene building", "Materials and lighting", "Still renders"],
    tools: "Cinema 4D and Blender",
    className: "practice-card practice-card--architecture",
    visualClassName: "practice-card--architecture",
    palette: { color: "#d69272", rgb: "214 146 114", ink: "#fff4ed" },
  },
  {
    id: "product-modelling",
    title: "Product modelling",
    summary: "Practical product models developed from a brief, rough sketch, or early idea.",
    detail: "I turn ideas into clean 3D forms and refine the details as the design develops.",
    help: ["Product concepts", "Hard-surface modelling", "Precise 3D forms"],
    tools: "Fusion 360, Cinema 4D, and Blender",
    className: "practice-card practice-card--product",
    visualClassName: "practice-card--product",
    palette: { color: "#d0b45f", rgb: "208 180 95", ink: "#fff8df" },
  },
  {
    id: "modelling-rendering",
    title: "Modelling + rendering",
    summary: "3D models and finished renders for products, concepts, and experiments.",
    detail: "I work through the model, materials, lighting, and final image so the idea reads clearly.",
    help: ["3D modelling", "Materials and lighting", "Finished still images"],
    tools: "Cinema 4D and Blender",
    className: "practice-card practice-card--render",
    visualClassName: "practice-card--render",
    palette: { color: "#ad7eba", rgb: "173 126 186", ink: "#fff1ff" },
  },
  {
    id: "realtime-3d",
    title: "Real-time 3D",
    summary: "Interactive 3D work and visual experiments made for real-time viewing.",
    detail: "I create lightweight 3D scenes and assets that can be explored instead of only viewed as a still image.",
    help: ["Optimised 3D assets", "Interactive scenes", "Real-time experiments"],
    tools: "Blender, Cinema 4D, and RT3D workflows",
    className: "practice-card practice-card--realtime",
    visualClassName: "practice-card--realtime",
    palette: { color: "#5da995", rgb: "93 169 149", ink: "#eafff8" },
  },
];

const tintProperties = ["--gallery-tint", "--gallery-tint-rgb", "--gallery-tint-ink"] as const;

function paletteStyle(item: WorkArea): CSSProperties {
  return {
    "--gallery-tint": item.palette.color,
    "--gallery-tint-rgb": item.palette.rgb,
    "--gallery-tint-ink": item.palette.ink,
  } as CSSProperties;
}

function StudyArtwork({ item, labelled = false }: { item: WorkArea; labelled?: boolean }) {
  return (
    <div
      className="study-art"
      aria-hidden={labelled ? undefined : true}
      aria-label={labelled ? `${item.title} visual by Angelina Pyankova` : undefined}
      role={labelled ? "img" : undefined}
    >
      <div className="study-grid" />
      <div className="study-object"><span /><i /></div>
    </div>
  );
}

export function WorkGrid() {
  const [openId, setOpenId] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLButtonElement | null>(null);
  const activeItem = useMemo(() => workAreas.find((item) => item.id === openId) ?? null, [openId]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (activeItem) {
      if (!dialog.open) dialog.showModal();
      const focusFrame = requestAnimationFrame(() => closeButtonRef.current?.focus());
      return () => cancelAnimationFrame(focusFrame);
    }

    if (dialog.open) dialog.close();
    const returnFrame = requestAnimationFrame(() => {
      const trigger = returnFocusRef.current;
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(returnFrame);
  }, [activeItem]);

  useEffect(() => {
    if (!activeItem) return;

    const root = document.documentElement;
    const previousProperties = tintProperties.map((property) => [property, root.style.getPropertyValue(property)] as const);
    const previousOpen = root.getAttribute("data-gallery-open");
    const previousTone = root.getAttribute("data-gallery-tone");

    root.style.setProperty("--gallery-tint", activeItem.palette.color);
    root.style.setProperty("--gallery-tint-rgb", activeItem.palette.rgb);
    root.style.setProperty("--gallery-tint-ink", activeItem.palette.ink);
    root.setAttribute("data-gallery-open", "true");
    root.setAttribute("data-gallery-tone", activeItem.id);

    return () => {
      previousProperties.forEach(([property, value]) => {
        if (value) root.style.setProperty(property, value);
        else root.style.removeProperty(property);
      });

      if (previousOpen === null) root.removeAttribute("data-gallery-open");
      else root.setAttribute("data-gallery-open", previousOpen);
      if (previousTone === null) root.removeAttribute("data-gallery-tone");
      else root.setAttribute("data-gallery-tone", previousTone);
    };
  }, [activeItem]);

  const openDialog = (item: WorkArea, trigger: HTMLButtonElement) => {
    returnFocusRef.current = trigger;
    setOpenId(item.id);
  };

  const closeDialog = () => setOpenId(null);

  const handleDialogClick = (event: ReactMouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) closeDialog();
  };

  return (
    <>
      <div className="practice-grid">
        {workAreas.map((item) => {
          const isOpen = openId === item.id;
          const titleId = `${item.id}-title`;

          return (
            <article
              className={`${item.className} ${styles.paletteCard}`}
              data-open={isOpen}
              key={item.id}
              style={paletteStyle(item)}
            >
              <div className="practice-preview">
                <StudyArtwork item={item} />
                <div className="practice-content">
                  <div>
                    <h3 id={titleId}>{item.title}</h3>
                    <p>{item.summary}</p>
                  </div>
                  <button
                    className="work-toggle"
                    type="button"
                    aria-haspopup="dialog"
                    aria-label={`View ${item.title} work`}
                    onClick={(event) => openDialog(item, event.currentTarget)}
                  >
                    <span>View work</span>
                    <i aria-hidden="true">↗</i>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <dialog
        className={styles.dialog}
        ref={dialogRef}
        aria-labelledby={activeItem ? `${activeItem.id}-dialog-title` : undefined}
        aria-describedby={activeItem ? `${activeItem.id}-dialog-description` : undefined}
        onCancel={(event) => {
          event.preventDefault();
          closeDialog();
        }}
        onClose={closeDialog}
        onClick={handleDialogClick}
        style={activeItem ? paletteStyle(activeItem) : undefined}
      >
        {activeItem ? (
          <article className={styles.window} data-gallery-window={activeItem.id}>
            <button
              className={styles.close}
              ref={closeButtonRef}
              type="button"
              onClick={closeDialog}
              aria-label={`Close ${activeItem.title} work`}
            >
              <span>Close</span><i aria-hidden="true">×</i>
            </button>

            <div className={`${styles.visual} ${activeItem.visualClassName}`}>
              <StudyArtwork item={activeItem} labelled />
              <span className={styles.visualLabel} aria-hidden="true">Angelina Pyankova</span>
            </div>

            <div className={styles.details}>
              <p className={styles.kicker}>My work</p>
              <h3 id={`${activeItem.id}-dialog-title`}>{activeItem.title}</h3>
              <p id={`${activeItem.id}-dialog-description`} className={styles.lede}>{activeItem.detail}</p>
              <div className={styles.meta}>
                <div>
                  <h4>What I make</h4>
                  <ul>{activeItem.help.map((line) => <li key={line}>{line}</li>)}</ul>
                </div>
                <div>
                  <h4>Made with</h4>
                  <p>{activeItem.tools}</p>
                </div>
              </div>
              <a className={styles.contact} href="#contact" onClick={closeDialog}>
                Ask me about this kind of work <span aria-hidden="true">→</span>
              </a>
            </div>
          </article>
        ) : null}
      </dialog>
    </>
  );
}
