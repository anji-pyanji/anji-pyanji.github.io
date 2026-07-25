import assert from "node:assert/strict";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("server-renders Angelina's portfolio", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>Angelina Pyankova — 3D Artist<\/title>/i);
  assert.match(html, /I turn ideas/);
  assert.match(html, /My work/);
  assert.match(html, /View work/);
  assert.match(html, /optical-atmosphere/);
  assert.match(html, /lens-dust/);
  const opticalLayer = html.match(/<div class="optical-atmosphere"[^>]*>([\s\S]*?)<\/div>/i)?.[1] ?? "";
  assert.match(opticalLayer, /lens-dust/);
  assert.doesNotMatch(opticalLayer, /light-leak--aqua/);
  const heroStart = html.search(/<section class="hero section-shell"/i);
  assert.ok(heroStart >= 0);
  assert.ok(html.indexOf("light-leak--aqua", heroStart) > heroStart);
  assert.match(html, /Loading interactive 3D desk chair/);
  assert.match(html, /Choose language/);
  assert.match(html, />EN</);
  assert.match(html, />RU</);
  assert.match(html, /Hi, I’m Angelina/);
  assert.match(html, /Fusion 360/);
  assert.match(html, /Open for freelance work/);
  assert.doesNotMatch(html, /blue-metal 3D sculpture|Object study 001|Interactive \/ WebGL|Live view|Selected practice|Space \/ Light \/ Atmosphere|codex-preview|react-loading-skeleton/i);
});
