import { useEffect, useState } from "react";
import opening from "@/assets/qielfeell-opening.jpg.asset.json";
import { Butterfly } from "./Butterfly";

let splashShown = false;
const DURATION = 3600;

/** Layar pembuka: logo mahkota + kupu-kupu terbang, lalu masuk ke halaman utama. */
export function Splash() {
  const [visible, setVisible] = useState(() => !splashShown);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const leave = window.setTimeout(() => setLeaving(true), reduce ? 900 : DURATION);
    return () => window.clearTimeout(leave);
  }, [visible]);

  useEffect(() => {
    if (!leaving) return;
    splashShown = true;
    const t = window.setTimeout(() => setVisible(false), 700);
    return () => window.clearTimeout(t);
  }, [leaving]);

  if (!visible) return null;
  return (
    <div
      role="status"
      aria-label="Memuat Qielfeell digital"
      className={`fixed inset-0 z-100 flex flex-col items-center justify-center overflow-hidden bg-paper transition-opacity duration-700 ${leaving ? "pointer-events-none opacity-0" : "opacity-100"}`}
    >
      <img
        src={opening.url}
        alt="Qielfeell digital"
        width={1000}
        height={1000}
        fetchPriority="high"
        className="size-[min(78vw,62vh)] object-contain"
        style={{
          animation: "splash-logo 1.2s cubic-bezier(0.2,0.9,0.3,1) both",
          maskImage: "radial-gradient(circle, black 60%, transparent 71%)",
        }}
      />
      <div className="mt-2 w-48 overflow-hidden rounded-full bg-secondary">
        <div
          className="bg-gradient-brand h-1.5 origin-left rounded-full"
          style={{ animation: `splash-bar ${DURATION}ms ease-in-out both` }}
        />
      </div>
      <p className="font-script mt-3 text-2xl text-primary">membuka kado untukmu…</p>

      {/* kupu-kupu terbang */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-0 left-0" style={{ animation: `bf-path-a ${DURATION + 400}ms ease-in-out both` }}>
          <Butterfly className="w-28 sm:w-44" />
        </div>
        <div
          className="absolute top-0 left-0"
          style={{ animation: `bf-path-b ${DURATION + 400}ms ease-in-out 300ms both` }}
        >
          <Butterfly className="w-20 sm:w-28" />
        </div>
        <div
          className="absolute top-0 left-0"
          style={{ animation: `bf-path-c ${DURATION + 200}ms ease-in-out 700ms both` }}
        >
          <Butterfly className="w-24 sm:w-36" />
        </div>
      </div>

      <button
        type="button"
        onClick={() => setLeaving(true)}
        className="absolute right-5 bottom-5 rounded-full px-4 py-2 text-sm text-muted-foreground hover:text-primary"
      >
        Lewati
      </button>
    </div>
  );
}
