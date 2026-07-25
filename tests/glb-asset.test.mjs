import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";

const sourceModelUrl = new URL("../public/models/desk-chair.glb", import.meta.url);
const builtModelUrl = new URL("../dist/client/models/desk-chair.glb", import.meta.url);
const sceneSourceUrl = new URL("../app/components/ArtifactScene.tsx", import.meta.url);

function sha256(buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}

function parseGlb(buffer) {
  assert.equal(buffer.subarray(0, 4).toString("ascii"), "glTF");
  assert.equal(buffer.readUInt32LE(4), 2);
  assert.equal(buffer.readUInt32LE(8), buffer.length);

  const chunks = [];
  let offset = 12;
  while (offset < buffer.length) {
    assert.ok(offset + 8 <= buffer.length, "GLB chunk header must fit inside the file");
    const byteLength = buffer.readUInt32LE(offset);
    const type = buffer.readUInt32LE(offset + 4);
    const start = offset + 8;
    const end = start + byteLength;
    assert.equal(byteLength % 4, 0, "GLB chunks must be four-byte aligned");
    assert.ok(end <= buffer.length, "GLB chunk must fit inside the declared file length");
    chunks.push({ type, data: buffer.subarray(start, end) });
    offset = end;
  }

  assert.equal(offset, buffer.length);
  assert.equal(chunks[0]?.type, 0x4e4f534a, "The first GLB chunk must be JSON");
  assert.ok(chunks.some((chunk) => chunk.type === 0x004e4942), "The GLB must contain a binary chunk");

  const json = JSON.parse(chunks[0].data.toString("utf8").replace(/[\u0000 ]+$/u, ""));
  assert.equal(json.asset?.version, "2.0");
  assert.ok(Number.isInteger(json.scene));
  assert.ok(Array.isArray(json.scenes) && json.scenes.length > 0);
  assert.ok(Array.isArray(json.nodes) && json.nodes.length > 0);
  assert.ok(Array.isArray(json.meshes) && json.meshes.length > 0);
  assert.ok(json.extensionsRequired?.includes("EXT_meshopt_compression"));
}

test("desk-chair GLB is valid and copied into the production build", async () => {
  const [sourceModel, builtModel] = await Promise.all([
    readFile(sourceModelUrl),
    readFile(builtModelUrl),
  ]);

  parseGlb(sourceModel);
  assert.equal(builtModel.length, sourceModel.length);
  assert.equal(sha256(builtModel), sha256(sourceModel));
});

test("hero requests the hosted desk-chair asset", async () => {
  const sceneSource = await readFile(sceneSourceUrl, "utf8");
  assert.match(sceneSource, /NEXT_PUBLIC_BASE_PATH/);
  assert.match(sceneSource, /deskChairModelUrl = `\$\{assetBasePath\}\/models\/desk-chair\.glb`/);
  assert.match(sceneSource, /fetch\(deskChairModelUrl/);
  assert.match(sceneSource, /parseAsync\([\s\S]*?deskChairModelBaseUrl/);
  assert.match(sceneSource, /setMeshoptDecoder\(MeshoptDecoder\)/);
  assert.doesNotMatch(sceneSource, /Downloads|Telegram Desktop|DeskChair\.glb|\\/);
});

test("hero glow remains depth-sorted behind the chair", async () => {
  const sceneSource = await readFile(sceneSourceUrl, "utf8");
  assert.match(
    sceneSource,
    /const haloMaterial = new THREE\.ShaderMaterial\(\{[\s\S]*?depthTest:\s*true,[\s\S]*?depthWrite:\s*false,/,
  );
});
