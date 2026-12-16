import { ChevronLeft, ChevronRight, Heart } from "lucide-react";
import { useRef, useState } from "react";
import { RealButterfly } from "@/components/RealButterfly";
import { paginateMessage } from "@/lib/book-pages";
import type { GiftContent, GiftPhoto } from "@/lib/gift-types";
import type { GiftTemplate } from "@/lib/templates";
import { cn } from "@/lib/utils";

type Props = {
  gift: GiftContent;
  template: GiftTemplate;
  /** Pemutar lagu, kalau kado punya lagu. */
  song: React.ReactNode;
  onFinish: () => void;
};

type Leaf = { key: string; cover?: boolean; node: React.ReactNode };

const TAPES = ["-rotate-6 left-[8%]", "rotate-3 right-[10%]", "-rotate-2 left-[34%]"];

function Tape({ className }: { className?: string }) {
  return <span className={cn("bk-tape", className)} />;
}

function Stamp({ className }: { className?: string }) {
  return (
    <span className={cn("bk-stamp", className)}>
      <Heart className="size-[1.1em] fill-current" />
    </span>
  );
}

/** Sampul depan buku; dipakai juga sebagai gambar kartu template. */
export function BookCover({ recipient, title, sender }: { recipient: string; title: string; sender?: string }) {
  return (
    <div className="bk-cover-inner">
      <p className="text-[0.62em] font-semibold tracking-[0.3em] uppercase opacity-80">Buku kecil untuk</p>
      <p className="font-script text-[2.3em] leading-none">{recipient}</p>
      <span className="my-[0.3em] h-px w-[40%] bg-current opacity-50" />
      <p className="font-display text-[1.05em] leading-tight font-semibold text-balance">{title}</p>
      {sender && <p className="mt-auto text-[0.62em] tracking-[0.2em] uppercase opacity-80">dari {sender}</p>}
    </div>
  );
}

function PhotoPage({ photos, n }: { photos: GiftPhoto[]; n: number }) {
  const single = photos.length === 1;
  return (
    <div className={cn("flex min-h-0 flex-1 flex-col", single ? "justify-center" : "justify-between")}>
      {photos.map((ph, i) => (
        <figure
          key={ph.path}
          className={cn(
            "bk-photo",
            single ? "w-[86%] self-center" : "w-[62%]",
            !single && (i === 0 ? "self-start" : "self-end"),
            (n + i) % 2 === 0 ? "-rotate-3" : "rotate-2",
          )}
        >
          <Tape className={cn("-top-[0.7em]", TAPES[(n + i) % TAPES.length])} />
          <img src={ph.url} alt={ph.caption || "Foto kenangan"} loading="lazy" className="aspect-square w-full object-cover" />
          {ph.caption && <figcaption className="font-script mt-[0.2em] text-center text-[1em] leading-tight">{ph.caption}</figcaption>}
        </figure>
      ))}
    </div>
  );
}

