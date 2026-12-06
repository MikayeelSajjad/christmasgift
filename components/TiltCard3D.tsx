"use client";

import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { useRef, type PointerEvent, type ReactNode } from "react";

interface TiltCard3DProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  disabled?: boolean;
}

export function TiltCard3D({
  children,
  className = "",
  maxTilt = 8,
  disabled = false,
}: TiltCard3DProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawGlowX = useMotionValue(50);
  const rawGlowY = useMotionValue(50);

  const rotateX = useSpring(rawRotateX, { stiffness: 220, damping: 22 });
  const rotateY = useSpring(rawRotateY, { stiffness: 220, damping: 22 });
  const glowX = useSpring(rawGlowX, { stiffness: 200, damping: 26 });
  const glowY = useSpring(rawGlowY, { stiffness: 200, damping: 26 });

  const sheenBackground = useMotionTemplate`radial-gradient(circle at ${glowX}% ${glowY}%, rgba(253, 230, 138, 0.16), transparent 58%)`;

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (disabled || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

    rawRotateX.set((0.5 - py) * maxTilt * 2);
    rawRotateY.set((px - 0.5) * maxTilt * 2);
    rawGlowX.set(px * 100);
    rawGlowY.set(py * 100);
  };

  const handlePointerLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawGlowX.set(50);
    rawGlowY.set(50);
  };

  return (
    <div className="perspective-1200 w-full">
      <motion.div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerLeave}
        onPointerCancel={handlePointerLeave}
        onPointerLeave={handlePointerLeave}
        style={{
          rotateX: disabled ? 0 : rotateX,
          rotateY: disabled ? 0 : rotateY,
          transformStyle: "preserve-3d",
        }}
        className={`relative w-full will-change-transform ${className}`}
      >
        {/* Dynamic specular light sheen */}
        {!disabled && (
          <motion.div
            aria-hidden="true"
            style={{ background: sheenBackground }}
            className="pointer-events-none absolute inset-0 z-20 rounded-[inherit]"
          />
        )}
        {children}
      </motion.div>
    </div>
  );
}
