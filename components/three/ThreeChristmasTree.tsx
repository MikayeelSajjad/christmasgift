"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { getOptimalPixelRatio } from "@/lib/mobilePerf";
import { createChristmasStarGeometry } from "./starGeometry";

interface ThreeChristmasTreeProps {
  litIndices: number[];
  onTapOrnament: (index: number) => void;
}

const ORNAMENT_SPECS = [
  { x: 0.05, y: 0.92, z: 0.66, color: "#EF4444" },
  { x: -0.78, y: 0.08, z: 0.62, color: "#F59E0B" },
  { x: 0.82, y: -0.1, z: 0.58, color: "#38BDF8" },
  { x: -0.1, y: -0.95, z: 1.06, color: "#EC4899" },
];

export function ThreeChristmasTree({
  litIndices,
  onTapOrnament,
}: ThreeChristmasTreeProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fallbackRef = useRef<SVGSVGElement | null>(null);
  const litRef = useRef<number[]>(litIndices);
  const onTapRef = useRef(onTapOrnament);

  useEffect(() => {
    litRef.current = litIndices;
  }, [litIndices]);

  useEffect(() => {
    onTapRef.current = onTapOrnament;
  }, [onTapOrnament]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 310;

    renderer.setPixelRatio(getOptimalPixelRatio());
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.domElement.style.position = "absolute";
    renderer.domElement.style.inset = "0";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.style.cursor = "grab";
    container.appendChild(renderer.domElement);

    if (fallbackRef.current) {
      fallbackRef.current.style.display = "none";
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.set(0, 0.35, 6.45);
    camera.lookAt(0, 0.05, 0);

    scene.add(new THREE.AmbientLight("#D1FAE5", 0.9));

    const keyLight = new THREE.DirectionalLight("#FFFBEB", 2.3);
    keyLight.position.set(3.5, 5, 4);
    scene.add(keyLight);

    const warmFill = new THREE.PointLight("#F59E0B", 12, 16);
    warmFill.position.set(-3, 1, 3);
    scene.add(warmFill);

    const starPointLight = new THREE.PointLight("#FDE047", 0, 14);
    starPointLight.position.set(0, 2.25, 0.5);
    scene.add(starPointLight);

    const treeGroup = new THREE.Group();
    treeGroup.position.y = -0.1;
    scene.add(treeGroup);

    const disposables: Array<{ dispose: () => void }> = [];

    // Snowy Base Platform
    const baseGeo = new THREE.CylinderGeometry(1.6, 1.75, 0.16, 36);
    const baseMat = new THREE.MeshStandardMaterial({
      color: "#E2E8F0",
      roughness: 0.55,
      metalness: 0.1,
    });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = -2.02;
    treeGroup.add(baseMesh);
    disposables.push(baseGeo, baseMat);

    // Trunk
    const trunkGeo = new THREE.CylinderGeometry(0.24, 0.32, 0.72, 20);
    const trunkMat = new THREE.MeshStandardMaterial({
      color: "#78350F",
      roughness: 0.85,
    });
    const trunkMesh = new THREE.Mesh(trunkGeo, trunkMat);
    trunkMesh.position.y = -1.62;
    treeGroup.add(trunkMesh);
    disposables.push(trunkGeo, trunkMat);

    // Mini 3D Gift Boxes under the Tree
    const miniBoxGeo = new THREE.BoxGeometry(0.36, 0.28, 0.36);
    const miniGiftColors = ["#DC2626", "#F59E0B", "#059669"];
    miniGiftColors.forEach((hex, idx) => {
      const m = new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.35,
        metalness: 0.2,
      });
      disposables.push(m);
      const box = new THREE.Mesh(miniBoxGeo, m);
      const ang = idx * 2.1 + 0.5;
      box.position.set(Math.cos(ang) * 0.92, -1.8, Math.sin(ang) * 0.92);
      box.rotation.y = ang;
      treeGroup.add(box);
    });
    disposables.push(miniBoxGeo);

    // 4 Layered Pine Cone Tiers
    const tiers = [
      { radius: 1.5, height: 1.32, y: -0.92, color: "#0F4D2A" },
      { radius: 1.22, height: 1.2, y: -0.22, color: "#14532D" },
      { radius: 0.94, height: 1.05, y: 0.45, color: "#15803D" },
      { radius: 0.65, height: 0.9, y: 1.08, color: "#16A34A" },
    ];

    tiers.forEach((tier) => {
      const coneGeo = new THREE.ConeGeometry(tier.radius, tier.height, 28);
      const coneMat = new THREE.MeshStandardMaterial({
        color: tier.color,
        roughness: 0.72,
        metalness: 0.08,
      });
      const cone = new THREE.Mesh(coneGeo, coneMat);
      cone.position.y = tier.y;
      treeGroup.add(cone);
      disposables.push(coneGeo, coneMat);
    });

    // Golden Spiral Garland Ribbon
    const spiralPoints: THREE.Vector3[] = [];
    const spiralSteps = 72;
    for (let i = 0; i <= spiralSteps; i++) {
      const p = i / spiralSteps;
      const angle = p * Math.PI * 6.5;
      const y = -1.35 + p * 2.7;
      const r = (1 - p * 0.82) * 1.48;
      spiralPoints.push(
        new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r)
      );
    }
    const spiralCurve = new THREE.CatmullRomCurve3(spiralPoints);
    const garlandGeo = new THREE.TubeGeometry(spiralCurve, 90, 0.032, 8, false);
    const garlandMat = new THREE.MeshStandardMaterial({
      color: "#FBBF24",
      emissive: "#B45309",
      emissiveIntensity: 0.35,
      metalness: 0.88,
      roughness: 0.18,
    });
    const garlandMesh = new THREE.Mesh(garlandGeo, garlandMat);
    treeGroup.add(garlandMesh);
    disposables.push(garlandGeo, garlandMat);

    // 22 Twinkling 3D Fairy Bulbs Along the Spiral
    const fairyGeo = new THREE.SphereGeometry(0.055, 10, 10);
    const fairyPalette = ["#FDE047", "#EF4444", "#FFFBEB", "#34D399"];
    const fairyLights: Array<{
      mat: THREE.MeshStandardMaterial;
      phase: number;
    }> = [];
    disposables.push(fairyGeo);

    for (let i = 0; i < 22; i++) {
      const p = (i + 0.5) / 22;
      const pt = spiralCurve.getPoint(p);
      const hex = fairyPalette[i % fairyPalette.length];
      const mat = new THREE.MeshStandardMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: 0.8,
        roughness: 0.2,
      });
      disposables.push(mat);
      const bulb = new THREE.Mesh(fairyGeo, mat);
      bulb.position.copy(pt).multiplyScalar(1.03);
      bulb.position.y = pt.y;
      treeGroup.add(bulb);
      fairyLights.push({ mat, phase: i * 0.7 });
    }

    // Swirling Golden Stardust Helix Around Tree
    const dustCount = 48;
    const dustPositions = new Float32Array(dustCount * 3);
    const dustPhases = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
      const ang = (i / dustCount) * Math.PI * 4;
      const r = 1.65 + (i % 3) * 0.18;
      dustPositions[i * 3] = Math.cos(ang) * r;
      dustPositions[i * 3 + 1] = -1.7 + (i / dustCount) * 3.6;
      dustPositions[i * 3 + 2] = Math.sin(ang) * r;
      dustPhases[i] = ang;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(dustPositions, 3)
    );
    const dustMat = new THREE.PointsMaterial({
      color: "#FDE68A",
      size: 0.08,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    treeGroup.add(dustPoints);
    disposables.push(dustGeo, dustMat);

    // Top 3D Beveled Golden Star
    const starGeo = createChristmasStarGeometry(0.38, 0.16, 5, 0.11);
    const starMat = new THREE.MeshStandardMaterial({
      color: "#64748B",
      emissive: "#F59E0B",
      emissiveIntensity: 0,
      metalness: 0.88,
      roughness: 0.18,
    });
    const topStar = new THREE.Mesh(starGeo, starMat);
    topStar.position.y = 1.78;
    treeGroup.add(topStar);
    disposables.push(starGeo, starMat);

    // 4 Interactive 3D Ornaments + Generous Hit Targets
    const ornamentGeo = new THREE.SphereGeometry(0.195, 24, 24);
    const capGeo = new THREE.CylinderGeometry(0.055, 0.065, 0.08, 12);
    const hitGeo = new THREE.SphereGeometry(0.4, 12, 12);
    const hitMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const capMat = new THREE.MeshStandardMaterial({
      color: "#FDE68A",
      metalness: 0.9,
      roughness: 0.2,
    });
    disposables.push(ornamentGeo, capGeo, hitGeo, hitMat, capMat);

    const ornamentEntries: Array<{
      index: number;
      mesh: THREE.Mesh;
      mat: THREE.MeshStandardMaterial;
      haloMesh: THREE.Mesh;
      haloMat: THREE.MeshBasicMaterial;
      hitMesh: THREE.Mesh;
      light: THREE.PointLight;
      colorHex: string;
    }> = [];

    const haloGeo = new THREE.RingGeometry(0.24, 0.29, 24);
    disposables.push(haloGeo);

    ORNAMENT_SPECS.forEach((spec, idx) => {
      const mat = new THREE.MeshStandardMaterial({
        color: "#475569",
        emissive: spec.color,
        emissiveIntensity: 0.14,
        metalness: 0.76,
        roughness: 0.16,
      });
      const mesh = new THREE.Mesh(ornamentGeo, mat);
      mesh.position.set(spec.x, spec.y, spec.z);

      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.set(0, 0.2, 0);
      mesh.add(cap);

      const haloMat = new THREE.MeshBasicMaterial({
        color: spec.color,
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
      });
      const haloMesh = new THREE.Mesh(haloGeo, haloMat);
      haloMesh.position.copy(mesh.position);
      haloMesh.lookAt(camera.position);

      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.position.copy(mesh.position);
      hitMesh.userData = { ornamentIndex: idx };

      const light = new THREE.PointLight(spec.color, 0, 3.4);
      light.position.copy(mesh.position);

      treeGroup.add(mesh);
      treeGroup.add(haloMesh);
      treeGroup.add(hitMesh);
      treeGroup.add(light);
      disposables.push(mat, haloMat);

      ornamentEntries.push({
        index: idx,
        mesh,
        mat,
        haloMesh,
        haloMat,
        hitMesh,
        light,
        colorHex: spec.color,
      });
    });

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const canvasEl = renderer.domElement;

    let isDown = false;
    let startX = 0;
    let startY = 0;
    let prevX = 0;
    let dragDist = 0;
    let spinVel = 0.005;

    const onPointerDown = (e: PointerEvent) => {
      isDown = true;
      startX = e.clientX;
      startY = e.clientY;
      prevX = e.clientX;
      dragDist = 0;
      canvasEl.style.cursor = "grabbing";
      if (e.pointerType !== "touch") {
        canvasEl.setPointerCapture?.(e.pointerId);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDown) return;
      const dx = e.clientX - prevX;
      prevX = e.clientX;
      dragDist = Math.hypot(e.clientX - startX, e.clientY - startY);
      spinVel = dx * 0.013;
      treeGroup.rotation.y += spinVel;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDown) return;
      isDown = false;
      canvasEl.style.cursor = "grab";

      if (dragDist < 12) {
        const rect = canvasEl.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(
          ornamentEntries.map((o) => o.hitMesh),
          false
        );
        if (hits.length > 0) {
          const idx = hits[0].object.userData.ornamentIndex;
          if (typeof idx === "number") {
            onTapRef.current(idx);
          }
        }
      }
    };

    canvasEl.addEventListener("pointerdown", onPointerDown);
    canvasEl.addEventListener("pointermove", onPointerMove);
    canvasEl.addEventListener("pointerup", onPointerUp);
    canvasEl.addEventListener("pointercancel", onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      if (!renderer || !container) return;
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 310;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let isHidden = false;
    const onVisibilityChange = () => {
      isHidden = document.visibilityState === "hidden";
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    let rafId = 0;
    let t = 0;
    const unlitColor = new THREE.Color("#475569");
    const litStarColor = new THREE.Color("#FDE047");
    const unlitStarColor = new THREE.Color("#64748B");

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (isHidden) return;
      t += 0.02;

      if (!isDown) {
        treeGroup.rotation.y += spinVel;
        const targetSpin = Math.cos(t * 0.45) * 0.0045;
        spinVel += (targetSpin - spinVel) * 0.04;
      }

      const activeSet = litRef.current;
      const allLit = activeSet.length === 4;

      // Twinkle all 22 fairy bulbs
      for (const f of fairyLights) {
        f.mat.emissiveIntensity =
          (allLit ? 1.15 : 0.65) + Math.sin(t * 3.5 + f.phase) * 0.45;
      }

      // Spin & lift swirling stardust
      dustPoints.rotation.y = t * (allLit ? 0.65 : 0.3);
      dustMat.opacity = allLit ? 0.95 : 0.65;

      for (const entry of ornamentEntries) {
        const isLit = activeSet.includes(entry.index);
        const targetColor = isLit ? new THREE.Color(entry.colorHex) : unlitColor;
        entry.mat.color.lerp(targetColor, 0.14);
        entry.mat.emissiveIntensity +=
          ((isLit ? 1.15 : 0.15 + Math.sin(t * 3.4 + entry.index) * 0.08) -
            entry.mat.emissiveIntensity) *
          0.14;
        entry.light.intensity += ((isLit ? 5.6 : 0) - entry.light.intensity) * 0.14;
        const targetScale = isLit
          ? 1.2 + Math.sin(t * 4 + entry.index) * 0.04
          : 1 + Math.sin(t * 2.6 + entry.index) * 0.06;
        entry.mesh.scale.setScalar(targetScale);

        entry.haloMesh.lookAt(camera.position);
        const haloPulse = 1 + Math.sin(t * 3.5 + entry.index) * 0.18;
        entry.haloMesh.scale.setScalar(isLit ? 1.35 : haloPulse);
        entry.haloMat.opacity = isLit
          ? 0.22
          : 0.45 + Math.sin(t * 3.5 + entry.index) * 0.25;
      }

      starMat.color.lerp(allLit ? litStarColor : unlitStarColor, 0.12);
      starMat.emissiveIntensity +=
        ((allLit ? 1.35 : 0.05) - starMat.emissiveIntensity) * 0.12;
      starPointLight.intensity +=
        ((allLit ? 20 : 0) - starPointLight.intensity) * 0.12;
      topStar.rotation.y += allLit ? 0.04 : 0.01;
      topStar.scale.setScalar(allLit ? 1.2 + Math.sin(t * 4.5) * 0.06 : 1);

      renderer?.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      canvasEl.removeEventListener("pointerdown", onPointerDown);
      canvasEl.removeEventListener("pointermove", onPointerMove);
      canvasEl.removeEventListener("pointerup", onPointerUp);
      canvasEl.removeEventListener("pointercancel", onPointerUp);
      disposables.forEach((d) => d.dispose());
      if (renderer) {
        renderer.dispose();
        renderer.domElement.remove();
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative h-[255px] w-full max-w-[330px] touch-pan-y select-none sm:h-[300px]"
      aria-label="Interactive 3D Christmas Tree — drag to rotate and tap ornaments"
    >
      <svg
        ref={fallbackRef}
        viewBox="0 0 300 300"
        className="h-full w-full"
        aria-hidden="true"
      >
        <rect x="136" y="246" width="28" height="34" rx="4" fill="#78350F" />
        <polygon points="150,115 52,250 248,250" fill="#14532D" />
        <polygon points="150,74 70,185 230,185" fill="#15803D" />
        <polygon points="150,36 90,126 210,126" fill="#16A34A" />
        <polygon
          points="150,14 156,28 170,29 159,39 163,52 150,45 137,52 141,39 130,29 144,28"
          fill={litIndices.length === 4 ? "#FDE047" : "#64748B"}
        />
      </svg>
    </div>
  );
}
