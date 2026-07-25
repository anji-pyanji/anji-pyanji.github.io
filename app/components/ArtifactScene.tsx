"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import {
  getSceneScrollState,
  interpolateSceneScrollOffset,
  isSceneScrollFullyMasked,
  shouldRenderScene,
} from "./sceneScroll.mjs";

export type ArtifactSceneProps = {
  className?: string;
};

const TAU = Math.PI * 2;
const MIN_ORBIT_PITCH = 0;
const MAX_ORBIT_PITCH = 0.65;

function normalizeOrbitYaw(yaw: number) {
  return THREE.MathUtils.euclideanModulo(yaw + Math.PI, TAU) - Math.PI;
}

function clampOrbitPitch(pitch: number) {
  return THREE.MathUtils.clamp(pitch, MIN_ORBIT_PITCH, MAX_ORBIT_PITCH);
}

function createMobiusGeometry(
  radius = 1,
  width = 0.52,
  lengthSegments = 192,
  widthSegments = 18,
) {
  const geometry = new THREE.BufferGeometry();
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= lengthSegments; i += 1) {
    const u = i / lengthSegments;
    const theta = u * TAU;
    const halfTheta = theta * 0.5;

    for (let j = 0; j <= widthSegments; j += 1) {
      const v = (j / widthSegments - 0.5) * width;
      const radial = radius + v * Math.cos(halfTheta);

      positions.push(
        radial * Math.cos(theta),
        v * Math.sin(halfTheta),
        radial * Math.sin(theta),
      );
      uvs.push(u, j / widthSegments);
    }
  }

  const rowLength = widthSegments + 1;
  for (let i = 0; i < lengthSegments; i += 1) {
    for (let j = 0; j < widthSegments; j += 1) {
      const a = i * rowLength + j;
      const b = (i + 1) * rowLength + j;
      const c = b + 1;
      const d = a + 1;
      indices.push(a, b, d, b, c, d);
    }
  }

  geometry.setIndex(indices);
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();

  return geometry;
}

function createPortalShape() {
  const shape = new THREE.Shape();

  shape.moveTo(-1.08, -1.28);
  shape.lineTo(-1.08, 0.42);
  shape.bezierCurveTo(-1.08, 1.34, -0.62, 1.68, 0, 1.68);
  shape.bezierCurveTo(0.62, 1.68, 1.08, 1.34, 1.08, 0.42);
  shape.lineTo(1.08, -1.28);
  shape.lineTo(0.79, -1.28);
  shape.lineTo(0.79, 0.4);
  shape.bezierCurveTo(0.79, 1.1, 0.47, 1.38, 0, 1.38);
  shape.bezierCurveTo(-0.47, 1.38, -0.79, 1.1, -0.79, 0.4);
  shape.lineTo(-0.79, -1.28);
  shape.closePath();

  return shape;
}

function seededRandomFactory(seed = 4729) {
  let state = seed >>> 0;

  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function disposeObjectResources(root: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh || object instanceof THREE.Points)) return;
    geometries.add(object.geometry);
    const objectMaterials = Array.isArray(object.material)
      ? object.material
      : [object.material];
    for (const material of objectMaterials) materials.add(material);
  });

  for (const material of materials) {
    for (const value of Object.values(material)) {
      if (value instanceof THREE.Texture) textures.add(value);
    }
  }

  textures.forEach((texture) => {
    if (typeof ImageBitmap !== "undefined" && texture.image instanceof ImageBitmap) {
      texture.image.close();
    }
    texture.dispose();
  });
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
}

