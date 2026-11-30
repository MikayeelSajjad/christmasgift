"use client";

import { useEffect, useRef } from "react";

interface StarParticle {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  opacity: number;
  phase: number;
  isStar: boolean;
  warm: boolean;
}

interface SnowfallCanvasProps {
  intensity?: number;
}

export function SnowfallCanvas({ intensity = 55 }: SnowfallCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const clamped = Math.max(0, Math.min(100, intensity));
    if (clamped === 0) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const particleCount = Math.round(16 + (clamped / 100) * 60);
    let animationId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      width = parent ? parent.clientWidth : window.innerWidth;
      height = parent ? parent.clientHeight : window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const particles: StarParticle[] = Array.from(
      { length: particleCount },
      (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 1.1 + Math.random() * 2.4,
        speedY: 0.28 + Math.random() * (0.55 + (clamped / 100) * 0.5),
        speedX: (Math.random() - 0.5) * 0.22,
        opacity: 0.3 + Math.random() * 0.6,
        phase: Math.random() * Math.PI * 2,
        isStar: idx % 4 === 0,
        warm: idx % 3 !== 0,
      })
    );

    let tick = 0;
    const drawFourPointStar = (
      x: number,
      y: number,
      r: number,
      alpha: number
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.9);
      ctx.quadraticCurveTo(0, 0, r * 1.9, 0);
      ctx.quadraticCurveTo(0, 0, 0, r * 1.9);
      ctx.quadraticCurveTo(0, 0, -r * 1.9, 0);
      ctx.quadraticCurveTo(0, 0, 0, -r * 1.9);
      ctx.fillStyle = `rgba(253, 224, 71, ${alpha})`;
      ctx.fill();
      ctx.restore();
    };

    const render = () => {
      tick += 0.018;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(tick + p.phase) * 0.2;

        if (p.y > height + 8) {
          p.y = -8;
          p.x = Math.random() * width;
        }
        if (p.x > width + 8) p.x = -8;
        if (p.x < -8) p.x = width + 8;

        const twinkleAlpha = Math.max(
          0.15,
          Math.min(0.95, p.opacity * (0.7 + 0.3 * Math.sin(tick * 2 + p.phase)))
        );

        if (p.isStar) {
          drawFourPointStar(p.x, p.y, p.size * 1.25, twinkleAlpha);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = p.warm
            ? `rgba(253, 230, 138, ${twinkleAlpha})`
            : `rgba(255, 250, 240, ${twinkleAlpha * 0.85})`;
          ctx.fill();
        }
      }

      animationId = requestAnimationFrame(render);
    };

    animationId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, [intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 h-full w-full"
    />
  );
}
