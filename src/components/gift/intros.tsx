import { useEffect, useRef, useState } from "react";
import { Butterfly } from "@/components/Butterfly";
import { RealButterfly } from "@/components/RealButterfly";
import { BookCover } from "./BookStory";

export type IntroProps = { onDone: () => void; preview?: boolean };

/** Jalankan onDone setelah animasi selesai, sekali saja. */
function useFinish(onDone: () => void, delay: number) {
  const [done, setDone] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const finish = () => {
    if (done) return;
    setDone(true);
    timer.current = window.setTimeout(onDone, delay);
  };
  return [done, finish] as const;
}

function Tap({ preview, onClick, label, className, children }: { preview: boolean | undefined; onClick: () => void; label: string; className: string; children: React.ReactNode }) {
  if (preview) return <div className={className}>{children}</div>;
  return (
    <button type="button" onClick={onClick} className={className} aria-label={label}>
      {children}
    </button>
  );
}

const svgBtn = "block w-full cursor-pointer outline-hidden";
const T = "transition-all duration-700 ease-out";
const box = { transformBox: "fill-box" } as const;

function Confetti() {
  const colors = ["var(--g-accent)", "var(--g-soft)", "oklch(0.85 0.14 90)", "oklch(0.75 0.14 200)"];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: 28 }, (_, i) => (
        <span
          key={i}
          className="absolute top-0 block h-3 w-2 rounded-sm"
          style={{
            left: `${(i * 37) % 100}%`,
            background: colors[i % colors.length],
            animation: `confetti ${1.4 + (i % 5) * 0.25}s ease-in ${(i % 7) * 0.08}s both`,
          }}
        />
      ))}
    </div>
  );
}

export function BookIntro({ onDone, preview }: IntroProps) {
  const [open, finish] = useFinish(onDone, 1300);
  return (
    <Tap preview={preview} onClick={finish} className={svgBtn} label="Buka buku">
      <div className="relative mx-auto h-56 w-44" style={{ perspective: "900px" }}>
        <div className="absolute inset-0 rounded-r-xl rounded-l-sm bg-g-paper shadow-lg">
          <div className="flex h-full flex-col justify-center gap-2 px-6">
            {[70, 90, 60, 85, 50].map((w, i) => (
              <span key={i} className="h-1.5 rounded-full bg-g-soft" style={{ width: `${w}%` }} />
            ))}
          </div>
        </div>
        <div
          className={`absolute inset-0 flex origin-left flex-col items-center justify-center gap-2 rounded-r-xl rounded-l-sm bg-g-accent text-g-paper shadow-xl ${T} duration-1000`}
          style={{ transform: open ? "rotateY(-150deg)" : "rotateY(0deg)", backfaceVisibility: "hidden" }}
        >
          <span className="absolute inset-y-0 left-3 w-px bg-g-paper/40" />
          <svg viewBox="0 0 24 24" className="size-10 fill-current">
            <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.8 5 6.2 5c2 0 3.4 1 4.3 2.300h3C14.4 6 15.8 5 17.8 5c3.4 0 5.3 3.4 3.8 6.800C19.5 16.4 12 21 12 21z" />
          </svg>
          <span className="font-script text-2xl">Kenangan Kita</span>
        </div>
      </div>
    </Tap>
  );
}

