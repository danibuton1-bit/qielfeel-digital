const FLOWERS = [
  { x: 60, y: 62, r: 15, d: 0.9, c: "var(--g-accent)" },
  { x: 100, y: 40, r: 18, d: 1.1, c: "var(--g-soft)" },
  { x: 140, y: 62, r: 15, d: 1.3, c: "var(--g-accent)" },
  { x: 80, y: 88, r: 13, d: 1.5, c: "var(--g-soft)" },
  { x: 122, y: 90, r: 13, d: 1.7, c: "var(--g-soft)" },
];

/** Buket digital penutup: tangkai tumbuh, lalu bunga mekar satu per satu. */
export function Bouquet({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 220" className={className} role="img" aria-label="Buket bunga">
      {FLOWERS.map((f, i) => (
        <path
          key={`s${i}`}
          d={`M100,170 Q${(f.x + 100) / 2},${(f.y + 170) / 2 + 10} ${f.x},${f.y}`}
          pathLength={1}
          className="anim-stem"
          style={{ animationDelay: `${i * 0.12}s` }}
          stroke="oklch(0.6 0.12 150)"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
      ))}
      {FLOWERS.map((f, i) => (
        <g key={`f${i}`} className="anim-pop" style={{ animationDelay: `${f.d}s` }}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse
              key={a}
              cx={f.x}
              cy={f.y - f.r * 0.62}
              rx={f.r * 0.48}
              ry={f.r * 0.7}
              fill={f.c}
              stroke="var(--g-paper)"
              strokeWidth="1"
              transform={`rotate(${a} ${f.x} ${f.y})`}
            />
          ))}
          <circle cx={f.x} cy={f.y} r={f.r * 0.32} fill="oklch(0.85 0.14 90)" />
        </g>
      ))}
      {/* kertas pembungkus & pita */}
      <path d="M62,128 L138,128 L112,206 L88,206 Z" fill="var(--g-paper)" stroke="var(--g-soft)" strokeWidth="2" />
      <path d="M62,128 L100,160 L138,128" fill="none" stroke="var(--g-soft)" strokeWidth="2" />
      <g className="anim-pop" style={{ animationDelay: "2s" }}>
        <path d="M100,172 L78,160 L80,184 Z M100,172 L122,160 L120,184 Z" fill="var(--g-accent)" />
        <circle cx="100" cy="172" r="5" fill="var(--g-accent)" />
      </g>
    </svg>
  );
}
