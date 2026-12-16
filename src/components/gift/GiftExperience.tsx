import { Link } from "@tanstack/react-router";
import { Heart, Music, Send } from "lucide-react";
import { useState } from "react";
import { youtubeId } from "@/lib/gift-utils";
import type { GiftContent } from "@/lib/gift-types";
import { getTemplate, type PhotoStyle } from "@/lib/templates";
import { cn } from "@/lib/utils";
import { BookStory } from "./BookStory";
import { Bouquet } from "./Bouquet";
import { ButterflyIntro, TEMPLATE_INTROS } from "./intros";

type Scene = "intro" | "story" | "closing";

type Props = {
  gift: GiftContent;
  /** Tampil di dalam bingkai (preview/demo), bukan satu layar penuh. */
  embedded?: boolean;
  /** Kirim balasan; tanpa ini form balasan tidak tampil. */
  onReply?: (name: string, message: string) => Promise<void>;
};

const PHOTO_STYLES: Record<PhotoStyle, string> = {
  scrapbook: "bg-g-paper p-2 pb-3 shadow-md odd:-rotate-3 even:rotate-2",
  polaroid: "bg-white p-2 pb-8 shadow-lg odd:rotate-2 even:-rotate-2",
  frame: "border-[10px] border-double border-g-accent bg-g-paper p-1 shadow-lg",
  plain: "overflow-hidden rounded-2xl shadow-md",
};

