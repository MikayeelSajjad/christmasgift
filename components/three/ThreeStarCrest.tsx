"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { getOptimalPixelRatio } from "@/lib/mobilePerf";
import { createChristmasStarGeometry } from "./starGeometry";

export function ThreeStarCrest() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fallbackRef = useRef<SVGSVGElement | null>(null);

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

    const width = container.clientWidth || 184;
    const height = container.clientHeight || 184;

    renderer.setPixelRatio(getOptimalPixelRatio());
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    renderer.domElement.style.position = "absolute";
    renderer.domElement.style.inset = "0";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.cursor = "grab";
    container.appendChild(renderer.domElement);

    if (fallbackRef.current) {
      fallbackRef.current.style.opacity = "0";
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.set(0, 0.15, 5.6);

    const ambient = new THREE.AmbientLight("#FFFBEB", 0.95);
    scene.add(ambient);

    const keyLight = new THREE.PointLight("#FDE68A", 32, 20);
    keyLight.position.set(3, 3.5, 4.5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight("#F59E0B", 20, 20);
    rimLight.position.set(-3.2, -1.8, 2.5);
    scene.add(rimLight);

    const crimsonFill = new THREE.PointLight("#EF4444", 12, 15);
    crimsonFill.position.set(0, -3.2, 2);
    scene.add(crimsonFill);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const disposables: Array<{ dispose: () => void }> = [];

    // Primary 3D Golden Star
    const starGeo = createChristmasStarGeometry(1.18, 0.44, 5, 0.26);
    const starMat = new THREE.MeshStandardMaterial({
      color: "#FBBF24",
      emissive: "#B45309",
      emissiveIntensity: 0.4,
      metalness: 0.9,
      roughness: 0.16,
    });
    const starMesh = new THREE.Mesh(starGeo, starMat);
    rootGroup.add(starMesh);
    disposables.push(starGeo, starMat);

    // Secondary slender 4-point sparkle cross behind star
    const subStarGeo = createChristmasStarGeometry(1.42, 0.18, 4, 0.12);
    const subStarMat = new THREE.MeshStandardMaterial({
      color: "#FEF08A",
      emissive: "#F59E0B",
      emissiveIntensity: 0.55,
      metalness: 0.85,
      roughness: 0.18,
    });
    const subStarMesh = new THREE.Mesh(subStarGeo, subStarMat);
    subStarMesh.position.z = -0.18;
    subStarMesh.rotation.z = Math.PI / 4;
    rootGroup.add(subStarMesh);
    disposables.push(subStarGeo, subStarMat);

    // Dual + Third Counter-Rotating Celestial 3D Astrolabe Rings
    const ringGeo = new THREE.TorusGeometry(1.56, 0.042, 16, 72);
    const innerRingGeo = new THREE.TorusGeometry(1.82, 0.025, 14, 72);
    const thirdRingGeo = new THREE.TorusGeometry(1.36, 0.018, 12, 64);
    const ringMat = new THREE.MeshStandardMaterial({
      color: "#FDE68A",
      emissive: "#D97706",
      emissiveIntensity: 0.45,
      metalness: 0.92,
      roughness: 0.14,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = 0.45;
    const outerRingMesh = new THREE.Mesh(innerRingGeo, ringMat);
    outerRingMesh.rotation.y = 0.65;
    outerRingMesh.rotation.x = -0.5;
    const thirdRingMesh = new THREE.Mesh(thirdRingGeo, ringMat);
    thirdRingMesh.rotation.y = -0.7;
    thirdRingMesh.rotation.x = 0.7;
    rootGroup.add(ringMesh, outerRingMesh, thirdRingMesh);
    disposables.push(ringGeo, innerRingGeo, thirdRingGeo, ringMat);

    // Glowing Crystal Core Sphere inside Star Center
    const coreGeo = new THREE.SphereGeometry(0.24, 18, 18);
    const coreMat = new THREE.MeshStandardMaterial({
      color: "#FFFBEB",
      emissive: "#FDE047",
      emissiveIntensity: 1.15,
      metalness: 0.2,
      roughness: 0.1,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    rootGroup.add(coreMesh);
    disposables.push(coreGeo, coreMat);

    // Orbiting Fairy-Light Spheres & Faceted Gem Diamonds
    const orbGroup = new THREE.Group();
    rootGroup.add(orbGroup);
    const orbPalette = ["#FDE047", "#EF4444", "#10B981", "#F59E0B", "#FFFBEB", "#EF4444"];
    const orbGeo = new THREE.SphereGeometry(0.085, 16, 16);
    const gemGeo = new THREE.OctahedronGeometry(0.11, 0);
    disposables.push(orbGeo, gemGeo);

    orbPalette.forEach((hex, idx) => {
      const mat = new THREE.MeshStandardMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: 0.95,
        metalness: 0.4,
        roughness: 0.18,
      });
      disposables.push(mat);
      const mesh = new THREE.Mesh(idx % 2 === 0 ? gemGeo : orbGeo, mat);
      const angle = (idx / orbPalette.length) * Math.PI * 2;
      mesh.position.set(
        Math.cos(angle) * 1.68,
        Math.sin(angle) * 1.68,
        Math.sin(angle * 2) * 0.42
      );
      orbGroup.add(mesh);
    });

    // Drag to spin interaction
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let velY = 0.011;
    let velX = 0;

    const canvasEl = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      canvasEl.style.cursor = "grabbing";
      if (e.pointerType !== "touch") {
        canvasEl.setPointerCapture?.(e.pointerId);
      }
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      velY = dx * 0.014;
      velX = e.pointerType === "touch" ? 0 : dy * 0.009;
      rootGroup.rotation.y += velY;
      rootGroup.rotation.x = Math.max(
        -0.6,
        Math.min(0.6, rootGroup.rotation.x + velX)
      );
    };
    const onPointerUp = () => {
      isDragging = false;
      canvasEl.style.cursor = "grab";
    };

    const resizeObserver = new ResizeObserver(() => {
      if (!renderer || !container) return;
      const w = container.clientWidth || 176;
      const h = container.clientHeight || 176;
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

    canvasEl.addEventListener("pointerdown", onPointerDown);
    canvasEl.addEventListener("pointermove", onPointerMove);
    canvasEl.addEventListener("pointerup", onPointerUp);
    canvasEl.addEventListener("pointercancel", onPointerUp);

    let rafId = 0;
    let t = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (isHidden) return;
      t += 0.02;
      if (!isDragging) {
        rootGroup.rotation.y += velY;
        velY += (0.011 - velY) * 0.04;
        rootGroup.rotation.x +=
          (Math.sin(t * 0.8) * 0.16 - rootGroup.rotation.x) * 0.04;
      }

      rootGroup.position.y = Math.sin(t * 1.6) * 0.12;
      orbGroup.rotation.z = t * 0.55;
      orbGroup.rotation.x = Math.sin(t * 0.7) * 0.28;
      ringMesh.rotation.y = t * 0.5;
      outerRingMesh.rotation.z = -t * 0.38;
      thirdRingMesh.rotation.x = t * 0.42;
      coreMesh.scale.setScalar(1 + Math.sin(t * 3.2) * 0.12);
      subStarMesh.rotation.z = Math.PI / 4 + Math.sin(t * 0.9) * 0.18;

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
      className="relative mb-1.5 h-36 w-36 touch-pan-y select-none sm:mb-2 sm:h-44 sm:w-44"
      aria-label="Interactive 3D Golden Christmas Star"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-full blur-2xl opacity-50 animate-pulse"
        style={{
          background:
            "radial-gradient(circle, var(--xmas-accent) 0%, transparent 70%)",
        }}
      />

      <svg
        ref={fallbackRef}
        viewBox="0 0 180 180"
        className="relative h-full w-full drop-shadow-[0_14px_28px_rgba(0,0,0,0.45)] transition-opacity duration-300"
        aria-hidden="true"
      >
        <circle
          cx="90"
          cy="90"
          r="64"
          fill="#0A1914"
          stroke="#F59E0B"
          strokeWidth="3"
        />
        <path
          d="M90 30 L96 76 L142 84 L96 92 L90 144 L84 92 L38 84 L84 76 Z"
          fill="#FBBF24"
        />
      </svg>
    </div>
  );
}
