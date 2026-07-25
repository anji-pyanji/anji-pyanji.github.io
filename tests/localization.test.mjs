import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("English and Russian copy live in one editable content source", async () => {
  const content = await readFile(new URL("../app/content.ts", import.meta.url), "utf8");

  assert.match(content, /en:\s*\{/);
  assert.match(content, /ru:\s*\{/);
  assert.match(content, /I turn ideas/);
  assert.match(content, /Превращаю идеи/);
  assert.match(content, /Hi, I’m Angelina/);
  assert.match(content, /Привет, я Ангелина/);
  assert.match(content, /Loading interactive 3D desk chair/);
  assert.match(content, /Загружается интерактивное 3D-кресло/);
});

test("the picker persists language and updates the document language", async () => {
  const [provider, portfolio, workGrid, scene] = await Promise.all([
    readFile(new URL("../app/components/LanguageProvider.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/components/Portfolio.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/components/WorkGrid.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/components/ArtifactScene.tsx", import.meta.url), "utf8"),
  ]);

  assert.match(provider, /localStorage\.setItem\(STORAGE_KEY, nextLanguage\)/);
  assert.match(provider, /root\.lang = language/);
  assert.match(portfolio, /aria-pressed=\{language === option\}/);
  assert.match(workGrid, /copy\.work\.items/);
  assert.match(scene, /copy\.scene\.help/);
});