export function CakeIntro({ onDone }: IntroProps) {
  const [out, setOut] = useState([false, false, false]);
  const [done, finish] = useFinish(onDone, 1800);
  const blow = (i: number) => {
    const next = out.map((v, j) => v || j === i);
    setOut(next);
    if (next.every(Boolean)) finish();
  };
  return (
    <div className="relative">
      {done && <Confetti />}
      <svg viewBox="0 0 220 200" className="mx-auto w-64">
        <ellipse cx="110" cy="182" rx="96" ry="10" fill="var(--g-soft)" />
        <rect x="30" y="118" width="160" height="62" rx="14" fill="var(--g-paper)" stroke="var(--g-soft)" strokeWidth="3" />
        <rect x="52" y="78" width="116" height="48" rx="12" fill="var(--g-soft)" />
        <path
          d="M52,96 q14,16 29,0 t29,0 t29,0 t29,0 v-8 a12,12 0 0 0 -12,-12 h-92 a12,12 0 0 0 -12,12 z"
          fill="var(--g-accent)"
        />
        <path d="M30,146 q20,14 40,0 t40,0 t40,0 t40,0" fill="none" stroke="var(--g-accent)" strokeWidth="4" strokeLinecap="round" />
        {[78, 110, 142].map((x, i) => (
          <g key={x} role="button" tabIndex={0} aria-label={`Tiup lilin ${i + 1}`} className="cursor-pointer outline-hidden"
            onClick={() => blow(i)} onKeyDown={(e) => e.key === "Enter" && blow(i)}>
            <rect x={x - 16} y="20" width="32" height="60" fill="transparent" />
            <rect x={x - 4} y="48" width="8" height="30" rx="3" fill="var(--g-paper)" stroke="var(--g-accent)" strokeWidth="1.5" />
            {out[i] ? (
              <path d={`M${x},44 q-6,-8 0,-14 q6,-6 0,-12`} stroke="var(--g-soft)" strokeWidth="2" fill="none" strokeLinecap="round" className="anim-fade-up" />
            ) : (
              <path d={`M${x},26 q9,12 0,20 q-9,-8 0,-20`} fill="oklch(0.84 0.16 80)" className="anim-flicker" />
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}

export function EnvelopeIntro({ onDone, preview }: IntroProps) {
  const [open, finish] = useFinish(onDone, 1500);
  return (
    <Tap preview={preview} onClick={finish} className={svgBtn} label="Buka segel surat">
      <svg viewBox="0 0 240 200" className="mx-auto w-64 overflow-visible">
        <rect x="20" y="60" width="200" height="124" rx="10" fill="var(--g-soft)" />
        <g className={T} style={{ transform: open ? "translateY(-62px)" : "translateY(0)", transitionDelay: "0.35s" }}>
          <rect x="38" y="70" width="164" height="100" rx="6" fill="var(--g-paper)" />
          {[88, 104, 120, 136].map((y, i) => (
            <rect key={y} x="54" y={y} width={[120, 132, 96, 110][i]} height="5" rx="2.5" fill="var(--g-soft)" />
          ))}
        </g>
        <path d="M20,184 L20,74 L120,138 L220,74 L220,184 a0,0 0 0 1 0,0 Z" fill="var(--g-paper)" stroke="var(--g-soft)" strokeWidth="2" strokeLinejoin="round" />
        <path
          d="M20,66 L120,134 L220,66 Z"
          fill="var(--g-accent)"
          className={T}
          style={{ ...box, transformOrigin: "top", transform: open ? "scaleY(-0.85)" : "scaleY(1)" }}
        />
        <g className={T} style={{ ...box, transformOrigin: "center", opacity: open ? 0 : 1, transform: open ? "scale(1.8)" : "scale(1)" }}>
          <circle cx="120" cy="130" r="20" fill="oklch(0.6 0.2 15)" stroke="oklch(0.5 0.19 15)" strokeWidth="3" />
          <path d="M120,121 l3,6 6,1 -4.5,4.5 1,6.5 -5.5,-3 -5.5,3 1,-6.5 -4.5,-4.5 6,-1 z" fill="oklch(0.95 0.04 60)" />
        </g>
      </svg>
    </Tap>
  );
}

export function HeartIntro({ onDone, preview }: IntroProps) {
  const [step, setStep] = useState(0);
  const [, finish] = useFinish(onDone, 1300);
  const tap = () => {
    const n = Math.min(3, step + 1);
    setStep(n);
    if (n === 3) finish();
  };
  const gap = (3 - step) * 7;
  const half = "M0,-28 C-10,-48 -52,-44 -52,-8 C-52,20 -22,40 0,62 Z";
  return (
    <Tap preview={preview} onClick={tap} className={svgBtn} label="Tempel plester di hati">
      <svg viewBox="-90 -70 180 150" className="mx-auto w-60 overflow-visible">
        <g className={T} style={{ transform: `translateX(${-gap}px) rotate(${-gap / 2}deg)` }}>
          <path d={half} fill="var(--g-accent)" />
        </g>
        <g className={T} style={{ transform: `translateX(${gap}px) rotate(${gap / 2}deg)` }}>
          <path d={half} fill="var(--g-accent)" transform="scale(-1 1)" />
        </g>
        {step < 3 && (
          <path d="M0,-28 l-6,14 8,12 -9,14 7,14 -5,14 5,22" fill="none" stroke="var(--g-bg)" strokeWidth={2 + gap / 3} strokeLinejoin="round" />
        )}
        {[-14, 12, 38].slice(0, step).map((y, i) => (
          <g key={y} className="anim-pop" transform={`rotate(${[-18, 14, -10][i]} 0 ${y})`}>
            <rect x="-20" y={y - 6} width="40" height="12" rx="6" fill="oklch(0.9 0.06 70)" stroke="oklch(0.78 0.08 60)" />
            <rect x="-6" y={y - 6} width="12" height="12" fill="oklch(0.96 0.03 70)" />
          </g>
        ))}
        {step === 3 && <path d="M56,-52 l3,7 7,3 -7,3 -3,7 -3,-7 -7,-3 7,-3 z" fill="var(--g-soft)" className="anim-twinkle" />}
      </svg>
    </Tap>
  );
}

const STARS = [
  { x: 34, y: 150 },
  { x: 86, y: 78 },
  { x: 150, y: 112 },
  { x: 206, y: 44 },
] as const;

export function SkyIntro({ onDone }: IntroProps) {
  const [n, setN] = useState(0);
  const [, finish] = useFinish(onDone, 1500);
  const tap = (i: number) => {
    if (i !== n) return;
    setN(i + 1);
    if (i + 1 === STARS.length) finish();
  };
  return (
    <svg viewBox="0 0 240 190" className="mx-auto w-72 overflow-visible">
      {[[20, 30], [60, 20], [120, 34], [180, 90], [220, 150], [110, 160], [64, 122], [170, 20], [14, 96]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.6" fill="var(--g-ink)" className="anim-twinkle" style={{ animationDelay: `${i * 0.3}s` }} />
      ))}
      {STARS.slice(1).map((s, i) => {
        const p = STARS[i];
        if (!p || i + 1 >= n) return null;
        return <line key={i} x1={p.x} y1={p.y} x2={s.x} y2={s.y} stroke="var(--g-accent)" strokeWidth="2" strokeDasharray="5 5" className="anim-fade-up" />;
      })}
      {STARS.map((s, i) => {
        const lit = i < n;
        return (
          <g key={i} role="button" tabIndex={0} aria-label={`Bintang ${i + 1}`} className="cursor-pointer outline-hidden"
            onClick={() => tap(i)} onKeyDown={(e) => e.key === "Enter" && tap(i)}>
            <circle cx={s.x} cy={s.y} r="22" fill="transparent" />
            <circle cx={s.x} cy={s.y} r={lit ? 11 : 8} fill={lit ? "var(--g-accent)" : "var(--g-soft)"} className={i === n ? "anim-twinkle" : T} />
            <text x={s.x} y={s.y + 4} textAnchor="middle" fontSize="10" fontWeight="700" fill={lit ? "var(--g-bg)" : "var(--g-ink)"}>
              {i + 1}
            </text>
          </g>
        );
      })}
      {n === STARS.length && (
        <path d="M120,150 c-10,-14 -30,-2 -18,14 l18,16 18,-16 c12,-16 -8,-28 -18,-14 z" fill="var(--g-accent)" className="anim-pop" />
      )}
    </svg>
  );
}

export function TogaIntro({ onDone, preview }: IntroProps) {
  const [moved, finish] = useFinish(onDone, 1900);
  return (
    <Tap preview={preview} onClick={finish} className={svgBtn} label="Pindahkan tali toga">
      <svg viewBox="0 0 240 190" className="mx-auto w-64 overflow-visible">
        <g className="transition-transform duration-700 ease-in" style={{ ...box, transformOrigin: "center", transitionDelay: "0.9s", transform: moved ? "translateY(-70px) rotate(-14deg)" : "none" }}>
          <path d="M72,96 v34 q48,26 96,0 v-34 z" fill="var(--g-ink)" opacity="0.85" />
          <path d="M120,50 L222,92 L120,134 L18,92 Z" fill="var(--g-ink)" />
          <circle cx="120" cy="92" r="5" fill="var(--g-accent)" />
          <g className={T} style={{ transform: moved ? "translateX(0)" : "translateX(-116px)" }}>
            <path d={moved ? "M120,92 L178,100 V140" : "M236,92 L178,100 V140"} fill="none" stroke="var(--g-accent)" strokeWidth="3" strokeLinecap="round" />
            <path d="M172,138 h12 l3,26 h-18 z" fill="var(--g-accent)" />
          </g>
        </g>
        {moved && [[40, 40], [200, 30], [30, 150], [212, 150]].map(([x, y], i) => (
          <path key={i} d={`M${x},${y} l3,7 7,3 -7,3 -3,7 -3,-7 -7,-3 7,-3 z`} fill="var(--g-accent)" className="anim-twinkle" style={{ animationDelay: `${i * 0.2}s` }} />
        ))}
      </svg>
    </Tap>
  );
}

export function CameraIntro({ onDone, preview }: IntroProps) {
  const [shot, finish] = useFinish(onDone, 1900);
  return (
    <Tap preview={preview} onClick={finish} className={`${svgBtn} relative`} label="Jepret kamera">
      {shot && <span className="pointer-events-none absolute -inset-10 rounded-full bg-white" style={{ animation: "fade-up 0.5s ease reverse both" }} />}
      <svg viewBox="0 0 240 230" className="mx-auto w-60 overflow-visible">
        <g className={`${T} duration-1000`} style={{ transform: shot ? "translateY(78px)" : "translateY(0)", transitionDelay: "0.4s" }}>
          <rect x="78" y="62" width="84" height="96" rx="4" fill="white" stroke="var(--g-soft)" />
          <rect x="86" y="70" width="68" height="62" fill="var(--g-soft)" />
          <path d="M120,92 c-6,-9 -18,-1 -11,9 l11,10 11,-10 c7,-10 -5,-18 -11,-9 z" fill="var(--g-accent)" />
        </g>
        <rect x="30" y="44" width="180" height="112" rx="18" fill="var(--g-paper)" stroke="var(--g-ink)" strokeWidth="3" />
        <rect x="30" y="112" width="180" height="14" fill="var(--g-accent)" />
        <rect x="56" y="30" width="44" height="18" rx="6" fill="var(--g-ink)" />
        <circle cx="120" cy="92" r="34" fill="var(--g-ink)" />
        <circle cx="120" cy="92" r="23" fill="var(--g-soft)" />
        <circle cx="111" cy="83" r="6" fill="white" opacity="0.7" />
        <circle cx="182" cy="66" r="9" fill="var(--g-accent)" className={shot ? "" : "anim-twinkle"} />
      </svg>
    </Tap>
  );
}

export function BottleIntro({ onDone, preview }: IntroProps) {
  const [open, finish] = useFinish(onDone, 1600);
  return (
    <Tap preview={preview} onClick={finish} className={svgBtn} label="Buka botol">
      <svg viewBox="0 0 240 210" className="mx-auto w-64 overflow-hidden rounded-3xl">
        <g className={open ? "" : "anim-bob"} style={{ ...box, transformOrigin: "center" }}>
          <g transform="rotate(-18 120 110)">
            <rect x="108" y="30" width="24" height="14" rx="3" fill="oklch(0.62 0.09 60)" className={T}
              style={{ transform: open ? "translate(34px,-46px) rotate(50deg)" : "none", ...box }} />
            <g className={T} style={{ transform: open ? "translateY(-70px)" : "translateY(0)", transitionDelay: "0.3s" }}>
              <rect x="106" y="82" width="28" height="62" rx="5" fill="var(--g-paper)" stroke="var(--g-accent)" strokeWidth="1.5" />
              <rect x="106" y="106" width="28" height="7" fill="var(--g-accent)" />
            </g>
            <path d="M106,44 h28 v22 q24,12 24,40 v52 q0,16 -16,16 h-44 q-16,0 -16,-16 v-52 q0,-28 24,-40 z"
              fill="oklch(0.9 0.05 200 / 0.45)" stroke="var(--g-ink)" strokeWidth="2.5" />
            <path d="M94,92 q-4,20 0,58" stroke="white" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.7" />
          </g>
        </g>
        <g className="anim-wave">
          <path d="M-60,176 q15,-12 30,0 t30,0 t30,0 t30,0 t30,0 t30,0 t30,0 t30,0 t30,0 t30,0 t30,0 t30,0 V220 H-60 Z" fill="var(--g-soft)" opacity="0.9" />
        </g>
      </svg>
    </Tap>
  );
}

export function ButterflyIntro({ onDone, preview }: IntroProps) {
  const [away, finish] = useFinish(onDone, 1300);
  return (
    <Tap preview={preview} onClick={finish} className={`${svgBtn} relative h-56`} label="Lepaskan kupu-kupu">
      {[
        { c: "left-1/2 top-6 w-32 -translate-x-1/2", to: "translate(40vw,-70vh) rotate(30deg)" },
        { c: "left-[14%] top-28 w-16", to: "translate(-40vw,-60vh) rotate(-40deg)" },
        { c: "right-[14%] top-32 w-20", to: "translate(30vw,-50vh) rotate(50deg)" },
      ].map((b, i) => (
        <span key={i} className={`absolute ${b.c} transition-transform duration-1000 ease-in`} style={away ? { transform: b.to } : undefined}>
          <span className="anim-hover block" style={{ animationDelay: `${i * 0.6}s` }}>
            <Butterfly slow={!away} />
          </span>
        </span>
      ))}
    </Tap>
  );
}

export function ButterflyBookIntro({ onDone, preview }: IntroProps) {
  return (
    <Tap preview={preview} onClick={onDone} className={svgBtn} label="Buka buku">
      <div className="bk-book" style={{ width: "11rem" }}>
        <div className="bk-base" />
        <div className="bk-leaf bk-cover">
          <BookCover recipient="kamu" title="Buku Kupu-kupu" />
        </div>
        <span className="bk-perch">
          <RealButterfly slow className="block w-full" />
        </span>
      </div>
    </Tap>
  );
}

export const TEMPLATE_INTROS: Record<string, (p: IntroProps) => React.ReactElement> = {
  "buku-kenangan": BookIntro,
  "kue-harapan": CakeIntro,
  "surat-bintang": EnvelopeIntro,
  "hati-ditambal": HeartIntro,
  "langit-sama": SkyIntro,
  "toga-bunga": TogaIntro,
  "polaroid-sahabat": CameraIntro,
  "botol-rindu": BottleIntro,
  "buku-kupu-kupu": ButterflyBookIntro,
};
