import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import test from "node:test";

const htmlUrl = new URL("../dist/client/index.html", import.meta.url);
const modelUrl = new URL("../dist/client/models/desk-chair.glb", import.meta.url);

test("GitHub Pages build is a complete static export", async () => {
  const [html, modelStats] = await Promise.all([
    readFile(htmlUrl, "utf8"),
    stat(modelUrl),
  ]);
  const basePath = process.env.PAGES_BASE_PATH ?? "";

  assert.match(html, /Angelina Pyankova/);
  assert.match(html, /I turn ideas/);
  assert.match(html, /favicon\.svg/);
  assert.ok(modelStats.size > 1_000_000, "the showcased chair must ship with the export");
  if (basePath) {
    assert.match(html, new RegExp(`${basePath.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/assets/`));
    const assetNames = await readdir(new URL("../dist/client/assets/", import.meta.url));
    const sceneAssetName = assetNames.find((name) => name.startsWith("ArtifactScene-") && name.endsWith(".js"));
    assert.ok(sceneAssetName, "the interactive scene chunk must exist");
    const sceneAsset = await readFile(
      new URL(`../dist/client/assets/${sceneAssetName}`, import.meta.url),
      "utf8",
    );
    assert.match(sceneAsset, new RegExp(basePath.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    assert.match(sceneAsset, /\/models\/desk-chair\.glb/);
  }
});
