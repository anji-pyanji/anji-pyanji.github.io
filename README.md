# Angelina Pyankova — 3D Artist Portfolio

A cinematic, interactive portfolio for 3D artist Angelina Pyankova, built with React, vinext, and Three.js.

## Development

Requires Node.js `>=22.13.0`.

```bash
npm install
npm run dev
npm test
```

The main portfolio content lives in `app/page.tsx`; the interactive hero scene lives in `app/components/ArtifactScene.tsx`.

## Adding Blender work

Browsers do not render `.blend` files directly. Export web models from Blender as `.glb`/glTF, add them under `public/models/`, then load them into the Three.js scene with `GLTFLoader`. Keep source `.blend` files outside the public site bundle.