export function BookStory({ gift, template, song, onFinish }: Props) {
  const recipient = gift.recipientName || "kamu";
  const sender = gift.senderName || "seseorang";
  const title = gift.title || template.sample.title;
  const texts = paginateMessage(gift.message);

  const leaves: Leaf[] = [
    { key: "cover", cover: true, node: <BookCover recipient={recipient} title={title} sender={sender} /> },
    {
      key: "title",
      node: (
        <div className="relative flex flex-1 flex-col items-center justify-center gap-[0.6em] text-center">
          <Tape className="top-0 left-[30%] -rotate-3" />
          <p className="text-[0.6em] font-semibold tracking-[0.3em] text-g-accent uppercase">{template.category}</p>
          <h1 className="font-display text-[1.7em] leading-tight font-semibold text-balance">{title}</h1>
          <p className="font-script text-[1.5em] leading-none text-g-accent">untuk {recipient}</p>
          <Stamp className="mt-[0.8em]" />
        </div>
      ),
    },
    ...texts.map((text, i) => ({
      key: `text-${i}`,
      node: (
        <div className="flex flex-1 flex-col justify-center">
          {text.split(/\n{2,}/).map((p, j) => (
            <p key={j} className="font-display mb-[0.7em] text-[1.08em] leading-[1.42] whitespace-pre-line last:mb-0">
              {p}
            </p>
          ))}
          {i === texts.length - 1 && <p className="font-script mt-[0.6em] text-right text-[1.6em] text-g-accent">— {sender}</p>}
        </div>
      ),
    })),
    ...Array.from({ length: Math.ceil(gift.photos.length / 2) }, (_, i) => ({
      key: `photo-${i}`,
      node: <PhotoPage photos={gift.photos.slice(i * 2, i * 2 + 2)} n={i} />,
    })),
    ...(song
      ? [
          {
            key: "song",
            node: (
              <div className="flex flex-1 flex-col justify-center gap-[0.8em] text-center">
                <p className="font-script text-[1.7em] leading-none text-g-accent">Lagu untukmu</p>
                <div className="text-left text-[16px]">{song}</div>
                <p className="text-[0.68em] opacity-70">Putar dulu, lalu lanjut balik halamannya.</p>
              </div>
            ),
          },
        ]
      : []),
    {
      key: "end",
      node: (
        <div className="flex flex-1 flex-col items-center justify-center gap-[0.9em] text-center">
          <Stamp />
          <p className="font-display text-[1.25em] leading-snug font-semibold text-balance">Halaman terakhir, tapi ceritanya belum selesai.</p>
          <button type="button" className="g-btn" onClick={onFinish}>
            Buka penutup <Heart className="size-4 fill-current" />
          </button>
        </div>
      ),
    },
  ];

  const total = leaves.length;
  const [page, setPage] = useState(0);
  const [flipped, setFlipped] = useState<number | null>(null);
  const [released, setReleased] = useState(false);
  const startX = useRef<number | null>(null);

  const go = (dir: 1 | -1) => {
    const next = Math.min(total - 1, Math.max(0, page + dir));
    if (next === page) return;
    setFlipped(dir > 0 ? page : next);
    setPage(next);
    if (page === 0) setReleased(true);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const from = startX.current;
    startX.current = null;
    if (from === null) return;
    const dx = e.clientX - from;
    if (Math.abs(dx) > 40) {
      go(dx < 0 ? 1 : -1);
      return;
    }
    if ((e.target as HTMLElement).closest("button, a, iframe, input, textarea")) return;
    const rect = e.currentTarget.getBoundingClientRect();
    go(e.clientX - rect.left > rect.width * 0.35 ? 1 : -1);
  };

  return (
    <section className="anim-fade-up flex flex-1 flex-col items-center justify-center gap-5">
      <div
        className="bk-book"
        role="group"
        aria-label="Buku kado"
        tabIndex={0}
        onPointerDown={(e) => (startX.current = e.clientX)}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (startX.current = null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(1);
          if (e.key === "ArrowLeft") go(-1);
        }}
      >
        <div className="bk-base" />
        <div className="bk-clip">
          <div className="bk-stage">
            {leaves.map((leaf, i) => {
              const turned = i < page;
              return (
                <div
                  key={leaf.key}
                  inert={i !== page}
                  className={cn(
                    "bk-leaf",
                    leaf.cover ? "bk-cover" : "bk-paper",
                    turned && "is-turned",
                    flipped === i && (turned ? "bk-fwd" : "bk-back"),
                  )}
                  style={{ zIndex: flipped === i ? total + 1 : total - i }}
                >
                  {leaf.node}
                  {!leaf.cover && <span className="bk-num">{i}</span>}
                </div>
              );
            })}
          </div>
        </div>
        <span className="bk-perch">
          <RealButterfly slow className="block w-full" />
        </span>
        {released &&
          [1, 2, 3].map((n) => (
            <span key={n} className={`bk-fly bk-fly-${n}`}>
              <RealButterfly className="block w-full" />
            </span>
          ))}
        {released &&
          [0, 1, 2, 3, 4, 5].map((n) => (
            <span
              key={n}
              className="bk-spark"
              style={{ left: `${18 + ((n * 29) % 64)}%`, top: `${22 + ((n * 41) % 50)}%`, animationDelay: `${0.15 + n * 0.14}s` }}
            />
          ))}
      </div>

      <div className="flex items-center gap-4">
        <button type="button" className="bk-nav" onClick={() => go(-1)} disabled={page === 0} aria-label="Halaman sebelumnya">
          <ChevronLeft className="size-5" />
        </button>
        <p className="min-w-24 text-center text-sm opacity-75" aria-live="polite">
          {page === 0 ? "Sampul" : `Halaman ${page} dari ${total - 1}`}
        </p>
        <button type="button" className="bk-nav" onClick={() => go(1)} disabled={page === total - 1} aria-label="Halaman berikutnya">
          <ChevronRight className="size-5" />
        </button>
      </div>
      <p className="text-center text-sm opacity-70">
        {page === 0 ? template.introHint : "Usap atau ketuk halamannya untuk membalik"}
      </p>
    </section>
  );
}