export function GiftExperience({ gift, embedded, onReply }: Props) {
  const template = getTemplate(gift.templateId);
  const isBook = template.id === "buku-kupu-kupu";
  // Buku Kupu-kupu: sampulnya sendiri adalah intro, jadi langsung ke buku.
  const skipIntro = gift.intro === "none" || (isBook && gift.intro === "template");
  const [current, setScene] = useState<Scene>("intro");
  const scene: Scene = current === "intro" && skipIntro ? "story" : current;
  const Intro = gift.intro === "kupu" ? ButterflyIntro : (TEMPLATE_INTROS[template.id] ?? ButterflyIntro);
  const hint = gift.intro === "kupu" ? "Ketuk kupu-kupunya untuk melepasnya" : template.introHint;
  const recipient = gift.recipientName || "kamu";
  const sender = gift.senderName || "seseorang";

  return (
    <div
      className={cn(
        `gt-${gift.theme} relative bg-g-bg text-g-ink`,
        embedded ? "h-full overflow-x-hidden overflow-y-auto" : "min-h-dvh overflow-x-hidden",
      )}
    >
      <div className={cn("mx-auto flex max-w-md flex-col px-6 py-10", embedded ? "min-h-full" : "min-h-dvh")}>
        {scene === "intro" && (
          <section key="intro" className="anim-fade-up flex flex-1 flex-col items-center justify-center gap-6 text-center">
            <p className="text-xs font-semibold tracking-[0.3em] text-g-accent uppercase">Kado untuk</p>
            <h1 className="font-script text-5xl leading-tight">{recipient}</h1>
            <div className="w-full">
              <Intro onDone={() => setScene("story")} />
            </div>
            <p className="text-sm opacity-70">{hint}</p>
          </section>
        )}

        {scene === "story" && isBook && (
          <BookStory
            key="book"
            gift={gift}
            template={template}
            song={youtubeId(gift.songUrl) ? <SongPlayer url={gift.songUrl} /> : null}
            onFinish={() => setScene("closing")}
          />
        )}

        {scene === "story" && !isBook && (
          <section key="story" className="flex flex-1 flex-col gap-7">
            <header className="anim-fade-up text-center">
              <p className="text-xs font-semibold tracking-[0.3em] text-g-accent uppercase">
                {template.category} · untuk {recipient}
              </p>
              <h1 className="font-display mt-3 text-4xl leading-tight font-semibold text-balance">
                {gift.title || template.sample.title}
              </h1>
            </header>

            <div className="g-card anim-fade-up px-6 py-7" style={{ animationDelay: "0.2s" }}>
              {gift.message.split(/\n{2,}/).map((p, i) => (
                <p
                  key={i}
                  className="anim-fade-up font-display mb-4 text-xl leading-relaxed whitespace-pre-line last:mb-0"
                  style={{ animationDelay: `${0.5 + i * 0.5}s` }}
                >
                  {p}
                </p>
              ))}
              <p className="font-script mt-6 text-right text-3xl text-g-accent">— {sender}</p>
            </div>

            {gift.photos.length > 0 && (
              <div className="grid grid-cols-2 gap-4 px-1 py-2">
                {gift.photos.map((ph, i) => (
                  <figure
                    key={ph.path}
                    className={cn("anim-fade-up", PHOTO_STYLES[template.photoStyle], gift.photos.length % 2 === 1 && i === 0 && "col-span-2")}
                    style={{ animationDelay: `${0.3 + i * 0.15}s` }}
                  >
                    <img src={ph.url} alt={ph.caption || "Foto kenangan"} loading="lazy" className="aspect-square w-full object-cover" />
                    {ph.caption && <figcaption className="font-script mt-1 text-center text-lg text-g-ink">{ph.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            )}

            <SongPlayer url={gift.songUrl} />

            <button type="button" className="g-btn mt-2 self-center" onClick={() => setScene("closing")}>
              Lanjut <Heart className="size-4 fill-current" />
            </button>
          </section>
        )}

        {scene === "closing" && (
          <section key="closing" className="anim-fade-up flex flex-1 flex-col items-center justify-center gap-5 text-center">
            <Bouquet className="w-56" />
            <p className="font-display max-w-xs text-2xl leading-snug font-semibold text-balance">
              {gift.closingMessage || template.sample.closing}
            </p>
            <p className="font-script text-3xl text-g-accent">dari {sender}</p>
            <ReplyBox
              ask={template.id === "surat-bintang"}
              defaultName={gift.recipientName}
              onReply={onReply}
            />
            <button type="button" className="text-sm underline opacity-70" onClick={() => setScene(skipIntro ? "story" : "intro")}>
              Putar ulang dari awal
            </button>
            {!embedded && (
              <Link to="/" className="text-xs opacity-60 hover:opacity-100">
                Dibuat dengan Qielfeell digital — bikin kadomu sendiri, gratis
              </Link>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

function SongPlayer({ url }: { url: string }) {
  const [playing, setPlaying] = useState(false);
  const id = youtubeId(url);
  if (!id) return null;
  return (
    <div className="g-card flex flex-col gap-3 p-4">
      {playing ? (
        <iframe
          title="Lagu untukmu"
          className="aspect-video w-full rounded-xl"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1`}
          allow="autoplay; encrypted-media"
        />
      ) : (
        <button type="button" className="flex items-center gap-3 text-left" onClick={() => setPlaying(true)}>
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-g-accent text-g-paper">
            <Music className="size-5" />
          </span>
          <span className="min-w-0">
            <span className="block font-semibold">Putar lagu untukmu</span>
            <span className="block text-sm opacity-70">Ketuk untuk mendengarkan sambil membaca</span>
          </span>
        </button>
      )}
    </div>
  );
}

function ReplyBox({
  ask,
  defaultName,
  onReply,
}: {
  ask: boolean;
  defaultName: string;
  onReply: Props["onReply"];
}) {
  const [name, setName] = useState(defaultName);
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [dodge, setDodge] = useState(0);
  const [yes, setYes] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onReply || message.trim() === "") return;
    setState("sending");
    try {
      await onReply(name, message);
      setState("sent");
    } catch {
      setState("error");
    }
  };

  return (
    <div className="flex w-full flex-col items-center gap-4">
      {ask && !yes && (
        <div className="relative flex h-14 w-full items-center justify-center gap-4">
          <button
            type="button"
            className="g-btn"
            onClick={() => {
              setYes(true);
              setMessage((m) => m || "Iya, aku mau!");
            }}
          >
            Mau!
          </button>
          <button
            type="button"
            className="rounded-full border border-g-accent px-5 py-3 text-sm font-semibold transition-transform duration-300"
            style={{ transform: `translate(${[0, 70, -150, 40, -90][dodge % 5]}px, ${[0, -50, 30, 60, -40][dodge % 5]}px)` }}
            onPointerEnter={() => setDodge((d) => d + 1)}
            onClick={() => setDodge((d) => d + 1)}
          >
            Belum dulu
          </button>
        </div>
      )}
      {ask && yes && <p className="anim-pop font-script text-4xl text-g-accent">Yeay! Makasih ya ♥</p>}

      {onReply &&
        (state === "sent" ? (
          <p className="g-card anim-pop px-5 py-4 text-sm font-medium">Balasanmu sudah terkirim ke pengirim ♥</p>
        ) : (
          <form onSubmit={submit} className="g-card flex w-full flex-col gap-3 p-4 text-left">
            <p className="text-sm font-semibold">Balas kado ini</p>
            <input
              aria-label="Namamu"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={40}
              placeholder="Namamu"
              className="rounded-xl border border-g-soft bg-transparent px-3 py-2 text-sm outline-hidden focus:border-g-accent"
            />
            <textarea
              aria-label="Pesan balasan"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={1000}
              rows={3}
              placeholder="Tulis balasanmu…"
              className="rounded-xl border border-g-soft bg-transparent px-3 py-2 text-sm outline-hidden focus:border-g-accent"
            />
            {state === "error" && <p className="text-sm text-destructive">Gagal mengirim, coba lagi ya.</p>}
            <button type="submit" className="g-btn" disabled={state === "sending" || message.trim() === ""}>
              <Send className="size-4" /> {state === "sending" ? "Mengirim…" : "Kirim balasan"}
            </button>
          </form>
        ))}
    </div>
  );
}
