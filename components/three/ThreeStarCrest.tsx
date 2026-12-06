"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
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

    const width = container.clientWidth || 176;
    const height = container.clientHeight || 176;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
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
    camera.position.set(0, 0.15, 5.4);

    // Warm studio lighting for metallic gold reflections
    const ambient = new THREE.AmbientLight("#FFFBEB", 0.9);
    scene.add(ambient);

    const keyLight = new THREE.PointLight("#FDE68A", 28, 20);
    keyLight.position.set(3, 3.5, 4.5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight("#F59E0B", 18, 20);
    rimLight.position.set(-3.2, -1.8, 2.5);
    scene.add(rimLight);

    const crimsonFill = new THREE.PointLight("#EF4444", 10, 15);
    crimsonFill.position.set(0, -3.2, 2);
    scene.add(crimsonFill);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Primary 3D Golden Star
    const starGeo = createChristmasStarGeometry(1.18, 0.44, 5, 0.24);
    const starMat = new THREE.MeshStandardMaterial({
      color: "#FBBF24",
      emissive: "#B45309",
      emissiveIntensity: 0.35,
      metalness: 0.88,
      roughness: 0.18,
    });
    const starMesh = new THREE.Mesh(starGeo, starMat);
    rootGroup.add(starMesh);

    // Secondary slender 4-point sparkle cross behind star
    const subStarGeo = createChristmasStarGeometry(1.38, 0.18, 4, 0.1);
    const subStarMat = new THREE.MeshStandardMaterial({
      color: "#FEF08A",
      emissive: "#F59E0B",
      emissiveIntensity: 0.45,
      metalness: 0.82,
      roughness: 0.2,
    });
    const subStarMesh = new THREE.Mesh(subStarGeo, subStarMat);
    subStarMesh.position.z = -0.18;
    subStarMesh.rotation.z = Math.PI / 4;
    rootGroup.add(subStarMesh);

    // Outer Halo Ring
    const ringGeo = new THREE.TorusGeometry(1.58, 0.045, 16, 72);
    const ringMat = new THREE.MeshStandardMaterial({
      color: "#FDE68A",
      emissive: "#D97706",
      emissiveIntensity: 0.35,
      metalness: 0.9,
      roughness: 0.15,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = 0.25;
    rootGroup.add(ringMesh);

    // Orbiting Fairy-Light Spheres
    const orbGroup = new THREE.Group();
    rootGroup.add(orbGroup);
    const orbPalette = ["#FDE047", "#EF4444", "#10B981", "#F59E0B", "#FFFBEB", "#EF4444"];
    const orbGeo = new THREE.SphereGeometry(0.085, 16, 16);
    const orbMaterials: THREE.MeshStandardMaterial[] = [];

    orbPalette.forEach((hex, idx) => {
      const mat = new THREE.MeshStandardMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: 0.85,
        metalness: 0.3,
        roughness: 0.2,
      });
      orbMaterials.push(mat);
      const orb = new THREE.Mesh(orbGeo, mat);
      const angle = (idx / orbPalette.length) * Math.PI * 2;
      orb.position.set(
        Math.cos(angle) * 1.62,
        Math.sin(angle) * 1.62,
        Math.sin(angle * 2) * 0.28
      );
      orbGroup.add(orb);
    });

    // Drag to spin interaction
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let velY = 0.008;
    let velX = 0;

    const canvasEl = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      canvasEl.style.cursor = "grabbing";
      canvasEl.setPointerCapture?.(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      velY = dx * 0.012;
      velX = dy * 0.008;
      rootGroup.rotation.y += velY;
      rootGroup.rotation.x = Math.max(
        -0.55,
        Math.min(0.55, rootGroup.rotation.x + velX)
      );
    };
    const onPointerUp = () => {
      isDragging = false;
      canvasEl.style.cursor = "grab";
    };

    canvasEl.addEventListener("pointerdown", onPointerDown);
    canvasEl.addEventListener("pointermove", onPointerMove);
    canvasEl.addEventListener("pointerup", onPointerUp);
    canvasEl.addEventListener("pointercancel", onPointerUp);

    let rafId = 0;
    let t = 0;

    const animate = () => {
      t += 0.018;
      if (!isDragging) {
        rootGroup.rotation.y += velY;
        velY += (0.009 - velY) * 0.04;
        rootGroup.rotation.x += (Math.sin(t * 0.7) * 0.12 - rootGroup.rotation.x) * 0.04;
      }

      rootGroup.position.y = Math.sin(t * 1.4) * 0.1;
      orbGroup.rotation.z = t * 0.35;
      ringMesh.rotation.y = Math.sin(t * 0.6) * 0.2;

      renderer?.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      canvasEl.removeEventListener("pointerdown", onPointerDown);
      canvasEl.removeEventListener("pointermove", onPointerMove);
      canvasEl.removeEventListener("pointerup", onPointerUp);
      canvasEl.removeEventListener("pointercancel", onPointerUp);
      starGeo.dispose();
      starMat.dispose();
      subStarGeo.dispose();
      subStarMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      orbGeo.dispose();
      orbMaterials.forEach((m) => m.dispose());
      if (renderer) {
        renderer.dispose();
        renderer.domElement.remove();
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative mb-3 h-44 w-44 touch-none select-none"
      aria-label="Interactive 3D Golden Christmas Star"
    >
      {/* Ambient Gold Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-full blur-2xl opacity-45"
        style={{
          background:
            "radial-gradient(circle, var(--xmas-accent) 0%, transparent 70%)",
        }}
      />

      {/* Fallback SVG hidden automatically once WebGL renders */}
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
