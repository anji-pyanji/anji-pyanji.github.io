"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export type ArtifactSceneProps = {
  className?: string;
};

const TAU = Math.PI * 2;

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

export function ArtifactScene({ className }: ArtifactSceneProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030814);
    scene.fog = new THREE.FogExp2(0x030814, 0.095);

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
      touchAction: "pan-y",
      width: "100%",
    });
    host.appendChild(renderer.domElement);

    const haloMaterial = new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      fragmentShader: `
        varying vec2 vUv;

        void main() {
          vec2 centered = (vUv - 0.5) * vec2(1.0, 1.22);
          float distanceFromCenter = length(centered);
          float innerGlow = smoothstep(0.62, 0.02, distanceFromCenter);
          float outerGlow = smoothstep(0.82, 0.18, distanceFromCenter);
          vec3 color = mix(vec3(0.01, 0.07, 0.18), vec3(0.02, 0.38, 0.82), innerGlow);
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

    const hemisphereLight = new THREE.HemisphereLight(0x8edaff, 0x02040c, 1.65);
    scene.add(hemisphereLight);

    const keyLight = new THREE.DirectionalLight(0xd8f5ff, 3.5);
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

    const cyanLight = new THREE.PointLight(0x2ed8ff, 24, 9, 2);
    cyanLight.position.set(-2.4, 0.5, 2.2);
    scene.add(cyanLight);

    const blueLight = new THREE.PointLight(0x1b55ff, 20, 8, 2);
    blueLight.position.set(2.1, -0.6, 1.4);
    scene.add(blueLight);

    const sculpture = new THREE.Group();
    sculpture.position.y = 0.08;
    scene.add(sculpture);

    const portalMaterial = new THREE.MeshPhysicalMaterial({
      clearcoat: 0.86,
      clearcoatRoughness: 0.2,
      color: 0x12345b,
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
    sculpture.add(portal);

    const mobiusMaterial = new THREE.MeshPhysicalMaterial({
      clearcoat: 1,
      clearcoatRoughness: 0.1,
      color: 0x197cf0,
      emissive: 0x031b40,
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
    sculpture.add(mobius);

    const coreMaterial = new THREE.MeshPhysicalMaterial({
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      color: 0x68cfff,
      emissive: 0x063b88,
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
    sculpture.add(core);

    const coreWire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.56, 2),
      new THREE.MeshBasicMaterial({
        color: 0x80e6ff,
        opacity: 0.15,
        transparent: true,
        wireframe: true,
      }),
    );
    coreWire.scale.copy(core.scale).multiplyScalar(1.03);
    sculpture.add(coreWire);

    const orbitMaterial = new THREE.MeshStandardMaterial({
      color: 0x6edfff,
      emissive: 0x168dd1,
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
    sculpture.add(orbit);

    const nodeMaterial = new THREE.MeshStandardMaterial({
      color: 0xc7f5ff,
      emissive: 0x2bb8ff,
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
    sculpture.add(nodes);

    const plinthMaterial = new THREE.MeshPhysicalMaterial({
      clearcoat: 0.45,
      color: 0x07182c,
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
        color: 0x030914,
        metalness: 0.15,
        roughness: 0.76,
      }),
    );
    floor.position.y = -1.58;
    floor.rotation.x = -Math.PI * 0.5;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(12, 24, 0x238bd1, 0x16527f);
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
        color: 0x69ccff,
        depthWrite: false,
        opacity: 0.32,
        size: 0.018,
        sizeAttenuation: true,
        transparent: true,
      }),
    );
    scene.add(particles);

    const pointerTarget = new THREE.Vector2();
    const pointerCurrent = new THREE.Vector2();
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReducedMotion = motionQuery.matches;
    let animationFrame = 0;
    let elapsed = 0;
    let lastFrameTime = performance.now();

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

    const updateScene = (delta: number) => {
      if (prefersReducedMotion) {
        pointerCurrent.set(0, 0);
        sculpture.position.y = 0.08;
        sculpture.rotation.set(-0.045, 0.42, 0.018);
        mobius.rotation.z = -0.12;
        orbit.rotation.z = 0.18;
        core.rotation.set(0.14, 0.32, -0.08);
        camera.position.set(0, 0.24, 5.35);
      } else {
        const easing = 1 - Math.exp(-delta * 6.5);
        pointerCurrent.lerp(pointerTarget, easing);

        sculpture.position.y = 0.08 + Math.sin(elapsed * 0.6) * 0.035;
        sculpture.rotation.x = -0.045 - pointerCurrent.y * 0.11;
        sculpture.rotation.y = 0.42 + elapsed * 0.095 + pointerCurrent.x * 0.27;
        sculpture.rotation.z = 0.018 + pointerCurrent.x * 0.035;
        mobius.rotation.z = -0.12 + Math.sin(elapsed * 0.43) * 0.035;
        orbit.rotation.z = elapsed * 0.16;
        core.rotation.x = elapsed * 0.11;
        core.rotation.y = elapsed * 0.18;
        coreWire.rotation.x = -elapsed * 0.08;
        coreWire.rotation.y = elapsed * 0.13;
        nodes.rotation.z = -elapsed * 0.12;
        particles.rotation.y = elapsed * 0.012;

        camera.position.x += (pointerCurrent.x * 0.16 - camera.position.x) * easing;
        camera.position.y +=
          (0.24 - pointerCurrent.y * 0.1 - camera.position.y) * easing;
      }

      camera.lookAt(0, 0.04, 0);
    };

    const draw = (time: number) => {
      animationFrame = 0;
      if (document.hidden) return;

      const delta = prefersReducedMotion
        ? 0
        : Math.min((time - lastFrameTime) / 1000, 0.05);
      lastFrameTime = time;
      elapsed += delta;
      updateScene(delta);
      renderer.render(scene, camera);

      if (!prefersReducedMotion) {
        animationFrame = window.requestAnimationFrame(draw);
      }
    };

    const requestDraw = () => {
      if (animationFrame === 0 && !document.hidden) {
        animationFrame = window.requestAnimationFrame(draw);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (prefersReducedMotion || !event.isPrimary) return;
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

    const handlePointerLeave = () => {
      pointerTarget.set(0, 0);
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
      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      lastFrameTime = performance.now();
      requestDraw();
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (prefersReducedMotion) requestDraw();
    });
    resizeObserver.observe(host);
    host.addEventListener("pointermove", handlePointerMove, { passive: true });
    host.addEventListener("pointerleave", handlePointerLeave, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);
    motionQuery.addEventListener("change", handleMotionPreference);

    resize();
    updateScene(0);
    requestDraw();

    return () => {
      window.cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      host.removeEventListener("pointermove", handlePointerMove);
      host.removeEventListener("pointerleave", handlePointerLeave);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      motionQuery.removeEventListener("change", handleMotionPreference);

      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
          geometries.add(object.geometry);
          const objectMaterials = Array.isArray(object.material)
            ? object.material
            : [object.material];
          for (const material of objectMaterials) materials.add(material);
        }
      });
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());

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
      className={className}
      role="img"
      aria-label="Interactive blue-metal 3D sculpture within an architectural portal, representing Angelina Pyankova's visualization and product-design practice."
      style={{
        background: "#030814",
        height: "100%",
        minHeight: "420px",
        overflow: "hidden",
        position: "relative",
        width: "100%",
      }}
    />
  );
}

export default ArtifactScene;