export function ArtifactScene({ className }: ArtifactSceneProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    host.dataset.dragging = "false";
    host.dataset.interacted = "false";
    host.dataset.modelState = "loading";
    host.setAttribute("aria-busy", "true");

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x09080b);
    scene.fog = new THREE.FogExp2(0x09080b, 0.095);

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
    camera.position.set(0, 0.24, 5.35);
    camera.lookAt(0, 0.05, 0);

    const renderer = new THREE.WebGLRenderer({
      alpha: false,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.setAttribute("aria-hidden", "true");
    renderer.domElement.setAttribute("tabindex", "-1");
    Object.assign(renderer.domElement.style, {
      display: "block",
      height: "100%",
      left: "0",
      position: "absolute",
      touchAction: "pan-y pinch-zoom",
      top: "0",
      transform: "translate3d(0, 0, 0)",
      willChange: "transform",
      width: "100%",
    });
    host.appendChild(renderer.domElement);

    const haloMaterial = new THREE.ShaderMaterial({
      depthTest: true,
      depthWrite: false,
      fragmentShader: `
        varying vec2 vUv;

        void main() {
          vec2 centered = (vUv - 0.5) * vec2(1.0, 1.22);
          float distanceFromCenter = length(centered);
          float innerGlow = smoothstep(0.62, 0.02, distanceFromCenter);
          float outerGlow = smoothstep(0.82, 0.18, distanceFromCenter);
          vec3 color = mix(vec3(0.07, 0.02, 0.06), vec3(0.03, 0.30, 0.48), innerGlow);
          gl_FragColor = vec4(color, outerGlow * 0.54);
        }
      `,
      transparent: true,
      vertexShader: `
        varying vec2 vUv;

        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
    });
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 6.2), haloMaterial);
    halo.position.set(0, 0.3, -2.25);
    halo.renderOrder = -2;
    scene.add(halo);

    const hemisphereLight = new THREE.HemisphereLight(0xc4e3e8, 0x170b13, 1.5);
    scene.add(hemisphereLight);

    const keyLight = new THREE.DirectionalLight(0xffeee2, 3.35);
    keyLight.position.set(3.4, 4.8, 4.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 12;
    keyLight.shadow.camera.left = -3.4;
    keyLight.shadow.camera.right = 3.4;
    keyLight.shadow.camera.top = 3.4;
    keyLight.shadow.camera.bottom = -3.4;
    keyLight.shadow.bias = -0.0004;
    scene.add(keyLight);

    const cyanLight = new THREE.PointLight(0x58c8d1, 18, 9, 2);
    cyanLight.position.set(-2.4, 0.5, 2.2);
    scene.add(cyanLight);

    const coralLight = new THREE.PointLight(0xed7d6d, 13, 8, 2);
    coralLight.position.set(2.1, -0.6, 1.4);
    scene.add(coralLight);

    const sculpture = new THREE.Group();
    sculpture.position.y = 0.08;
    scene.add(sculpture);
    const proceduralFallback = new THREE.Group();
    proceduralFallback.visible = false;
    sculpture.add(proceduralFallback);
    const showcaseModel = new THREE.Group();
    showcaseModel.visible = false;
    sculpture.add(showcaseModel);

    const portalMaterial = new THREE.MeshPhysicalMaterial({
      clearcoat: 0.86,
      clearcoatRoughness: 0.2,
      color: 0x393049,
      metalness: 0.72,
      roughness: 0.26,
    });
    const portalGeometry = new THREE.ExtrudeGeometry(createPortalShape(), {
      bevelEnabled: true,
      bevelSegments: 5,
      bevelSize: 0.045,
      bevelThickness: 0.045,
      curveSegments: 48,
      depth: 0.1,
      steps: 1,
    });
    portalGeometry.center();
    const portal = new THREE.Mesh(portalGeometry, portalMaterial);
    portal.position.set(0, 0.03, -0.58);
    portal.scale.setScalar(1.07);
    portal.castShadow = true;
    portal.receiveShadow = true;
    proceduralFallback.add(portal);

    const mobiusMaterial = new THREE.MeshPhysicalMaterial({
      clearcoat: 1,
      clearcoatRoughness: 0.1,
      color: 0x326fa8,
      emissive: 0x10203b,
      emissiveIntensity: 0.2,
      metalness: 0.78,
      roughness: 0.16,
      side: THREE.DoubleSide,
    });
    const mobius = new THREE.Mesh(createMobiusGeometry(), mobiusMaterial);
    mobius.rotation.x = Math.PI * 0.5;
    mobius.rotation.z = -0.12;
    mobius.scale.set(1.04, 1.28, 0.88);
    mobius.castShadow = true;
    mobius.receiveShadow = true;
    proceduralFallback.add(mobius);

    const coreMaterial = new THREE.MeshPhysicalMaterial({
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      color: 0x75b8c5,
      emissive: 0x173c58,
      emissiveIntensity: 0.3,
      ior: 1.38,
      metalness: 0.1,
      opacity: 0.9,
      roughness: 0.08,
      thickness: 0.9,
      transparent: true,
      transmission: 0.38,
    });
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.52, 4), coreMaterial);
    core.scale.set(0.78, 1.38, 0.72);
    core.castShadow = true;
    proceduralFallback.add(core);

    const coreWire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.56, 2),
      new THREE.MeshBasicMaterial({
        color: 0xd7c5e2,
        opacity: 0.15,
        transparent: true,
        wireframe: true,
      }),
    );
    coreWire.scale.copy(core.scale).multiplyScalar(1.03);
    proceduralFallback.add(coreWire);

    const orbitMaterial = new THREE.MeshStandardMaterial({
      color: 0x8bcac8,
      emissive: 0x287c83,
      emissiveIntensity: 1.6,
      metalness: 0.48,
      roughness: 0.22,
    });
    const orbit = new THREE.Mesh(
      new THREE.TorusGeometry(1.12, 0.022, 12, 180),
      orbitMaterial,
    );
    orbit.rotation.x = Math.PI * 0.5;
    orbit.rotation.y = 0.23;
    orbit.scale.set(1, 1.2, 0.8);
    proceduralFallback.add(orbit);

    const nodeMaterial = new THREE.MeshStandardMaterial({
      color: 0xffe2d2,
      emissive: 0xe46f68,
      emissiveIntensity: 2.1,
      metalness: 0.4,
      roughness: 0.12,
    });
    const nodeGeometry = new THREE.SphereGeometry(0.045, 20, 20);
    const nodes = new THREE.Group();
    for (let index = 0; index < 5; index += 1) {
      const theta = (index / 5) * TAU + 0.38;
      const node = new THREE.Mesh(nodeGeometry, nodeMaterial);
      node.position.set(
        Math.cos(theta) * 1.11,
        Math.sin(theta) * 1.34,
        Math.sin(theta * 2) * 0.18,
      );
      nodes.add(node);
    }
    proceduralFallback.add(nodes);

    const plinthMaterial = new THREE.MeshPhysicalMaterial({
      clearcoat: 0.45,
      color: 0x17131d,
      metalness: 0.6,
      roughness: 0.32,
    });
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(1.28, 1.42, 0.19, 96),
      plinthMaterial,
    );
    plinth.position.y = -1.48;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    scene.add(plinth);

    const plinthRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.33, 0.018, 12, 160),
      orbitMaterial,
    );
    plinthRing.position.y = -1.38;
    plinthRing.rotation.x = Math.PI * 0.5;
    scene.add(plinthRing);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 18),
      new THREE.MeshStandardMaterial({
        color: 0x09080b,
        metalness: 0.15,
        roughness: 0.76,
      }),
    );
    floor.position.y = -1.58;
    floor.rotation.x = -Math.PI * 0.5;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(12, 24, 0x555764, 0x32313b);
    grid.position.y = -1.572;
    const gridMaterials = Array.isArray(grid.material)
      ? grid.material
      : [grid.material];
    for (const material of gridMaterials) {
      material.opacity = 0.1;
      material.transparent = true;
      material.depthWrite = false;
    }
    scene.add(grid);

    const random = seededRandomFactory();
    const particlePositions: number[] = [];
    for (let index = 0; index < 110; index += 1) {
      const theta = random() * TAU;
      const radius = 2 + random() * 2.8;
      particlePositions.push(
        Math.cos(theta) * radius,
        -1.2 + random() * 4.9,
        -1.4 + random() * 2.7,
      );
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(particlePositions, 3),
    );
    const particles = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({
        color: 0xd6b1c6,
        depthWrite: false,
        opacity: 0.32,
        size: 0.018,
        sizeAttenuation: true,
        transparent: true,
      }),
    );
    scene.add(particles);

    let isDisposed = false;
    const modelAbortController = new AbortController();
    const assetBasePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
    const deskChairModelUrl = `${assetBasePath}/models/desk-chair.glb`;
    const deskChairModelBaseUrl = `${assetBasePath}/models/`;
    const loadShowcaseModel = async () => {
      try {
        const response = await fetch(deskChairModelUrl, {
          signal: modelAbortController.signal,
        });
        if (!response.ok) throw new Error(`Desk-chair request failed with ${response.status}`);

        const modelLoader = new GLTFLoader();
        modelLoader.setMeshoptDecoder(MeshoptDecoder);
        const gltf = await modelLoader.parseAsync(
          await response.arrayBuffer(),
          deskChairModelBaseUrl,
        );
        if (isDisposed) {
          disposeObjectResources(gltf.scene);
          return;
        }

        try {
          const chair = gltf.scene;
          chair.rotation.y = -2.52;
          chair.updateMatrixWorld(true);

          const initialBounds = new THREE.Box3().setFromObject(chair);
          const initialSize = initialBounds.getSize(new THREE.Vector3());
          const safeHeight = Math.max(initialSize.y, 0.001);
          const safeFootprint = Math.max(initialSize.x, initialSize.z, 0.001);
          const scale = Math.min(2.62 / safeHeight, 2.3 / safeFootprint);
          if (!Number.isFinite(scale) || scale <= 0) throw new Error("Invalid desk-chair bounds");

          chair.scale.multiplyScalar(scale);
          chair.updateMatrixWorld(true);
          const fittedBounds = new THREE.Box3().setFromObject(chair);
          const fittedCenter = fittedBounds.getCenter(new THREE.Vector3());
          chair.position.x -= fittedCenter.x;
          chair.position.y += -1.465 - fittedBounds.min.y;
          chair.position.z -= fittedCenter.z;

          chair.traverse((object) => {
            if (!(object instanceof THREE.Mesh)) return;
            object.castShadow = true;
            object.receiveShadow = true;
            const meshMaterials = Array.isArray(object.material)
              ? object.material
              : [object.material];
            for (const material of meshMaterials) {
              if (material instanceof THREE.MeshStandardMaterial) {
                material.envMapIntensity = 0.8;
                material.needsUpdate = true;
              }
            }
          });

          showcaseModel.add(chair);
          proceduralFallback.visible = false;
          showcaseModel.visible = true;
          host.dataset.modelState = "ready";
          host.dataset.modelName = "desk-chair";
          host.setAttribute("aria-busy", "false");
          requestDraw();
        } catch {
          disposeObjectResources(gltf.scene);
          proceduralFallback.visible = true;
          showcaseModel.visible = false;
          host.dataset.modelState = "fallback";
          host.setAttribute("aria-busy", "false");
          requestDraw();
        }
      } catch {
        if (isDisposed || modelAbortController.signal.aborted) return;
        proceduralFallback.visible = true;
        showcaseModel.visible = false;
        host.dataset.modelState = "fallback";
        host.setAttribute("aria-busy", "false");
        requestDraw();
      }
    };
    void loadShowcaseModel();

    const pointerTarget = new THREE.Vector2();
    const pointerCurrent = new THREE.Vector2();
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const hero = host.closest<HTMLElement>(".hero");
    const resetButton = host.querySelector<HTMLButtonElement>("[data-scene-reset]");
    const portalStart = new THREE.Color(0x393049);
    const portalEnd = new THREE.Color(0x90c7d0);
    const mobiusStart = new THREE.Color(0x326fa8);
    const mobiusEnd = new THREE.Color(0x95d2cf);
    const coreStart = new THREE.Color(0x75b8c5);
    const coreEnd = new THREE.Color(0xffe3d2);
    const cameraLookAt = new THREE.Vector3();
    const backgroundProbeWorld = new THREE.Vector3(2, -1.572, -1);
    const backgroundProbeNdc = new THREE.Vector3();

    let prefersReducedMotion = motionQuery.matches;
    let animationFrame = 0;
    let elapsed = 0;
    let ambientAngle = 0;
    let lastFrameTime = performance.now();
    let isSceneVisible = true;
    let isDragging = false;
    let activePointerId: number | null = null;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let lastPointerTime = 0;
    let orbitYaw = 0;
    let orbitPitch = 0;
    let yawVelocity = 0;
    let pitchVelocity = 0;
    let isCanvasFullyMasked = false;
    let currentScrollOffset = 0;
    let targetScrollOffset = 0;
    let scrollTravel = Math.max(host.clientHeight, 1);
    let lastInteractionTime = -Infinity;
    let lastStage = "";

    const resize = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (width < 1 || height < 1) return;

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.fov = width < 640 ? 42 : 36;
      camera.updateProjectionMatrix();
    };

    const applyScrollOffset = (offset: number) => {
      currentScrollOffset = THREE.MathUtils.clamp(offset, 0, scrollTravel);
      isCanvasFullyMasked = isSceneScrollFullyMasked(
        currentScrollOffset,
        targetScrollOffset,
        scrollTravel,
      );
      renderer.domElement.style.transform = `translate3d(0, ${currentScrollOffset.toFixed(2)}px, 0)`;
      renderer.domElement.style.visibility = isCanvasFullyMasked ? "hidden" : "visible";
      host.dataset.scrollOffset = currentScrollOffset.toFixed(2);
      host.dataset.scrollProgress = (currentScrollOffset / scrollTravel).toFixed(3);
      host.dataset.sceneMasked = String(isCanvasFullyMasked);
      host.dataset.renderState = isCanvasFullyMasked ? "suspended" : "active";
    };

    const syncScrollTarget = (immediate = false) => {
      if (!hero) return false;
      const heroTop = window.scrollY + hero.getBoundingClientRect().top;
      const state = getSceneScrollState(window.scrollY, heroTop, host.clientHeight);
      scrollTravel = Math.max(host.clientHeight, 1);
      targetScrollOffset = state.offset;

      if (immediate || prefersReducedMotion) {
        applyScrollOffset(targetScrollOffset);
        return false;
      }

      const isMoving = Math.abs(targetScrollOffset - currentScrollOffset) >= 0.1;
      applyScrollOffset(currentScrollOffset);
      return isMoving;
    };

    const updateScrollMotion = (delta: number) => {
      const nextOffset = prefersReducedMotion
        ? targetScrollOffset
        : interpolateSceneScrollOffset(currentScrollOffset, targetScrollOffset, delta);
      const isMoving = Math.abs(targetScrollOffset - nextOffset) >= 0.1;
      applyScrollOffset(isMoving ? nextOffset : targetScrollOffset);
      return isMoving;
    };

    const handleScroll = () => {
      const wasFullyMasked = isCanvasFullyMasked;
      syncScrollTarget();
      if (wasFullyMasked && !isCanvasFullyMasked) lastFrameTime = performance.now();
      requestDraw();
    };

    const updateMaterialState = (progress: number) => {
      portalMaterial.color.lerpColors(portalStart, portalEnd, progress);
      portalMaterial.metalness = THREE.MathUtils.lerp(0.72, 0.18, progress);
      portalMaterial.roughness = THREE.MathUtils.lerp(0.26, 0.11, progress);
      mobiusMaterial.color.lerpColors(mobiusStart, mobiusEnd, progress);
      mobiusMaterial.emissiveIntensity = THREE.MathUtils.lerp(0.2, 0.85, progress);
      mobiusMaterial.metalness = THREE.MathUtils.lerp(0.78, 0.28, progress);
      mobiusMaterial.roughness = THREE.MathUtils.lerp(0.16, 0.06, progress);
      mobiusMaterial.transmission = THREE.MathUtils.lerp(0, 0.42, progress);
      coreMaterial.color.lerpColors(coreStart, coreEnd, progress);
      coreMaterial.transmission = THREE.MathUtils.lerp(0.38, 0.72, progress);
      coreMaterial.emissiveIntensity = THREE.MathUtils.lerp(0.3, 1, progress);
      cyanLight.intensity = THREE.MathUtils.lerp(18, 27, progress);
      renderer.toneMappingExposure = THREE.MathUtils.lerp(1.08, 1.15, progress);

      const stage = progress < 0.34 ? "FORM" : progress < 0.68 ? "STRUCTURE" : "ENERGY";
      if (stage !== lastStage) {
        lastStage = stage;
        host.dataset.sceneStage = stage.toLowerCase();
      }
    };

    const updateScene = (delta: number) => {
      const easing = prefersReducedMotion ? 1 : 1 - Math.exp(-delta * 8);
      pointerCurrent.lerp(pointerTarget, easing);

      if (!isDragging && !prefersReducedMotion) {
        orbitYaw = normalizeOrbitYaw(orbitYaw + yawVelocity * delta);
        const nextPitch = orbitPitch + pitchVelocity * delta;
        orbitPitch = clampOrbitPitch(nextPitch);
        if (orbitPitch !== nextPitch) pitchVelocity = 0;
        const damping = Math.exp(-5.5 * delta);
        yawVelocity *= damping;
        pitchVelocity *= damping;
        if (Math.abs(yawVelocity) < 0.002) yawVelocity = 0;
        if (Math.abs(pitchVelocity) < 0.002) pitchVelocity = 0;
      }

      const secondsSinceInput = (performance.now() - lastInteractionTime) / 1000;
      const ambientStrength = prefersReducedMotion || isDragging
        ? 0
        : THREE.MathUtils.smoothstep(secondsSinceInput, 2.5, 4);
      ambientAngle += delta * 0.035 * ambientStrength;
      sculpture.position.x = 0;
      sculpture.position.y = 0.08;
      const passivePitch = Math.max(
        0,
        -0.045 - pointerCurrent.y * 0.055,
      );
      const cameraOrbitPitch = clampOrbitPitch(orbitPitch + passivePitch);
      sculpture.rotation.x = 0;
      sculpture.rotation.y = 0.42 + orbitYaw + ambientAngle + pointerCurrent.x * 0.075;
      sculpture.rotation.z = 0;

      portal.position.z = -0.58;
      mobius.scale.set(1.04, 1.28, 0.88);
      mobius.rotation.z = -0.12 + (prefersReducedMotion ? 0 : Math.sin(elapsed * 0.43) * 0.025);
      core.position.z = 0;
      orbit.scale.set(1, 1.2, 0.8);
      orbit.rotation.z = prefersReducedMotion ? 0.18 : elapsed * 0.1;
      core.rotation.x = prefersReducedMotion ? 0.14 : elapsed * 0.08;
      core.rotation.y = prefersReducedMotion ? 0.32 : elapsed * 0.13;
      coreWire.rotation.x = prefersReducedMotion ? -0.08 : -elapsed * 0.06;
      coreWire.rotation.y = prefersReducedMotion ? 0.13 : elapsed * 0.1;
      nodes.rotation.z = prefersReducedMotion ? 0 : -elapsed * 0.08;
      particles.rotation.y = prefersReducedMotion ? 0 : elapsed * 0.009;

      cameraLookAt.set(0, 0.04, 0);
      const baseCameraDepth = 5.35;
      const baseCameraLift = 0.2;
      const cameraRadius = Math.hypot(baseCameraDepth, baseCameraLift);
      const cameraElevation = Math.atan2(baseCameraLift, baseCameraDepth) + cameraOrbitPitch;
      const cameraTargetX = pointerCurrent.x * 0.1;
      const cameraTargetY = cameraLookAt.y + Math.sin(cameraElevation) * cameraRadius;
      const cameraTargetZ = cameraLookAt.z + Math.cos(cameraElevation) * cameraRadius;
      camera.position.x += (cameraTargetX - camera.position.x) * easing;
      camera.position.y += (cameraTargetY - camera.position.y) * easing;
      camera.position.z += (cameraTargetZ - camera.position.z) * easing;
      camera.lookAt(cameraLookAt);
      camera.updateMatrixWorld();
      backgroundProbeNdc.copy(backgroundProbeWorld).project(camera);
      host.dataset.orbitYaw = orbitYaw.toFixed(3);
      host.dataset.orbitPitch = orbitPitch.toFixed(3);
      host.dataset.renderedPitch = cameraOrbitPitch.toFixed(3);
      host.dataset.cameraPitch = cameraOrbitPitch.toFixed(3);
      host.dataset.cameraY = camera.position.y.toFixed(3);
      host.dataset.cameraZ = camera.position.z.toFixed(3);
      host.dataset.modelPitch = sculpture.rotation.x.toFixed(3);
      host.dataset.modelYaw = sculpture.rotation.y.toFixed(3);
      host.dataset.cameraElevation = cameraElevation.toFixed(3);
      host.dataset.cameraPositionY = camera.position.y.toFixed(3);
      host.dataset.cameraPositionZ = camera.position.z.toFixed(3);
      host.dataset.modelRotationX = sculpture.rotation.x.toFixed(3);
      host.dataset.modelRotationY = sculpture.rotation.y.toFixed(3);
      host.dataset.backgroundProbeNdcY = backgroundProbeNdc.y.toFixed(3);
      updateMaterialState(0);
    };

    const draw = (time: number) => {
      animationFrame = 0;
      if (document.hidden) return;

      const delta = Math.min((time - lastFrameTime) / 1000, 0.05);
      lastFrameTime = time;
      if (!prefersReducedMotion) elapsed += delta;
      const scrollMotionActive = updateScrollMotion(delta);
      updateScene(delta);
      if (!isCanvasFullyMasked) renderer.render(scene, camera);

      const inertiaActive = Math.abs(yawVelocity) > 0.002 || Math.abs(pitchVelocity) > 0.002;
      if (
        !isCanvasFullyMasked
        && (!prefersReducedMotion || isDragging || inertiaActive || scrollMotionActive)
      ) {
        animationFrame = window.requestAnimationFrame(draw);
      }
    };

    const requestDraw = () => {
      if (
        animationFrame === 0
        && shouldRenderScene(!document.hidden, isSceneVisible, isCanvasFullyMasked)
      ) {
        animationFrame = window.requestAnimationFrame(draw);
      }
    };

    const markInteraction = () => {
      lastInteractionTime = performance.now();
      host.dataset.interacted = "true";
    };

    const resetView = () => {
      orbitYaw = 0;
      orbitPitch = 0;
      yawVelocity = 0;
      pitchVelocity = 0;
      pointerTarget.set(0, 0);
      markInteraction();
      requestDraw();
    };

    const finishDrag = (pointerId: number, releaseCapture = true) => {
      if (!isDragging || activePointerId !== pointerId) return;
      if (releaseCapture && host.hasPointerCapture(pointerId)) host.releasePointerCapture(pointerId);
      isDragging = false;
      activePointerId = null;
      host.dataset.dragging = "false";
      if (prefersReducedMotion) {
        yawVelocity = 0;
        pitchVelocity = 0;
      }
      requestDraw();
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
      if (event.target instanceof Element && event.target.closest("[data-scene-reset]")) return;
      activePointerId = event.pointerId;
      isDragging = true;
      lastPointerX = event.clientX;
      lastPointerY = event.clientY;
      lastPointerTime = event.timeStamp;
      yawVelocity = 0;
      pitchVelocity = 0;
      pointerTarget.set(0, 0);
      host.dataset.dragging = "true";
      host.setPointerCapture(event.pointerId);
      host.focus({ preventScroll: true });
      markInteraction();
      event.preventDefault();
      requestDraw();
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!event.isPrimary) return;
      if (isDragging && activePointerId === event.pointerId) {
        const deltaX = event.clientX - lastPointerX;
        const deltaY = event.clientY - lastPointerY;
        const timeDelta = Math.max((event.timeStamp - lastPointerTime) / 1000, 0.008);
        const yawDelta = deltaX * 0.0065;
        const pitchDelta = -deltaY * 0.0052;
        orbitYaw = normalizeOrbitYaw(orbitYaw + yawDelta);
        const nextPitch = orbitPitch + pitchDelta;
        orbitPitch = clampOrbitPitch(nextPitch);
        yawVelocity = THREE.MathUtils.clamp(yawDelta / timeDelta, -3, 3);
        pitchVelocity = orbitPitch === nextPitch
          ? THREE.MathUtils.clamp(pitchDelta / timeDelta, -2, 2)
          : 0;
        lastPointerX = event.clientX;
        lastPointerY = event.clientY;
        lastPointerTime = event.timeStamp;
        markInteraction();
        event.preventDefault();
        requestDraw();
        return;
      }

      if (prefersReducedMotion) return;
      const bounds = host.getBoundingClientRect();
      if (bounds.width === 0 || bounds.height === 0) return;

      pointerTarget.set(
        THREE.MathUtils.clamp(
          ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
          -1,
          1,
        ),
        THREE.MathUtils.clamp(
          -(((event.clientY - bounds.top) / bounds.height) * 2 - 1),
          -1,
          1,
        ),
      );
    };

    const handlePointerUp = (event: PointerEvent) => finishDrag(event.pointerId);

    const handlePointerCancel = (event: PointerEvent) => {
      yawVelocity = 0;
      pitchVelocity = 0;
      finishDrag(event.pointerId);
    };

    const handleLostPointerCapture = (event: PointerEvent) => finishDrag(event.pointerId, false);

    const handleWindowBlur = () => {
      yawVelocity = 0;
      pitchVelocity = 0;
      if (activePointerId !== null) finishDrag(activePointerId, false);
    };

    const handlePointerLeave = () => {
      if (!isDragging) pointerTarget.set(0, 0);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      const step = event.shiftKey ? 0.28 : 0.14;
      let handled = true;
      switch (event.key) {
        case "ArrowLeft":
          orbitYaw = normalizeOrbitYaw(orbitYaw - step);
          yawVelocity = 0;
          break;
        case "ArrowRight":
          orbitYaw = normalizeOrbitYaw(orbitYaw + step);
          yawVelocity = 0;
          break;
        case "ArrowUp":
          orbitPitch = clampOrbitPitch(orbitPitch + step);
          pitchVelocity = 0;
          break;
        case "ArrowDown":
          orbitPitch = clampOrbitPitch(orbitPitch - step);
          pitchVelocity = 0;
          break;
        case "Home":
        case "r":
        case "R": resetView(); break;
        case "Escape":
          yawVelocity = 0;
          pitchVelocity = 0;
          if (activePointerId !== null) finishDrag(activePointerId);
          break;
        default: handled = false;
      }
      if (!handled) return;
      event.preventDefault();
      markInteraction();
      requestDraw();
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(animationFrame);
        animationFrame = 0;
      } else {
        lastFrameTime = performance.now();
        requestDraw();
      }
    };

    const handleMotionPreference = () => {
      prefersReducedMotion = motionQuery.matches;
      pointerTarget.set(0, 0);
      yawVelocity = 0;
      pitchVelocity = 0;
      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      lastFrameTime = performance.now();
      syncScrollTarget(true);
      requestDraw();
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      syncScrollTarget(true);
      requestDraw();
    });
    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        isSceneVisible = entry.isIntersecting;
        if (!isSceneVisible) {
          syncScrollTarget(true);
          window.cancelAnimationFrame(animationFrame);
          animationFrame = 0;
        } else {
          lastFrameTime = performance.now();
          requestDraw();
        }
      },
      { threshold: 0.01 },
    );
    resizeObserver.observe(host);
    visibilityObserver.observe(host);
    host.addEventListener("pointerdown", handlePointerDown);
    host.addEventListener("pointermove", handlePointerMove, { passive: false });
    host.addEventListener("pointerup", handlePointerUp);
    host.addEventListener("pointercancel", handlePointerCancel);
    host.addEventListener("lostpointercapture", handleLostPointerCapture);
    host.addEventListener("pointerleave", handlePointerLeave, { passive: true });
    host.addEventListener("keydown", handleKeyDown);
    resetButton?.addEventListener("click", resetView);
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerCancel);
    window.addEventListener("blur", handleWindowBlur);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    motionQuery.addEventListener("change", handleMotionPreference);

    resize();
    syncScrollTarget(true);
    updateScene(0);
    requestDraw();

    return () => {
      isDisposed = true;
      modelAbortController.abort();
      window.cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      host.removeEventListener("pointerdown", handlePointerDown);
      host.removeEventListener("pointermove", handlePointerMove);
      host.removeEventListener("pointerup", handlePointerUp);
      host.removeEventListener("pointercancel", handlePointerCancel);
      host.removeEventListener("lostpointercapture", handleLostPointerCapture);
      host.removeEventListener("pointerleave", handlePointerLeave);
      host.removeEventListener("keydown", handleKeyDown);
      resetButton?.removeEventListener("click", resetView);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerCancel);
      window.removeEventListener("blur", handleWindowBlur);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      motionQuery.removeEventListener("change", handleMotionPreference);

      disposeObjectResources(scene);

      renderer.renderLists.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      if (renderer.domElement.parentElement === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={hostRef}
      className={["artifact-scene", className].filter(Boolean).join(" ")}
      role="region"
      tabIndex={0}
      aria-label="Interactive 3D desk chair"
      aria-roledescription="interactive 3D model"
      aria-describedby="artifact-scene-help"
      aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Home R Escape"
      style={{
        background: "#09080b",
        height: "100%",
        minHeight: "420px",
        overflow: "hidden",
        position: "relative",
        width: "100%",
      }}
    >
      <p className="sr-only" id="artifact-scene-help">
        Drag or swipe to turn the desk chair 360 degrees horizontally. Drag upward
        for an overhead view; rotation stops at the horizon and never passes below
        the chair. Scroll the page to slide the whole rendered scene down behind
        its frame; rendering pauses once it is hidden. When focused, use the arrow
        keys to rotate and Home or R to reset the view.
      </p>
      <button className="scene-reset" type="button" data-scene-reset>
        Reset view
      </button>
    </div>
  );
}

export default ArtifactScene;
