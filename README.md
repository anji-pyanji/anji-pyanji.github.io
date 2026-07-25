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

## Hosting

The same source supports both deployment targets:

- `npm run build` creates the Cloudflare Worker build used by ChatGPT Sites.
- `npm run build:pages` creates the static GitHub Pages export in `dist/client`.
- `npm run test:pages` verifies the static export with a repository subpath.

Pushing the `stable` branch runs `.github/workflows/pages.yml`. The workflow reads the repository path from GitHub Pages, so it works for either a project address such as `https://OWNER.github.io/REPOSITORY/` or a root/custom domain without source changes.

## Adding Blender work

Browsers do not render `.blend` files directly. Export web models from Blender as `.glb`/glTF, add them under `public/models/`, then load them into the Three.js scene with `GLTFLoader`. Keep source `.blend` files outside the public site bundle.
