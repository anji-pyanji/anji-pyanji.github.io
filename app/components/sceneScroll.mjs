/**
 * Map page scroll to the WebGL layer's travel inside its stationary mask.
 * The one-to-one pixel mapping keeps the rendered world visually attached to
 * the page while the surrounding frame remains in place.
 *
 * @param {number} scrollY
 * @param {number} heroTop
 * @param {number} maskHeight
 */
export function getSceneScrollState(scrollY, heroTop, maskHeight) {
  const travel = Math.max(maskHeight, 1);
  const offset = Math.min(Math.max(scrollY - heroTop, 0), travel);

  return {
    fullyMasked: offset >= travel - 0.5,
    offset,
    progress: offset / travel,
  };
}

/**
 * @param {boolean} documentVisible
 * @param {boolean} hostVisible
 * @param {boolean} fullyMasked
 */
export function shouldRenderScene(documentVisible, hostVisible, fullyMasked) {
  return documentVisible && hostVisible && !fullyMasked;
}
