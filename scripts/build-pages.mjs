import { spawnSync } from "node:child_process";

const npmCli = process.env.npm_execpath;
if (!npmCli) throw new Error("Run the Pages build through npm: npm run build:pages");

const result = spawnSync(process.execPath, [npmCli, "run", "build"], {
  env: { ...process.env, GITHUB_PAGES: "true" },
  stdio: "inherit",
});

if (result.error) throw result.error;
process.exit(result.status ?? 1);
