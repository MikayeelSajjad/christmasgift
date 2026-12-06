"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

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

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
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
    camera.position.set(0, 1.05, 5.2);
    camera.lookAt(0, 0.05, 0);

    scene.add(new THREE.AmbientLight("#FFFBEB", 0.9));

    const keyLight = new THREE.PointLight("#FDE68A", 28, 20);
    keyLight.position.set(3, 4, 4);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight("#F59E0B", 16, 18);
    rimLight.position.set(-3.5, 1.5, 2.5);
    scene.add(rimLight);

    const innerGlow = new THREE.PointLight("#FDE047", 0, 10);
    innerGlow.position.set(0, 0.7, 0);
    scene.add(innerGlow);

    const giftGroup = new THREE.Group();
    scene.add(giftGroup);

    const disposables: Array<{ dispose: () => void }> = [];

    const crimsonMat = new THREE.MeshStandardMaterial({
      color: "#DC2626",
      roughness: 0.32,
      metalness: 0.15,
    });
    const lidCrimsonMat = new THREE.MeshStandardMaterial({
      color: "#EF4444",
      roughness: 0.28,
      metalness: 0.18,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: "#FBBF24",
      emissive: "#B45309",
      emissiveIntensity: 0.25,
      metalness: 0.88,
      roughness: 0.18,
    });
    disposables.push(crimsonMat, lidCrimsonMat, goldMat);

    // Gift Base Cube
    const baseGroup = new THREE.Group();
    giftGroup.add(baseGroup);

    const boxGeo = new THREE.BoxGeometry(1.75, 1.35, 1.75);
    const boxMesh = new THREE.Mesh(boxGeo, crimsonMat);
    boxMesh.position.y = -0.18;
    baseGroup.add(boxMesh);
    disposables.push(boxGeo);

    // Cross Gold Ribbons on Base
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
    const lidMesh = new THREE.Mesh(lidGeo, lidCrimsonMat);
    lidGroup.add(lidMesh);
    disposables.push(lidGeo);

    const lidRibXGeo = new THREE.BoxGeometry(1.98, 0.37, 0.3);
    const lidRibZGeo = new THREE.BoxGeometry(0.3, 0.37, 1.98);
    lidGroup.add(new THREE.Mesh(lidRibXGeo, goldMat));
    lidGroup.add(new THREE.Mesh(lidRibZGeo, goldMat));
    disposables.push(lidRibXGeo, lidRibZGeo);

    // Sculpted 3D Bow Loops on Top of Lid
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

    // Pointer Interaction (Drag to rotate OR tap to unwrap)
    const canvasEl = renderer.domElement;
    let isDown = false;
    let startX = 0;
    let startY = 0;
    let prevX = 0;
    let dragDist = 0;
    let spinVel = 0.01;

    const onPointerDown = (e: PointerEvent) => {
      isDown = true;
      startX = e.clientX;
      startY = e.clientY;
      prevX = e.clientX;
      dragDist = 0;
      canvasEl.setPointerCapture?.(e.pointerId);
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

    let rafId = 0;
    let t = 0;
    let openAnim = 0;

    const animate = () => {
      t += 0.02;

      if (!isDown) {
        giftGroup.rotation.y += spinVel;
        spinVel += (0.01 - spinVel) * 0.04;
      }

      if (unwrappedRef.current) {
        openAnim = Math.min(1, openAnim + 0.055);
        lidGroup.position.y = 0.62 + openAnim * 2.1;
        lidGroup.position.z = -openAnim * 1.1;
        lidGroup.rotation.x = -openAnim * 0.85;
        lidGroup.rotation.z = openAnim * 0.35;
        innerGlow.intensity = 22 * openAnim;
      } else {
        giftGroup.position.y = Math.abs(Math.sin(t * 2.2)) * 0.14;
        giftGroup.rotation.z = Math.sin(t * 1.8) * 0.04;
      }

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
      className="relative h-56 w-56 touch-none select-none focus:outline-none"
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
