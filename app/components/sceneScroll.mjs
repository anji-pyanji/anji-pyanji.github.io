/**
 * Map page scroll to the WebGL layer's target inside its stationary mask.
 * The target stays one-to-one with the page while the rendered offset eases
 * toward it.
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
 * Smoothly move the rendered layer toward the latest scroll position without
 * overshooting it. Exponential damping makes wheel-step input feel continuous
 * and remains consistent across different frame rates.
 *
 * @param {number} currentOffset
 * @param {number} targetOffset
 * @param {number} deltaSeconds
 * @param {number} response
 */
export function interpolateSceneScrollOffset(
  currentOffset,
  targetOffset,
  deltaSeconds,
  response = 13.5,
) {
  if (Math.abs(targetOffset - currentOffset) < 0.1) return targetOffset;

  const delta = Math.max(deltaSeconds, 0);
  const smoothing = Math.max(response, 0);
  const alpha = 1 - Math.exp(-delta * smoothing);
  return currentOffset + (targetOffset - currentOffset) * alpha;
}

/**
 * The layer can sleep only when both the rendered position and the latest
 * scroll target are behind the mask. A reverse scroll therefore wakes it on
 * the first input event, even if its rendered offset is still at the bottom.
 *
 * @param {number} currentOffset
 * @param {number} targetOffset
 * @param {number} maskHeight
 */
export function isSceneScrollFullyMasked(currentOffset, targetOffset, maskHeight) {
  const travel = Math.max(maskHeight, 1);
  const threshold = travel - 0.5;
  return currentOffset >= threshold && targetOffset >= threshold;
}

/**
 * @param {boolean} documentVisible
 * @param {boolean} hostVisible
 * @param {boolean} fullyMasked
 */
export function shouldRenderScene(documentVisible, hostVisible, fullyMasked) {
  return documentVisible && hostVisible && !fullyMasked;
}
