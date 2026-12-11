// Decorative rosemary sprig drawn in SVG (stands in for the photo cut-out in the design).
import { useId } from 'react';

type Props = { className?: string };

// Stem: quadratic curve from the cut end (bottom-left) to the tip (top-right).
const P0 = { x: 18, y: 196 };
const P1 = { x: 58, y: 96 };
const P2 = { x: 120, y: 10 };

const at = (t: number) => ({
  x: (1 - t) ** 2 * P0.x + 2 * (1 - t) * t * P1.x + t ** 2 * P2.x,
  y: (1 - t) ** 2 * P0.y + 2 * (1 - t) * t * P1.y + t ** 2 * P2.y,
});
const tangentDeg = (t: number) => {
  const dx = 2 * (1 - t) * (P1.x - P0.x) + 2 * t * (P2.x - P1.x);
  const dy = 2 * (1 - t) * (P1.y - P0.y) + 2 * t * (P2.y - P1.y);
  return (Math.atan2(dy, dx) * 180) / Math.PI;
};

// Deterministic jitter so the sprig looks hand-drawn but renders identically every time.
const jitter = (i: number) => (Math.sin(i * 12.9898) * 43758.5453) % 1;

const NEEDLES = Array.from({ length: 46 }, (_, i) => {
  const t = 0.1 + (i / 46) * 0.88;
  const { x, y } = at(t);
  const side = i % 2 === 0 ? -1 : 1;
  const spread = 28 + jitter(i) * 10 - t * 8; // needles tighten toward the tip
  return {
    x,
    y,
    angle: tangentDeg(t) + side * spread,
    len: 36 - t * 18 + jitter(i + 7) * 6,
    w: 3.8 - t * 1,
    light: i % 3 !== 2,
  };
});

export function Rosemary({ className }: Props) {
  // two sprigs render on the home page: unique gradient ids keep the HTML valid
  const id = useId();
  const dark = `${id}-dark`;
  const light = `${id}-light`;
  return (
    <svg className={className} viewBox="0 0 140 205" fill="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={dark} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5e8a1f" />
          <stop offset="1" stopColor="#a9cf5e" />
        </linearGradient>
        <linearGradient id={light} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#b5d86c" />
          <stop offset="1" stopColor="#f3fad8" />
        </linearGradient>
      </defs>
      <path
        d={`M${P0.x} ${P0.y} Q ${P1.x} ${P1.y} ${P2.x} ${P2.y}`}
        stroke="#9aa65c"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {NEEDLES.map((n, i) => (
        <path
          key={i}
          // a slim leaf shape pointing along +x, then rotated into place
          d={`M0 0 Q ${n.len * 0.45} ${-n.w} ${n.len} 0 Q ${n.len * 0.45} ${n.w} 0 0 Z`}
          fill={`url(#${n.light ? light : dark})`}
          stroke="#2c430a"
          strokeWidth="0.35"
          transform={`translate(${n.x} ${n.y}) rotate(${n.angle})`}
        />
      ))}
    </svg>
  );
}
