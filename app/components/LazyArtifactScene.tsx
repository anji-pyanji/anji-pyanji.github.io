"use client";

import dynamic from "next/dynamic";
import { useLanguage } from "./LanguageProvider";

function LoadingScene() {
  const { copy } = useLanguage();

  return (
    <div
      className="artifact-scene artifact-scene--loading"
      role="region"
      aria-label={copy.scene.loading}
      aria-busy="true"
    >
      <span className="scene-loading-label" role="status">{copy.scene.setting}</span>
    </div>
  );
}

const ArtifactScene = dynamic(
  () => import("./ArtifactScene").then((module) => module.ArtifactScene),
  {
    ssr: false,
    loading: LoadingScene,
  },
);

export function LazyArtifactScene() {
  return <ArtifactScene />;
}
