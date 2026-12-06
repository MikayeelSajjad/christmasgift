"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import {
  getOptimalPixelRatio,
  isCompactMobileViewport,
} from "@/lib/mobilePerf";
import { createChristmasStarGeometry } from "./three/starGeometry";

interface ThreeBackdropProps {
  intensity?: number;
}

function createSparkleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.28, "rgba(253, 230, 138, 0.92)");
    grad.addColorStop(0.65, "rgba(245, 158, 11, 0.3)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function ThreeBackdrop({ intensity = 55 }: ThreeBackdropProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const clamped = Math.max(0, Math.min(100, intensity));
    if (clamped === 0) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
    } catch {
      return;
    }

    const width = container.clientWidth || 430;
    const height = container.clientHeight || 800;
    const isMobile = isCompactMobileViewport();

    renderer.setPixelRatio(getOptimalPixelRatio());
    renderer.setSize(width, height);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);
    camera.position.z = 18;

    scene.add(new THREE.AmbientLight("#FEF3C7", 0.95));
    const starLight = new THREE.PointLight("#F59E0B", 22, 42);
    starLight.position.set(4, 6, 12);
    scene.add(starLight);

    const emeraldRim = new THREE.PointLight("#10B981", 12, 35);
    emeraldRim.position.set(-6, -5, 8);
    scene.add(emeraldRim);

    // 1. Multi-depth twinkling golden stardust points (tuned for 60fps mobile)
    const densityScale = isMobile ? 0.65 : 1;
    const count = Math.round((110 + (clamped / 100) * 260) * densityScale);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const speeds = new Float32Array(count);

    const gold = new THREE.Color("#FDE68A");
    const amber = new THREE.Color("#F59E0B");
    const cream = new THREE.Color("#FFFBEB");

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 25;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 30;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 18;
      speeds[i] = 0.015 + Math.random() * (0.03 + (clamped / 100) * 0.028);

      const paletteColor = i % 3 === 0 ? gold : i % 3 === 1 ? amber : cream;
      colors[i * 3] = paletteColor.r;
      colors[i * 3 + 1] = paletteColor.g;
      colors[i * 3 + 2] = paletteColor.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const texture = createSparkleTexture();
    const material = new THREE.PointsMaterial({
      size: 0.48,
      map: texture,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    // 2. Floating spinning 3D golden mini-stars + crystal octahedron gems
    const shapeCount = Math.max(6, Math.round((clamped / 100) * 18));
    const miniStarGeo = createChristmasStarGeometry(0.24, 0.1, 5, 0.06);
    const crystalGeo = new THREE.OctahedronGeometry(0.18, 0);

    const miniStarMat = new THREE.MeshStandardMaterial({
      color: "#FDE047",
      emissive: "#F59E0B",
      emissiveIntensity: 0.6,
      metalness: 0.88,
      roughness: 0.18,
    });
    const crystalMat = new THREE.MeshStandardMaterial({
      color: "#FFFBEB",
      emissive: "#FDE68A",
      emissiveIntensity: 0.4,
      metalness: 0.65,
      roughness: 0.12,
      transparent: true,
      opacity: 0.85,
    });

    const floatingShapes: Array<{
      mesh: THREE.Mesh;
      speedY: number;
      rotSpeedX: number;
      rotSpeedY: number;
      phase: number;
    }> = [];

    for (let i = 0; i < shapeCount; i++) {
      const isStar = i % 2 === 0;
      const mesh = new THREE.Mesh(
        isStar ? miniStarGeo : crystalGeo,
        isStar ? miniStarMat : crystalMat
      );
      mesh.position.set(
        (Math.random() - 0.5) * 18,
        (Math.random() - 0.5) * 26,
        -1.5 - Math.random() * 10
      );
      scene.add(mesh);
      floatingShapes.push({
        mesh,
        speedY: 0.014 + Math.random() * 0.022,
        rotSpeedX: (Math.random() - 0.5) * 0.03,
        rotSpeedY: 0.018 + Math.random() * 0.03,
        phase: Math.random() * Math.PI * 2,
      });
    }

    let targetCamX = 0;
    let targetCamY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      targetCamX = nx * 2.1;
      targetCamY = -ny * 1.5;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    let isHidden = false;
    const onVisibilityChange = () => {
      isHidden = document.visibilityState === "hidden";
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const resizeObserver = new ResizeObserver(() => {
      if (!renderer || !container) return;
      const w = container.clientWidth || 430;
      const h = container.clientHeight || 800;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let rafId = 0;
    let elapsed = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (isHidden) return;
      elapsed += 0.018;
      const posAttr = geometry.getAttribute(
        "position"
      ) as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;

      for (let i = 0; i < count; i++) {
        arr[i * 3 + 1] -= speeds[i];
        arr[i * 3] += Math.sin(elapsed + i * 0.4) * 0.005;

        if (arr[i * 3 + 1] < -15) {
          arr[i * 3 + 1] = 15;
          arr[i * 3] = (Math.random() - 0.5) * 25;
        }
      }
      posAttr.needsUpdate = true;

      for (const s of floatingShapes) {
        s.mesh.position.y -= s.speedY;
        s.mesh.position.x += Math.sin(elapsed + s.phase) * 0.01;
        s.mesh.rotation.x += s.rotSpeedX;
        s.mesh.rotation.y += s.rotSpeedY;
        if (s.mesh.position.y < -14) {
          s.mesh.position.y = 14;
          s.mesh.position.x = (Math.random() - 0.5) * 18;
        }
      }

      points.rotation.y = Math.sin(elapsed * 0.2) * 0.12;
      camera.position.x += (targetCamX - camera.position.x) * 0.05;
      camera.position.y += (targetCamY - camera.position.y) * 0.05;
      camera.lookAt(0, 0, 0);

      renderer?.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pointermove", handlePointerMove);
      geometry.dispose();
      material.dispose();
      texture.dispose();
      miniStarGeo.dispose();
      crystalGeo.dispose();
      miniStarMat.dispose();
      crystalMat.dispose();
      if (renderer) {
        renderer.dispose();
        renderer.domElement.remove();
      }
    };
  }, [intensity]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 h-full w-full"
    />
  );
}
