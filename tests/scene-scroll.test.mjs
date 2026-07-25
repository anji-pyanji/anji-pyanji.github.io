import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import {
  getSceneScrollState,
  interpolateSceneScrollOffset,
  isSceneScrollFullyMasked,
  shouldRenderScene,
} from "../app/components/sceneScroll.mjs";

test("the scroll target follows page scroll one pixel for one pixel", () => {
  assert.deepEqual(getSceneScrollState(100, 100, 640), {
    fullyMasked: false,
    offset: 0,
    progress: 0,
  });
  assert.deepEqual(getSceneScrollState(340, 100, 640), {
    fullyMasked: false,
    offset: 240,
    progress: 0.375,
  });
});

test("travel is capped at the mask height and reverses cleanly", () => {
  assert.deepEqual(getSceneScrollState(900, 100, 640), {
    fullyMasked: true,
    offset: 640,
    progress: 1,
  });
  assert.equal(getSceneScrollState(500, 100, 640).fullyMasked, false);
});

test("wheel-step offsets interpolate smoothly without overshooting", () => {
  const downward = interpolateSceneScrollOffset(0, 120, 1 / 60);
  assert.ok(downward > 0 && downward < 120);

  const upward = interpolateSceneScrollOffset(120, 20, 1 / 60);
  assert.ok(upward > 20 && upward < 120);

  assert.equal(interpolateSceneScrollOffset(119.95, 120, 1 / 60), 120);
});

test("scroll damping behaves consistently across frame rates", () => {
  const oneFrame = interpolateSceneScrollOffset(0, 200, 1 / 30);
  const halfFrame = interpolateSceneScrollOffset(0, 200, 1 / 60);
  const twoHalfFrames = interpolateSceneScrollOffset(halfFrame, 200, 1 / 60);

  assert.ok(Math.abs(oneFrame - twoHalfFrames) < 1e-9);
});

test("the scene sleeps at the mask edge and wakes on reverse scroll", () => {
  assert.equal(isSceneScrollFullyMasked(639.6, 640, 640), true);
  assert.equal(isSceneScrollFullyMasked(639.4, 640, 640), false);
  assert.equal(isSceneScrollFullyMasked(640, 520, 640), false);
  assert.equal(
    shouldRenderScene(true, true, isSceneScrollFullyMasked(640, 520, 640)),
    true,
  );
});

test("rendering is suspended once the canvas is fully clipped", () => {
  assert.equal(shouldRenderScene(true, true, false), true);
  assert.equal(shouldRenderScene(true, true, true), false);
  assert.equal(shouldRenderScene(false, true, false), false);
  assert.equal(shouldRenderScene(true, false, false), false);
});

test("the WebGL canvas is the moving layer while its host remains the mask", async () => {
  const source = await readFile(
    new URL("../app/components/ArtifactScene.tsx", import.meta.url),
    "utf8",
  );

  assert.match(source, /renderer\.domElement\.style\.transform = `translate3d/);
  assert.match(source, /interpolateSceneScrollOffset\(currentScrollOffset, targetScrollOffset, delta\)/);
  assert.match(source, /if \(immediate \|\| prefersReducedMotion\)/);
  assert.match(source, /isSceneScrollFullyMasked\(/);
  assert.match(source, /host\.dataset\.sceneMasked/);
  assert.match(source, /if \(!isCanvasFullyMasked\) renderer\.render/);
  assert.match(source, /overflow: "hidden"/);
  assert.match(source, /!prefersReducedMotion \|\| isDragging \|\| inertiaActive \|\| scrollMotionActive/);
  assert.match(source, /shouldRenderScene\(!document\.hidden, isSceneVisible, isCanvasFullyMasked\)/);
});
