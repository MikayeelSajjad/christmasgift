"use client";

const BULB_PALETTE = [
  { color: "#F59E0B", glow: "rgba(245, 158, 11, 0.85)" },
  { color: "#EF4444", glow: "rgba(239, 68, 68, 0.85)" },
  { color: "#10B981", glow: "rgba(16, 185, 129, 0.85)" },
  { color: "#FDE68A", glow: "rgba(253, 230, 138, 0.9)" },
];

const BULB_POSITIONS = [
  { x: 24, y: 18 },
  { x: 64, y: 24 },
  { x: 106, y: 27 },
  { x: 148, y: 24 },
  { x: 190, y: 17 },
  { x: 232, y: 23 },
  { x: 274, y: 27 },
  { x: 316, y: 24 },
  { x: 358, y: 18 },
  { x: 400, y: 22 },
];

export function StringLights() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 right-0 z-20 h-12 overflow-hidden"
    >
      <svg
        viewBox="0 0 430 44"
        fill="none"
        className="h-full w-full"
        preserveAspectRatio="none"
      >
        <path
          d="M-6 8 Q 95 34, 190 15 T 390 17 T 436 10"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1.6"
          fill="none"
        />
        {BULB_POSITIONS.map((pos, idx) => {
          const palette = BULB_PALETTE[idx % BULB_PALETTE.length];
          return (
            <g key={pos.x}>
              <rect
                x={pos.x - 2.5}
                y={pos.y - 3}
                width="5"
                height="4"
                rx="1"
                fill="#334155"
              />
              <ellipse
                cx={pos.x}
                cy={pos.y + 5}
                rx="4.2"
                ry="6.2"
                fill={palette.color}
                className="animate-twinkle"
                style={{
                  transformOrigin: `${pos.x}px ${pos.y + 5}px`,
                  animationDelay: `${(idx % 4) * 0.45}s`,
                  filter: `drop-shadow(0 0 6px ${palette.glow})`,
                }}
              />
              <ellipse
                cx={pos.x - 1.1}
                cy={pos.y + 3.4}
                rx="1.2"
                ry="2"
                fill="rgba(255,255,255,0.65)"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
