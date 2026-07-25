import type { NextConfig } from "next";

const isPagesBuild = process.env.GITHUB_PAGES === "true";
const pagesBasePath = isPagesBuild ? (process.env.PAGES_BASE_PATH ?? "") : "";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  ?? "https://angelina-pyankova-3d.dr-wallie.chatgpt.site";

const nextConfig: NextConfig = {
  ...(isPagesBuild
    ? {
        assetPrefix: pagesBasePath,
        output: "export" as const,
        trailingSlash: true,
      }
    : {}),
  env: {
    NEXT_PUBLIC_BASE_PATH: pagesBasePath,
    NEXT_PUBLIC_SITE_URL: siteUrl,
  },
};

export default nextConfig;
