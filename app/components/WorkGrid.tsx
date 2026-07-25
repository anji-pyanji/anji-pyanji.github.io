"use client";

import type { CSSProperties, MouseEvent as ReactMouseEvent } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { formatCopy, type SiteCopy, type WorkAreaId } from "../content";
import { useLanguage } from "./LanguageProvider";
import styles from "./WorkGrid.module.css";

type WorkAreaPresentation = {
  id: WorkAreaId;
  className: string;
  visualClassName: string;
  palette: {
    color: string;
    rgb: string;
    ink: string;
  };
};

type WorkArea = WorkAreaPresentation & SiteCopy["work"]["items"][WorkAreaId];

const workAreaPresentation: WorkAreaPresentation[] = [
  {
    id: "archviz",
    className: "practice-card practice-card--architecture",
    visualClassName: "practice-card--architecture",
    palette: { color: "#d69272", rgb: "214 146 114", ink: "#fff4ed" },
  },
  {
    id: "product-modelling",
    className: "practice-card practice-card--product",
    visualClassName: "practice-card--product",
    palette: { color: "#d0b45f", rgb: "208 180 95", ink: "#fff8df" },
  },
  {
    id: "modelling-rendering",
    className: "practice-card practice-card--render",
    visualClassName: "practice-card--render",
    palette: { color: "#ad7eba", rgb: "173 126 186", ink: "#fff1ff" },
  },
  {
    id: "realtime-3d",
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

function StudyArtwork({
  labelled = false,
  visualAria,
}: {
  labelled?: boolean;
  visualAria?: string;
}) {
  return (
    <div
      className="study-art"
      aria-hidden={labelled ? undefined : true}
      aria-label={labelled ? visualAria : undefined}
      role={labelled ? "img" : undefined}
    >
      <div className="study-grid" />
      <div className="study-object"><span /><i /></div>
    </div>
  );
}

export function WorkGrid() {
  const { copy } = useLanguage();
  const [openId, setOpenId] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLButtonElement | null>(null);
  const workAreas = useMemo(
    () => workAreaPresentation.map((item) => ({ ...item, ...copy.work.items[item.id] })),
    [copy.work.items],
  );
  const activeItem = useMemo(
    () => workAreas.find((item) => item.id === openId) ?? null,
    [openId, workAreas],
  );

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
                <StudyArtwork />
                <div className="practice-content">
                  <div>
                    <h3 id={titleId}>{item.title}</h3>
                    <p>{item.summary}</p>
                  </div>
                  <button
                    className="work-toggle"
                    type="button"
                    aria-haspopup="dialog"
                    aria-label={formatCopy(copy.work.viewAria, { title: item.title })}
                    onClick={(event) => openDialog(item, event.currentTarget)}
                  >
                    <span>{copy.work.view}</span>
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
              aria-label={formatCopy(copy.work.closeAria, { title: activeItem.title })}
            >
              <span>{copy.work.close}</span><i aria-hidden="true">×</i>
            </button>

            <div className={`${styles.visual} ${activeItem.visualClassName}`}>
              <StudyArtwork
                labelled
                visualAria={formatCopy(copy.work.visualAria, { title: activeItem.title })}
              />
              <span className={styles.visualLabel} aria-hidden="true">{copy.brand.name}</span>
            </div>

            <div className={styles.details}>
              <p className={styles.kicker}>{copy.work.eyebrow}</p>
              <h3 id={`${activeItem.id}-dialog-title`}>{activeItem.title}</h3>
              <p id={`${activeItem.id}-dialog-description`} className={styles.lede}>{activeItem.detail}</p>
              <div className={styles.meta}>
                <div>
                  <h4>{copy.work.whatIMake}</h4>
                  <ul>{activeItem.help.map((line) => <li key={line}>{line}</li>)}</ul>
                </div>
                <div>
                  <h4>{copy.work.madeWith}</h4>
                  <p>{activeItem.tools}</p>
                </div>
              </div>
              <a className={styles.contact} href="#contact" onClick={closeDialog}>
                {copy.work.contactCta} <span aria-hidden="true">→</span>
              </a>
            </div>
          </article>
        ) : null}
      </dialog>
    </>
  );
}
