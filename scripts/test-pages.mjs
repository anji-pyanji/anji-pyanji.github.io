import { spawnSync } from "node:child_process";

const npmCli = process.env.npm_execpath;
if (!npmCli) throw new Error("Run the Pages checks through npm: npm run test:pages");

const testEnvironment = {
  ...process.env,
  NEXT_PUBLIC_SITE_URL: "https://example.github.io/angelina-portfolio-preview",
  PAGES_BASE_PATH: "/angelina-portfolio-preview",
};

for (const [command, argumentsList] of [
  [process.execPath, [npmCli, "run", "build:pages"]],
  [process.execPath, ["--test", "tests/pages-build.test.mjs", "tests/glb-asset.test.mjs", "tests/scene-scroll.test.mjs", "tests/localization.test.mjs"]],
]) {
  const result = spawnSync(command, argumentsList, {
    env: testEnvironment,
    stdio: "inherit",
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
