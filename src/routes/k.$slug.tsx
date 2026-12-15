import { useMutation } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Lock } from "lucide-react";
import { useEffect, useState } from "react";
import { GiftExperience } from "@/components/gift/GiftExperience";
import { getGift, markGiftOpened, sendReply, unlockGift } from "@/lib/gifts.functions";
import type { GiftContent } from "@/lib/gift-types";
import { THEME_IDS } from "@/lib/templates";

export const Route = createFileRoute("/k/$slug")({
  loader: async ({ params }) => {
    if (!/^[a-z0-9]{6,20}$/.test(params.slug)) throw notFound();
    const result = await getGift({ data: { slug: params.slug } });
    if (!result) throw notFound();
    return result;
  },
  head: () => ({
    meta: [
      { title: "Ada kado untukmu — Qielfeell digital" },
      { name: "description", content: "Seseorang mengirim kado digital untukmu." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Ada kado untukmu" },
      { property: "og:description", content: "Buka kado digital ini di browser HP-mu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  notFoundComponent: () => (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="font-display text-4xl font-semibold">Kadonya tidak ditemukan</h1>
      <p className="text-muted-foreground">Link ini mungkin salah ketik atau kadonya sudah dihapus.</p>
      <Link to="/" className="bg-gradient-brand rounded-full px-6 py-3 font-semibold text-primary-foreground">
        Ke halaman utama
      </Link>
    </div>
  ),
  component: GiftPage,
});

function GiftPage() {
  const initial = Route.useLoaderData();
  const { slug } = Route.useParams();
  const [gift, setGift] = useState<GiftContent | null>(initial.locked ? null : initial.gift);
  const [answer, setAnswer] = useState("");
  const [wrong, setWrong] = useState(false);

  const unlock = useServerFn(unlockGift);
  const opened = useServerFn(markGiftOpened);
  const reply = useServerFn(sendReply);

  const unlockMutation = useMutation({
    mutationFn: () => unlock({ data: { slug, answer } }),
    onSuccess: (res) => {
      if (res.ok) setGift(res.gift);
      else setWrong(true);
    },
    onError: () => setWrong(true),
  });

  const isOpen = gift !== null;
  useEffect(() => {
    if (!isOpen) return;
    const key = `qf-opened-${slug}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    void opened({ data: { slug } }).catch(() => undefined);
  }, [isOpen, slug, opened]);

  if (gift) {
    return (
      <GiftExperience
        gift={gift}
        onReply={async (name, message) => {
          await reply({ data: { slug, name, message } });
        }}
      />
    );
  }
  if (!initial.locked) return null;
  const theme = (THEME_IDS as string[]).includes(initial.theme) ? initial.theme : "lilac";
  const isPin = initial.lockType === "pin";
  return (
    <div className={`gt-${theme} flex min-h-dvh items-center justify-center bg-g-bg px-6 text-g-ink`}>
      <form
        className="g-card anim-fade-up flex w-full max-w-sm flex-col items-center gap-4 p-8 text-center"
        onSubmit={(e) => {
          e.preventDefault();
          setWrong(false);
          unlockMutation.mutate();
        }}
      >
        <span className="flex size-14 items-center justify-center rounded-full bg-g-accent text-g-paper">
          <Lock className="size-6" />
        </span>
        <p className="text-xs font-semibold tracking-[0.3em] text-g-accent uppercase">Kado untuk</p>
        <h1 className="font-script text-5xl">{initial.recipientName}</h1>
        <label htmlFor="answer" className="font-display text-xl">
          {isPin ? "Masukkan PIN untuk membuka" : initial.lockQuestion}
        </label>
        <input
          id="answer"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          inputMode={isPin ? "numeric" : "text"}
          maxLength={60}
          autoComplete="off"
          className="w-full rounded-xl border border-g-soft bg-transparent px-4 py-3 text-center text-lg outline-hidden focus:border-g-accent"
        />
        {wrong && <p className="text-sm text-destructive">Belum tepat, coba lagi ya.</p>}
        <button type="submit" className="g-btn w-full" disabled={unlockMutation.isPending || answer.trim() === ""}>
          {unlockMutation.isPending ? "Membuka…" : "Buka kado"}
        </button>
      </form>
    </div>
  );
}
