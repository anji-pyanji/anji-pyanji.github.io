"use client";

import dynamic from "next/dynamic";

const ArtifactScene = dynamic(
  () => import("./ArtifactScene").then((module) => module.ArtifactScene),
  {
    ssr: false,
    loading: () => (
      <div
        className="artifact-scene artifact-scene--loading"
        role="region"
        aria-label="Loading interactive 3D desk chair"
        aria-busy="true"
      />
    ),
  },
);

export function LazyArtifactScene() {
  return <ArtifactScene />;
}
