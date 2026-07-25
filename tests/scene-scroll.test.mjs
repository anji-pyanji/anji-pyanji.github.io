import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import {
  getSceneScrollState,
  shouldRenderScene,
} from "../app/components/sceneScroll.mjs";

test("the rendered layer follows page scroll one pixel for one pixel", () => {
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
  assert.match(source, /host\.dataset\.sceneMasked/);
  assert.match(source, /if \(!isCanvasFullyMasked\) renderer\.render/);
  assert.match(source, /overflow: "hidden"/);
  assert.match(source, /if \(!isCanvasFullyMasked && \(!prefersReducedMotion \|\| isDragging \|\| inertiaActive\)\)/);
  assert.match(source, /shouldRenderScene\(!document\.hidden, isSceneVisible, isCanvasFullyMasked\)/);
});
