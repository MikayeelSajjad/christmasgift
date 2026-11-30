"use client";

const FAIRY_BULBS = [
  { color: "#FDE68A", glow: "rgba(253, 230, 138, 0.92)" },
  { color: "#F59E0B", glow: "rgba(245, 158, 11, 0.9)" },
  { color: "#FEF3C7", glow: "rgba(254, 243, 199, 0.92)" },
  { color: "#EF4444", glow: "rgba(239, 68, 68, 0.85)" },
  { color: "#FBBF24", glow: "rgba(251, 191, 36, 0.92)" },
  { color: "#34D399", glow: "rgba(52, 211, 153, 0.85)" },
];

const BULB_POSITIONS = [
  { x: 22, y: 18 },
  { x: 58, y: 24 },
  { x: 94, y: 27 },
  { x: 130, y: 24 },
  { x: 166, y: 18 },
  { x: 202, y: 19 },
  { x: 238, y: 24 },
  { x: 274, y: 27 },
  { x: 310, y: 24 },
  { x: 346, y: 18 },
  { x: 382, y: 20 },
  { x: 412, y: 15 },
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
          stroke="rgba(253, 230, 138, 0.28)"
          strokeWidth="1.5"
          fill="none"
        />
        {BULB_POSITIONS.map((pos, idx) => {
          const palette = FAIRY_BULBS[idx % FAIRY_BULBS.length];
          return (
            <g key={pos.x}>
              <rect
                x={pos.x - 2}
                y={pos.y - 3}
                width="4"
                height="3.5"
                rx="1"
                fill="#78350F"
              />
              <ellipse
                cx={pos.x}
                cy={pos.y + 4.5}
                rx="3.8"
                ry="5.6"
                fill={palette.color}
                className="animate-twinkle"
                style={{
                  transformOrigin: `${pos.x}px ${pos.y + 4.5}px`,
                  animationDelay: `${(idx % 5) * 0.38}s`,
                  filter: `drop-shadow(0 0 7px ${palette.glow})`,
                }}
              />
              <ellipse
                cx={pos.x - 1}
                cy={pos.y + 3}
                rx="1.1"
                ry="1.8"
                fill="rgba(255,255,255,0.75)"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
