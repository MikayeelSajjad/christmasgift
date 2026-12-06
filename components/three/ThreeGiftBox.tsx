"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { getOptimalPixelRatio } from "@/lib/mobilePerf";
import { createChristmasStarGeometry } from "./starGeometry";

interface ThreeGiftBoxProps {
  unwrapped: boolean;
  onTapGift: () => void;
  ariaLabel: string;
}

export function ThreeGiftBox({
  unwrapped,
  onTapGift,
  ariaLabel,
}: ThreeGiftBoxProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fallbackRef = useRef<SVGSVGElement | null>(null);
  const unwrappedRef = useRef(unwrapped);
  const onTapRef = useRef(onTapGift);

  useEffect(() => {
    unwrappedRef.current = unwrapped;
  }, [unwrapped]);

  useEffect(() => {
    onTapRef.current = onTapGift;
  }, [onTapGift]);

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

    const width = container.clientWidth || 240;
    const height = container.clientHeight || 240;

    renderer.setPixelRatio(getOptimalPixelRatio());
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    renderer.domElement.style.position = "absolute";
    renderer.domElement.style.inset = "0";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.style.cursor = "pointer";
    container.appendChild(renderer.domElement);

    if (fallbackRef.current) {
      fallbackRef.current.style.display = "none";
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.set(0, 1.15, 5.4);
    camera.lookAt(0, 0.05, 0);

    scene.add(new THREE.AmbientLight("#FFFBEB", 0.95));

    const keyLight = new THREE.PointLight("#FDE68A", 32, 20);
    keyLight.position.set(3, 4, 4);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight("#F59E0B", 18, 18);
    rimLight.position.set(-3.5, 1.5, 2.5);
    scene.add(rimLight);

    const innerGlow = new THREE.PointLight("#FDE047", 0, 12);
    innerGlow.position.set(0, 0.7, 0);
    scene.add(innerGlow);

    const giftGroup = new THREE.Group();
    scene.add(giftGroup);

    const disposables: Array<{ dispose: () => void }> = [];

    const crimsonMat = new THREE.MeshStandardMaterial({
      color: "#DC2626",
      roughness: 0.28,
      metalness: 0.18,
    });
    const lidCrimsonMat = new THREE.MeshStandardMaterial({
      color: "#EF4444",
      roughness: 0.25,
      metalness: 0.2,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: "#FBBF24",
      emissive: "#B45309",
      emissiveIntensity: 0.3,
      metalness: 0.9,
      roughness: 0.16,
    });
    disposables.push(crimsonMat, lidCrimsonMat, goldMat);

    // Ground Glow Ring Beneath Gift Box
    const auraGeo = new THREE.RingGeometry(1.15, 1.55, 48);
    const auraMat = new THREE.MeshBasicMaterial({
      color: "#F59E0B",
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
    });
    const auraRing = new THREE.Mesh(auraGeo, auraMat);
    auraRing.rotation.x = -Math.PI / 2;
    auraRing.position.y = -0.95;
    scene.add(auraRing);
    disposables.push(auraGeo, auraMat);

    // Gift Base Cube
    const baseGroup = new THREE.Group();
    giftGroup.add(baseGroup);

    const boxGeo = new THREE.BoxGeometry(1.75, 1.35, 1.75);
    const boxMesh = new THREE.Mesh(boxGeo, crimsonMat);
    boxMesh.position.y = -0.18;
    baseGroup.add(boxMesh);
    disposables.push(boxGeo);

    const ribbonXGeo = new THREE.BoxGeometry(1.81, 1.37, 0.28);
    const ribbonZGeo = new THREE.BoxGeometry(0.28, 1.37, 1.81);
    const ribbonX = new THREE.Mesh(ribbonXGeo, goldMat);
    const ribbonZ = new THREE.Mesh(ribbonZGeo, goldMat);
    ribbonX.position.y = -0.18;
    ribbonZ.position.y = -0.18;
    baseGroup.add(ribbonX, ribbonZ);
    disposables.push(ribbonXGeo, ribbonZGeo);

    // Gift Lid + Gold Bow Group
    const lidGroup = new THREE.Group();
    lidGroup.position.y = 0.62;
    giftGroup.add(lidGroup);

    const lidGeo = new THREE.BoxGeometry(1.94, 0.34, 1.94);
    lidGroup.add(new THREE.Mesh(lidGeo, lidCrimsonMat));
    disposables.push(lidGeo);

    const lidRibXGeo = new THREE.BoxGeometry(1.98, 0.37, 0.3);
    const lidRibZGeo = new THREE.BoxGeometry(0.3, 0.37, 1.98);
    lidGroup.add(new THREE.Mesh(lidRibXGeo, goldMat));
    lidGroup.add(new THREE.Mesh(lidRibZGeo, goldMat));
    disposables.push(lidRibXGeo, lidRibZGeo);

    const bowLoopGeo = new THREE.TorusGeometry(0.28, 0.085, 14, 28);
    const bowCenterGeo = new THREE.SphereGeometry(0.14, 16, 16);
    disposables.push(bowLoopGeo, bowCenterGeo);

    [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2].forEach((ang) => {
      const loop = new THREE.Mesh(bowLoopGeo, goldMat);
      loop.position.set(Math.cos(ang) * 0.26, 0.32, Math.sin(ang) * 0.26);
      loop.rotation.y = -ang;
      loop.rotation.x = 0.55;
      lidGroup.add(loop);
    });
    const bowCenter = new THREE.Mesh(bowCenterGeo, goldMat);
    bowCenter.position.y = 0.28;
    lidGroup.add(bowCenter);

    // Orbiting 3D Mini Golden Stars Around the Gift Box
    const orbitGroup = new THREE.Group();
    scene.add(orbitGroup);
    const miniStarGeo = createChristmasStarGeometry(0.16, 0.07, 5, 0.05);
    const miniStarMat = new THREE.MeshStandardMaterial({
      color: "#FDE047",
      emissive: "#F59E0B",
      emissiveIntensity: 0.75,
      metalness: 0.9,
      roughness: 0.15,
    });
    disposables.push(miniStarGeo, miniStarMat);

    const orbitStars: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(miniStarGeo, miniStarMat);
      const ang = (i / 6) * Math.PI * 2;
      m.position.set(
        Math.cos(ang) * 1.75,
        Math.sin(ang * 2) * 0.45,
        Math.sin(ang) * 1.75
      );
      orbitGroup.add(m);
      orbitStars.push(m);
    }

    // Volumetric Golden Light Beam Shooting Upward When Box Opens
    const beamGeo = new THREE.ConeGeometry(1.35, 3.2, 28, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: "#FDE047",
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const lightBeam = new THREE.Mesh(beamGeo, beamMat);
    lightBeam.position.y = 1.65;
    lightBeam.rotation.x = Math.PI;
    scene.add(lightBeam);
    disposables.push(beamGeo, beamMat);

    // Multi-Color 3D Spark Burst Particles Released When Unwrapping
    const sparkCount = 88;
    const sparkPos = new Float32Array(sparkCount * 3);
    const sparkColors = new Float32Array(sparkCount * 3);
    const sparkVel: Array<{ vx: number; vy: number; vz: number }> = [];
    const burstPalette = [
      new THREE.Color("#FDE047"),
      new THREE.Color("#EF4444"),
      new THREE.Color("#10B981"),
      new THREE.Color("#FFFFFF"),
    ];

    for (let i = 0; i < sparkCount; i++) {
      sparkPos[i * 3] = 0;
      sparkPos[i * 3 + 1] = 0.4;
      sparkPos[i * 3 + 2] = 0;
      const theta = Math.random() * Math.PI * 2;
      const speed = 0.045 + Math.random() * 0.095;
      sparkVel.push({
        vx: Math.cos(theta) * speed,
        vy: 0.07 + Math.random() * 0.13,
        vz: Math.sin(theta) * speed,
      });
      const c = burstPalette[i % burstPalette.length];
      sparkColors[i * 3] = c.r;
      sparkColors[i * 3 + 1] = c.g;
      sparkColors[i * 3 + 2] = c.b;
    }
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
    sparkGeo.setAttribute("color", new THREE.BufferAttribute(sparkColors, 3));
    const sparkMat = new THREE.PointsMaterial({
      size: 0.16,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
    scene.add(sparkPoints);
    disposables.push(sparkGeo, sparkMat);

    const canvasEl = renderer.domElement;
    let isDown = false;
    let startX = 0;
    let startY = 0;
    let prevX = 0;
    let dragDist = 0;
    let spinVel = 0.012;

    const onPointerDown = (e: PointerEvent) => {
      isDown = true;
      startX = e.clientX;
      startY = e.clientY;
      prevX = e.clientX;
      dragDist = 0;
      if (e.pointerType !== "touch") {
        canvasEl.setPointerCapture?.(e.pointerId);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDown) return;
      const dx = e.clientX - prevX;
      prevX = e.clientX;
      dragDist = Math.hypot(e.clientX - startX, e.clientY - startY);
      spinVel = dx * 0.015;
      giftGroup.rotation.y += spinVel;
    };

    const onPointerUp = () => {
      if (!isDown) return;
      isDown = false;
      if (dragDist < 12) {
        onTapRef.current();
      }
    };

    canvasEl.addEventListener("pointerdown", onPointerDown);
    canvasEl.addEventListener("pointermove", onPointerMove);
    canvasEl.addEventListener("pointerup", onPointerUp);
    canvasEl.addEventListener("pointercancel", onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      if (!renderer || !container) return;
      const w = container.clientWidth || 224;
      const h = container.clientHeight || 224;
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
    let openAnim = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (isHidden) return;
      t += 0.022;

      if (!isDown) {
        giftGroup.rotation.y += spinVel;
        spinVel += (0.012 - spinVel) * 0.04;
      }

      orbitGroup.rotation.y = -t * 0.7;
      for (const s of orbitStars) {
        s.rotation.y += 0.04;
      }
      auraRing.scale.setScalar(1 + Math.sin(t * 2.5) * 0.08);

      if (unwrappedRef.current) {
        openAnim = Math.min(1, openAnim + 0.055);
        lidGroup.position.y = 0.62 + openAnim * 2.35;
        lidGroup.position.z = -openAnim * 1.25;
        lidGroup.rotation.x = -openAnim * 0.95;
        lidGroup.rotation.z = openAnim * 0.45;
        innerGlow.intensity = 32 * openAnim;
        beamMat.opacity = 0.36 * openAnim;
        lightBeam.rotation.y += 0.04;

        sparkMat.opacity = Math.max(0, 1 - openAnim * 0.65);
        const attr = sparkGeo.getAttribute("position") as THREE.BufferAttribute;
        const arr = attr.array as Float32Array;
        for (let i = 0; i < sparkCount; i++) {
          arr[i * 3] += sparkVel[i].vx;
          arr[i * 3 + 1] += sparkVel[i].vy;
          arr[i * 3 + 2] += sparkVel[i].vz;
        }
        attr.needsUpdate = true;
      } else {
        giftGroup.position.y = Math.abs(Math.sin(t * 2.3)) * 0.16;
        giftGroup.rotation.z = Math.sin(t * 1.8) * 0.045;
      }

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
      role="button"
      tabIndex={0}
      aria-label={ariaLabel}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onTapGift();
        }
      }}
      className="relative h-48 w-48 touch-pan-y select-none focus:outline-none sm:h-56 sm:w-56"
    >
      <svg
        ref={fallbackRef}
        viewBox="0 0 200 200"
        onClick={onTapGift}
        className="h-full w-full cursor-pointer"
        aria-hidden="true"
      >
        <rect x="38" y="86" width="124" height="90" rx="10" fill="#B91C1C" />
        <rect x="30" y="58" width="140" height="28" rx="8" fill="#DC2626" />
        <rect x="90" y="58" width="20" height="118" fill="#F59E0B" />
        <rect x="38" y="122" width="124" height="16" fill="#F59E0B" />
        <circle cx="100" cy="54" r="11" fill="#FDE047" />
      </svg>
    </div>
  );
}
