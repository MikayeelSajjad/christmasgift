"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { createChristmasStarGeometry } from "./starGeometry";

interface ThreeWreathProps {
  visitorName: string;
}

export function ThreeWreath({ visitorName }: ThreeWreathProps) {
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

    const width = container.clientWidth || 168;
    const height = container.clientHeight || 168;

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
    camera.position.set(0, 0.1, 5.2);

    scene.add(new THREE.AmbientLight("#D1FAE5", 0.95));

    const keyLight = new THREE.PointLight("#FDE68A", 28, 20);
    keyLight.position.set(3, 3.5, 4);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight("#F59E0B", 16, 18);
    rimLight.position.set(-3, -2, 3);
    scene.add(rimLight);

    const wreathGroup = new THREE.Group();
    scene.add(wreathGroup);

    const disposables: Array<{ dispose: () => void }> = [];

    // Main 3D Pine Torus Wreath
    const mainTorusGeo = new THREE.TorusGeometry(1.18, 0.3, 18, 48);
    const mainTorusMat = new THREE.MeshStandardMaterial({
      color: "#14532D",
      roughness: 0.78,
      metalness: 0.08,
    });
    const mainTorus = new THREE.Mesh(mainTorusGeo, mainTorusMat);
    wreathGroup.add(mainTorus);
    disposables.push(mainTorusGeo, mainTorusMat);

    // Secondary Emerald Accent Pine Ring
    const innerTorusGeo = new THREE.TorusGeometry(1.16, 0.2, 14, 40);
    const innerTorusMat = new THREE.MeshStandardMaterial({
      color: "#16A34A",
      roughness: 0.72,
      metalness: 0.1,
    });
    const innerTorus = new THREE.Mesh(innerTorusGeo, innerTorusMat);
    innerTorus.position.z = 0.08;
    wreathGroup.add(innerTorus);
    disposables.push(innerTorusGeo, innerTorusMat);

    // Golden Ribbon Spiral Around Wreath
    const ribbonPoints: THREE.Vector3[] = [];
    for (let i = 0; i <= 80; i++) {
      const u = (i / 80) * Math.PI * 2;
      const v = u * 8;
      const R = 1.18;
      const r = 0.32;
      ribbonPoints.push(
        new THREE.Vector3(
          (R + r * Math.cos(v)) * Math.cos(u),
          (R + r * Math.cos(v)) * Math.sin(u),
          r * Math.sin(v)
        )
      );
    }
    const ribbonCurve = new THREE.CatmullRomCurve3(ribbonPoints, true);
    const ribbonGeo = new THREE.TubeGeometry(ribbonCurve, 120, 0.032, 8, true);
    const goldMat = new THREE.MeshStandardMaterial({
      color: "#FBBF24",
      emissive: "#B45309",
      emissiveIntensity: 0.35,
      metalness: 0.9,
      roughness: 0.16,
    });
    const ribbonMesh = new THREE.Mesh(ribbonGeo, goldMat);
    wreathGroup.add(ribbonMesh);
    disposables.push(ribbonGeo, goldMat);

    // 8 Glossy Baubles Around the Wreath
    const baubleGeo = new THREE.SphereGeometry(0.14, 18, 18);
    const baublePalette = ["#EF4444", "#FDE047", "#DC2626", "#F59E0B"];
    disposables.push(baubleGeo);

    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + 0.2;
      const hex = baublePalette[i % baublePalette.length];
      const mat = new THREE.MeshStandardMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: 0.38,
        metalness: 0.72,
        roughness: 0.18,
      });
      disposables.push(mat);
      const bauble = new THREE.Mesh(baubleGeo, mat);
      bauble.position.set(Math.cos(ang) * 1.18, Math.sin(ang) * 1.18, 0.27);
      wreathGroup.add(bauble);
    }

    // Crimson 3D Bow at Bottom of Wreath
    const bowLoopGeo = new THREE.TorusGeometry(0.24, 0.075, 12, 24);
    const crimsonMat = new THREE.MeshStandardMaterial({
      color: "#DC2626",
      emissive: "#7F1D1D",
      emissiveIntensity: 0.25,
      roughness: 0.3,
      metalness: 0.2,
    });
    const bowLeft = new THREE.Mesh(bowLoopGeo, crimsonMat);
    bowLeft.position.set(-0.22, -1.24, 0.28);
    bowLeft.rotation.z = 0.4;
    const bowRight = new THREE.Mesh(bowLoopGeo, crimsonMat);
    bowRight.position.set(0.22, -1.24, 0.28);
    bowRight.rotation.z = -0.4;
    const bowCenterGeo = new THREE.SphereGeometry(0.11, 14, 14);
    const bowCenter = new THREE.Mesh(bowCenterGeo, goldMat);
    bowCenter.position.set(0, -1.24, 0.34);
    wreathGroup.add(bowLeft, bowRight, bowCenter);
    disposables.push(bowLoopGeo, crimsonMat, bowCenterGeo);

    // Spinning 3D Golden Star Suspended in Center
    const starGeo = createChristmasStarGeometry(0.58, 0.24, 5, 0.14);
    const starMat = new THREE.MeshStandardMaterial({
      color: "#FDE047",
      emissive: "#F59E0B",
      emissiveIntensity: 0.6,
      metalness: 0.9,
      roughness: 0.15,
    });
    const centerStar = new THREE.Mesh(starGeo, starMat);
    centerStar.position.z = 0.08;
    wreathGroup.add(centerStar);
    disposables.push(starGeo, starMat);

    // Drag to tilt interaction
    const canvasEl = renderer.domElement;
    let isDown = false;
    let prevX = 0;
    let prevY = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDown = true;
      prevX = e.clientX;
      prevY = e.clientY;
      canvasEl.style.cursor = "grabbing";
      canvasEl.setPointerCapture?.(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDown) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      wreathGroup.rotation.y += dx * 0.012;
      wreathGroup.rotation.x = Math.max(
        -0.5,
        Math.min(0.5, wreathGroup.rotation.x + dy * 0.01)
      );
    };
    const onPointerUp = () => {
      isDown = false;
      canvasEl.style.cursor = "grab";
    };

    canvasEl.addEventListener("pointerdown", onPointerDown);
    canvasEl.addEventListener("pointermove", onPointerMove);
    canvasEl.addEventListener("pointerup", onPointerUp);
    canvasEl.addEventListener("pointercancel", onPointerUp);

    let rafId = 0;
    let t = 0;

    const animate = () => {
      t += 0.02;
      if (!isDown) {
        wreathGroup.rotation.y +=
          (Math.sin(t * 0.75) * 0.35 - wreathGroup.rotation.y) * 0.04;
        wreathGroup.rotation.x +=
          (Math.cos(t * 0.6) * 0.12 - wreathGroup.rotation.x) * 0.04;
      }

      wreathGroup.position.y = Math.sin(t * 1.4) * 0.07;
      centerStar.rotation.y = t * 1.25;
      centerStar.scale.setScalar(1 + Math.sin(t * 2.5) * 0.06);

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
      disposables.forEach((d) => d.dispose());
      if (renderer) {
        renderer.dispose();
        renderer.domElement.remove();
      }
    };
  }, []);

  return (
    <div className="relative mx-auto mt-1 flex flex-col items-center">
      <div
        ref={containerRef}
        className="relative h-40 w-40 touch-none select-none"
        aria-label={`3D Christmas Pine Wreath and Golden Star for ${visitorName}`}
      >
        <svg
          ref={fallbackRef}
          viewBox="0 0 180 175"
          className="h-full w-full transition-opacity duration-300"
          aria-hidden="true"
        >
          <circle
            cx="90"
            cy="84"
            r="52"
            fill="none"
            stroke="#16A34A"
            strokeWidth="20"
          />
          <path
            d="M90 46 L96 76 L126 84 L96 92 L90 122 L84 92 L54 84 L84 76 Z"
            fill="#FDE047"
          />
        </svg>
      </div>
      <div className="-mt-2 rounded-full border border-amber-300/60 bg-gradient-to-r from-[#FFFBEB] via-[#FEF3C7] to-[#FFFBEB] px-4 py-0.5 text-xs font-bold tracking-wide text-red-900 shadow-[0_6px_18px_rgba(0,0,0,0.45)]">
        {visitorName.slice(0, 14)}
      </div>
    </div>
  );
}
