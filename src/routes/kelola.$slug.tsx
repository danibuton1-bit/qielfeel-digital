import { useMutation } from "@tanstack/react-query";
import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Eye, MessageCircleHeart } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { GiftForm } from "@/components/gift/GiftForm";
import { ShareCard } from "@/components/gift/ShareCard";
import { SiteShell } from "@/components/site/SiteHeader";
import { getGiftForEdit, getHiddenTemplates, updateGift } from "@/lib/gifts.functions";
import type { GiftFormValues } from "@/lib/sample";
import { TEMPLATES, visibleTemplates } from "@/lib/templates";

export const Route = createFileRoute("/kelola/$slug")({
  validateSearch: (search): { kunci?: string } => {
    const k = search["kunci"];
    return typeof k === "string" ? { kunci: k } : {};
  },
  loaderDeps: ({ search }) => ({ kunci: search.kunci }),
  loader: async ({ params, deps }) => {
    if (!deps.kunci || !/^[a-z0-9]{6,20}$/.test(params.slug) || deps.kunci.length < 10 || deps.kunci.length > 64)
      throw notFound();
    const [data, hidden] = await Promise.all([
      getGiftForEdit({ data: { slug: params.slug, token: deps.kunci } }),
      getHiddenTemplates(),
    ]);
    if (!data) throw notFound();
    return { ...data, hidden };
  },
  head: () => ({
    meta: [
      { title: "Kelola kado — Qielfeell digital" },
      { name: "description", content: "Ubah isi kado dan baca balasannya." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Kelola kado — Qielfeell digital" },
      { property: "og:description", content: "Halaman kelola kado, hanya untuk pengirim." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  notFoundComponent: () => (
    <SiteShell>
      <div className="mx-auto max-w-md px-4 pt-24 text-center">
        <h1 className="font-display text-4xl font-semibold">Link kelola tidak valid</h1>
        <p className="mt-2 text-muted-foreground">Pastikan kamu membuka link kelola yang lengkap.</p>
        <Link to="/buat" className="bg-gradient-brand mt-6 inline-block rounded-full px-6 py-3 font-semibold text-primary-foreground">
          Buat kado baru
        </Link>
      </div>
    </SiteShell>
  ),
  component: KelolaPage,
});

function KelolaPage() {
  const data = Route.useLoaderData();
  const { slug } = Route.useParams();
  const { kunci } = Route.useSearch();
  const router = useRouter();
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);

  // template yang sedang dipakai tetap bisa dipilih walau disembunyikan admin
  const templates = TEMPLATES.filter(
    (t) => t.id === data.gift.templateId || visibleTemplates(data.hidden).includes(t),
  );
  const initial: GiftFormValues = {
    ...data.gift,
    lockType: data.lockType,
    lockQuestion: data.lockQuestion,
    lockAnswer: "",
  };

  const update = useServerFn(updateGift);
  const mutation = useMutation({
    mutationFn: (v: GiftFormValues) =>
      update({
        data: {
          slug,
          token: kunci ?? "",
          gift: { ...v, photos: v.photos.map((p) => ({ path: p.path, caption: p.caption })) },
        },
      }),
    onSuccess: async () => {
      toast.success("Perubahan tersimpan");
      await router.invalidate();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Gagal menyimpan"),
  });

  return (
    <SiteShell>
      <section className="mx-auto max-w-6xl px-4 pt-12">
        <p className="font-script text-3xl text-primary">Kelola kado</p>
        <h1 className="font-display text-5xl font-semibold">Kado untuk {data.gift.recipientName}</h1>
        <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          {origin && <ShareCard url={`${origin}/k/${slug}`} recipient={data.gift.recipientName} />}
          <div className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-6">
            <p className="flex items-center gap-2 font-semibold">
              <Eye className="size-5 text-primary" /> Dibuka {data.viewCount} kali
            </p>
            <p className="flex items-center gap-2 font-semibold">
              <MessageCircleHeart className="size-5 text-primary" /> {data.replies.length} balasan
            </p>
            {data.replies.length === 0 ? (
              <p className="text-sm text-muted-foreground">Belum ada balasan. Nanti muncul di sini.</p>
            ) : (
              <ul className="flex max-h-64 flex-col gap-2 overflow-y-auto">
                {data.replies.map((r) => (
                  <li key={r.id} className="rounded-2xl bg-secondary/70 p-3 text-sm">
                    <p className="font-semibold">
                      {r.name || "Tanpa nama"}{" "}
                      <span className="font-normal text-muted-foreground">· {new Date(r.createdAt).toLocaleString("id-ID")}</span>
                    </p>
                    <p className="mt-1 whitespace-pre-line">{r.message}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <h2 className="font-display mt-14 mb-6 text-3xl font-semibold">Ubah isi kado</h2>
        <GiftForm
          initial={initial}
          templates={templates}
          submitLabel="Simpan perubahan"
          busy={mutation.isPending}
          hasExistingLock={data.lockType !== "none"}
          onSubmit={(v) => mutation.mutate(v)}
        />
      </section>
    </SiteShell>
  );
}
