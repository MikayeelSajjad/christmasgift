import type * as THREE from "three";

/**
 * Returns a GPU-friendly pixel ratio for crisp rendering at 60fps on mobile.
 */
export function getOptimalPixelRatio(): number {
  if (typeof window === "undefined") return 1;
  const isCompact = window.innerWidth < 640;
  return Math.min(window.devicePixelRatio || 1, isCompact ? 1.5 : 2);
}

/**
 * Checks if the device is a narrow mobile viewport.
 */
export function isCompactMobileViewport(): boolean {
  if (typeof window === "undefined") return false;
  return window.innerWidth < 640;
}

/**
 * Subscribes a WebGL animation loop to `document.visibilitychange` so hidden
 * tabs pause rendering and resume smoothly when visible again.
 */
export function attachVisibilityPause(
  renderer: THREE.WebGLRenderer,
  onVisibilityChange: (paused: boolean) => void
): () => void {
  const handler = () => {
    const hidden = document.visibilityState === "hidden";
    onVisibilityChange(hidden);
    if (hidden) {
      renderer.setAnimationLoop(null);
    }
  };
  document.addEventListener("visibilitychange", handler);
  return () => document.removeEventListener("visibilitychange", handler);
}
