import { useId } from "react";
import { cn } from "@/lib/utils";

/**
 * Kupu-kupu ungu-pink dari logo pembuka, digambar ulang dengan kode.
 * Sayap kiri & kanan mengepak lewat CSS (.bf-wing di styles.css).
 */
export function Butterfly({ className, slow }: { className?: string; slow?: boolean }) {
  const id = useId().replace(/:/g, "");
  const wing = (
    <g className="bf-wing">
      {/* sayap atas */}
      <path
        d="M2,-6 C8,-32 34,-46 52,-36 C60,-26 50,-6 30,3 C18,7 8,3 2,-2 Z"
        fill={`url(#w${id})`}
        stroke="oklch(0.42 0.17 305)"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* sayap bawah dengan ekor */}
      <path
        d="M2,0 C14,4 34,5 38,19 C40,29 33,35 27,32 C29,40 25,47 20,45 C20,37 14,30 8,20 C4,12 2,6 2,0 Z"
        fill={`url(#h${id})`}
        stroke="oklch(0.42 0.17 305)"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* urat sayap */}
      <g stroke="oklch(0.48 0.17 310)" strokeWidth="0.9" fill="none" opacity="0.75" strokeLinecap="round">
        <path d="M3,-4 C14,-20 30,-32 47,-34" />
        <path d="M3,-4 C18,-14 36,-18 52,-24" />
        <path d="M3,-3 C18,-6 34,-6 46,-10" />
        <path d="M3,-2 C14,0 22,0 32,2" />
        <path d="M3,2 C14,8 26,12 36,20" />
        <path d="M3,3 C10,12 18,22 26,31" />
        <path d="M4,5 C8,16 14,30 20,43" />
      </g>
      {/* bintik putih di tepi sayap */}
      <g fill="white" opacity="0.92">
        <circle cx="46" cy="-33" r="1.6" />
        <circle cx="52" cy="-27" r="1.4" />
        <circle cx="50" cy="-18" r="1.2" />
        <circle cx="42" cy="-9" r="1.1" />
        <circle cx="35" cy="18" r="1.4" />
        <circle cx="31" cy="27" r="1.2" />
        <circle cx="22" cy="38" r="1.1" />
      </g>
      <ellipse cx="24" cy="-20" rx="10" ry="5" fill="white" opacity="0.28" transform="rotate(-28 24 -20)" />
    </g>
  );
  return (
    <svg
      viewBox="-62 -52 124 104"
      className={cn("overflow-visible", slow && "bf-slow", className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`w${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="oklch(0.9 0.08 350)" />
          <stop offset="0.5" stopColor="oklch(0.78 0.13 325)" />
          <stop offset="1" stopColor="oklch(0.6 0.19 300)" />
        </linearGradient>
        <linearGradient id={`h${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="oklch(0.92 0.07 345)" />
          <stop offset="0.6" stopColor="oklch(0.8 0.12 315)" />
          <stop offset="1" stopColor="oklch(0.58 0.2 295)" />
        </linearGradient>
      </defs>
      {wing}
      <g transform="scale(-1 1)">{wing}</g>
      {/* badan & antena */}
      <path
        d="M-1,-12 C-4,-22 -8,-27 -12,-29 M1,-12 C4,-22 8,-27 12,-29"
        stroke="oklch(0.35 0.14 305)"
        strokeWidth="1.3"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="-12" cy="-29" r="1.5" fill="oklch(0.35 0.14 305)" />
      <circle cx="12" cy="-29" r="1.5" fill="oklch(0.35 0.14 305)" />
      <ellipse cx="0" cy="2" rx="3.2" ry="15" fill="oklch(0.33 0.13 305)" />
      <circle cx="0" cy="-13" r="3.6" fill="oklch(0.33 0.13 305)" />
    </svg>
  );
}
