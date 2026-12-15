import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { GiftForm } from "@/components/gift/GiftForm";
import { ShareCard } from "@/components/gift/ShareCard";
import { SiteShell } from "@/components/site/SiteHeader";
import { createGift } from "@/lib/gifts.functions";
import { hiddenTemplatesQuery } from "@/lib/queries";
import { emptyForm, loadSavedGifts, rememberGift, type GiftFormValues, type SavedGift } from "@/lib/sample";
import { visibleTemplates } from "@/lib/templates";

export const Route = createFileRoute("/buat")({
  validateSearch: (search): { template?: string } => {
    const t = search["template"];
    return typeof t === "string" ? { template: t } : {};
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(hiddenTemplatesQuery),
  head: () => ({
    meta: [
      { title: "Buat kado — Qielfeell digital" },
      { name: "description", content: "Buat kado digital gratis: pilih template, isi pesan, foto, dan lagu, lalu dapatkan link privat + QR." },
      { property: "og:title", content: "Buat kado — Qielfeell digital" },
      { property: "og:description", content: "Buat kado digital gratis dalam tiga langkah, tanpa login." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BuatPage,
});

function toPayload(v: GiftFormValues) {
  return { ...v, photos: v.photos.map((p) => ({ path: p.path, caption: p.caption })) };
}

function BuatPage() {
  const { data: hidden } = useSuspenseQuery(hiddenTemplatesQuery);
  const templates = visibleTemplates(hidden);
  const { template: picked } = Route.useSearch();
  const start = templates.find((t) => t.id === picked) ?? templates[0];
  const [result, setResult] = useState<{ slug: string; token: string; recipient: string } | null>(null);
  const [saved, setSaved] = useState<SavedGift[]>([]);
  useEffect(() => setSaved(loadSavedGifts()), [result]);

  const create = useServerFn(createGift);
  const mutation = useMutation({
    mutationFn: (v: GiftFormValues) => create({ data: toPayload(v) }),
    onSuccess: (res, v) => {
      rememberGift({ slug: res.slug, token: res.editToken, recipient: v.recipientName, createdAt: new Date().toISOString() });
      setResult({ slug: res.slug, token: res.editToken, recipient: v.recipientName });
      window.scrollTo({ top: 0 });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Gagal membuat kado"),
  });

  return (
    <SiteShell>
      <section className="mx-auto max-w-6xl px-4 pt-12">
        {result ? (
          <div className="mx-auto max-w-2xl">
            <p className="font-script text-3xl text-primary">Kadomu sudah jadi!</p>
            <h1 className="font-display text-5xl font-semibold">Tinggal dikirim ke {result.recipient}</h1>
            <div className="mt-8">
              <ShareCard url={`${window.location.origin}/k/${result.slug}`} recipient={result.recipient} />
            </div>
            <div className="mt-5 rounded-3xl bg-secondary/70 p-6">
              <p className="font-semibold">Link kelola (hanya untukmu)</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Dari sini kamu bisa mengubah isi kado, melihat berapa kali dibuka, dan membaca balasannya. Simpan link ini, jangan dibagikan.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link to="/kelola/$slug" params={{ slug: result.slug }} search={{ kunci: result.token }} className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">
                  Buka halaman kelola
                </Link>
                <Link to="/k/$slug" params={{ slug: result.slug }} className="rounded-full border border-border bg-card px-5 py-2.5 text-sm font-semibold text-primary">
                  Lihat kado
                </Link>
                <button type="button" onClick={() => setResult(null)} className="rounded-full px-5 py-2.5 text-sm font-semibold text-primary">
                  Buat kado lain
                </button>
              </div>
            </div>
          </div>
        ) : !start ? (
          <p className="rounded-3xl bg-secondary p-8 text-center text-muted-foreground">Belum ada template yang tersedia saat ini.</p>
        ) : (
          <>
            <p className="font-script text-3xl text-primary">Buat kado</p>
            <h1 className="font-display mb-8 text-5xl font-semibold">Yuk, bikin sesuatu yang manis</h1>
            <GiftForm
              key={start.id}
              initial={emptyForm(start)}
              templates={templates}
              submitLabel="Buat link kado"
              busy={mutation.isPending}
              onSubmit={(v) => mutation.mutate(v)}
            />
            {saved.length > 0 && (
              <div className="mt-16">
                <h2 className="font-display text-2xl font-semibold">Kado yang pernah kamu buat di perangkat ini</h2>
                <ul className="mt-4 flex flex-col gap-2">
                  {saved.map((g) => (
                    <li key={g.slug} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3">
                      <span className="min-w-0 truncate text-sm">
                        Untuk <strong>{g.recipient}</strong> · {new Date(g.createdAt).toLocaleDateString("id-ID")}
                      </span>
                      <Link to="/kelola/$slug" params={{ slug: g.slug }} search={{ kunci: g.token }} className="shrink-0 text-sm font-semibold text-primary">
                        Kelola
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </section>
    </SiteShell>
  );
}
