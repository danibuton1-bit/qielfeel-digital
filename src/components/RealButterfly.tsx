import { useId } from "react";
import { cn } from "@/lib/utils";

const FORE = "M1,-7 C6,-30 30,-50 54,-40 C63,-30 54,-8 32,2 C20,6 8,3 1,-2 Z";
const HIND = "M1,-1 C14,3 36,4 41,19 C43,29 36,36 29,33 C31,42 26,50 20,47 C20,38 13,30 7,20 C3,12 1,6 1,-1 Z";
const DARK = "oklch(0.24 0.09 295)";

/**
 * Kupu-kupu ungu-pink versi realistis: sayap bergradasi dengan tepi gelap, urat,
 * dan bintik; tiap sayap mengepak dalam 3D (.rb-wing di styles.css).
 */
export function RealButterfly({ className, slow }: { className?: string; slow?: boolean }) {
  const id = useId().replace(/:/g, "");
  const u = (n: string) => `url(#${n}${id})`;
  const wing = (side: "l" | "r") => (
    <svg viewBox="0 -54 64 108" className={cn("rb-wing", side === "l" ? "rb-wing-l" : "rb-wing-r")}>
      <g transform={side === "l" ? "translate(64 0) scale(-1 1)" : undefined}>
        {/* sayap belakang */}
        <path d={HIND} fill={u("rh")} />
        <g clipPath={u("ch")}>
          <ellipse cx="25" cy="15" rx="9" ry="5.5" fill="oklch(0.78 0.13 235)" opacity="0.5" filter={u("bl")} />
          <path d={HIND} fill="none" stroke={DARK} strokeWidth="9" opacity="0.88" />
          <circle cx="30" cy="26.500" r="3.1" fill="oklch(0.2 0.07 290)" />
          <circle cx="30" cy="26.500" r="1.9" fill="oklch(0.82 0.13 75)" />
          <circle cx="29.400" cy="25.900" r="0.6" fill="white" />
        </g>
        <g stroke={DARK} strokeWidth="0.55" fill="none" opacity="0.6" strokeLinecap="round">
          <path d="M2,1 C14,6 28,9 38,15" />
          <path d="M2,2 C14,10 28,18 39,25" />
          <path d="M2,2 C10,12 20,24 29,33" />
          <path d="M3,4 C8,16 14,32 21,46" />
          <path d="M2,3 C5,10 8,16 11,24" />
        </g>
        <g fill="white" opacity="0.9">
          <circle cx="38.500" cy="13" r="1.1" />
          <circle cx="40" cy="20" r="1.2" />
          <circle cx="38" cy="29" r="1" />
          <circle cx="27.500" cy="39" r="1" />
          <circle cx="22.500" cy="44.500" r="0.9" />
        </g>
        <path d={HIND} fill="none" stroke={DARK} strokeWidth="0.8" strokeLinejoin="round" />
        {/* sayap depan */}
        <path d={FORE} fill={u("rf")} />
        <g clipPath={u("cf")}>
          <ellipse cx="22" cy="-18" rx="13" ry="6" fill="white" opacity="0.4" filter={u("bl")} transform="rotate(-30 22 -18)" />
          <path d={FORE} fill="none" stroke={DARK} strokeWidth="10" opacity="0.9" />
          <path d="M30,-44 C44,-40 52,-30 50,-14" fill="none" stroke="oklch(0.5 0.2 300)" strokeWidth="5" opacity="0.5" filter={u("bl")} />
        </g>
        <g stroke={DARK} strokeWidth="0.6" fill="none" opacity="0.62" strokeLinecap="round">
          <path d="M2,-5 C12,-19 22,-23 31,-21 C28,-12 18,-6 2,-4" />
          <path d="M2,-5 C12,-24 30,-38 49,-39" />
          <path d="M31,-21 C40,-27 48,-32 55,-33" />
          <path d="M31,-21 C40,-21 48,-22 55,-24" />
          <path d="M30,-17 C38,-14 46,-13 52,-15" />
          <path d="M24,-10 C32,-7 38,-6 44,-7" />
          <path d="M2,-3 C12,-1 22,0 31,1" />
        </g>
        <g fill="white" opacity="0.92">
          <circle cx="49" cy="-38" r="1.5" />
          <circle cx="54.500" cy="-32.500" r="1.4" />
          <circle cx="55" cy="-25" r="1.2" />
          <circle cx="52" cy="-17" r="1.2" />
          <circle cx="46" cy="-9" r="1.1" />
          <circle cx="39" cy="-3.500" r="1" />
          <circle cx="44" cy="-34" r="0.8" />
          <circle cx="48.500" cy="-27" r="0.8" />
        </g>
        <path d={FORE} fill="none" stroke={DARK} strokeWidth="0.8" strokeLinejoin="round" />
      </g>
    </svg>
  );
  return (
    <span className={cn("rb", slow && "rb-slow", className)} aria-hidden="true">
      {wing("l")}
      {wing("r")}
      <svg viewBox="-64 -54 128 108" className="rb-body">
        <defs>
          <radialGradient id={`rf${id}`} gradientUnits="userSpaceOnUse" cx="2" cy="-4" r="62">
            <stop offset="0" stopColor="oklch(0.96 0.04 345)" />
            <stop offset="0.3" stopColor="oklch(0.84 0.11 335)" />
            <stop offset="0.62" stopColor="oklch(0.66 0.19 310)" />
            <stop offset="1" stopColor="oklch(0.42 0.19 295)" />
          </radialGradient>
          <radialGradient id={`rh${id}`} gradientUnits="userSpaceOnUse" cx="2" cy="2" r="52">
            <stop offset="0" stopColor="oklch(0.95 0.045 350)" />
            <stop offset="0.4" stopColor="oklch(0.8 0.13 325)" />
            <stop offset="0.8" stopColor="oklch(0.58 0.2 300)" />
            <stop offset="1" stopColor="oklch(0.4 0.18 290)" />
          </radialGradient>
          <linearGradient id={`rb${id}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="oklch(0.16 0.05 300)" />
            <stop offset="0.45" stopColor="oklch(0.42 0.1 310)" />
            <stop offset="1" stopColor="oklch(0.14 0.05 300)" />
          </linearGradient>
          <clipPath id={`cf${id}`}><path d={FORE} /></clipPath>
          <clipPath id={`ch${id}`}><path d={HIND} /></clipPath>
          <filter id={`bl${id}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.2" />
          </filter>
        </defs>
        <path
          d="M-1,-16 C-4,-28 -10,-36 -16,-41 M1,-16 C4,-28 10,-36 16,-41"
          stroke="oklch(0.2 0.06 300)" strokeWidth="0.9" fill="none" strokeLinecap="round"
        />
        <ellipse cx="-16.500" cy="-41.500" rx="1.9" ry="1.1" fill="oklch(0.2 0.06 300)" transform="rotate(-40 -16.500 -41.500)" />
        <ellipse cx="16.500" cy="-41.500" rx="1.9" ry="1.1" fill="oklch(0.2 0.06 300)" transform="rotate(40 16.500 -41.500)" />
        <path d="M-2.700,0 C-3.500,10 -2,22 0,29 C2,22 3.500,10 2.700,0 Z" fill={u("rb")} />
        <g stroke="oklch(0.6 0.1 320)" strokeWidth="0.45" opacity="0.6" fill="none">
          <path d="M-3,5 h6 M-3,10 h6 M-2.600,15 h5.200 M-2,20 h4 M-1.200,24.500 h2.400" />
        </g>
        <ellipse cx="0" cy="-6" rx="4.200" ry="8" fill={u("rb")} />
        <ellipse cx="-1" cy="-8" rx="1.300" ry="4.500" fill="white" opacity="0.16" />
        <circle cx="0" cy="-15" r="3.300" fill={u("rb")} />
        <circle cx="-2.300" cy="-15.800" r="1.100" fill="oklch(0.1 0.03 300)" />
        <circle cx="2.300" cy="-15.800" r="1.100" fill="oklch(0.1 0.03 300)" />
      </svg>
    </span>
  );
}
