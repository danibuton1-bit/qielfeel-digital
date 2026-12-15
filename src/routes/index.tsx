import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Gift, Heart, KeyRound, Link2, MessageCircleHeart, Palette, PenLine, QrCode, Sparkles } from "lucide-react";
import logo from "@/assets/qielfeell-logo.png.asset.json";
import { Butterfly } from "@/components/Butterfly";
import { TemplateCard } from "@/components/gift/TemplateCard";
import { SiteShell } from "@/components/site/SiteHeader";
import { Splash } from "@/components/Splash";
import { hiddenTemplatesQuery } from "@/lib/queries";
import { visibleTemplates } from "@/lib/templates";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(hiddenTemplatesQuery),
  head: () => ({
    meta: [
      { title: "Qielfeell digital — Kado digital personal, gratis" },
      {
        name: "description",
        content:
          "Studio kado digital personal: pilih template, isi pesan, foto, dan lagu, lalu bagikan lewat link privat + QR. Gratis, tanpa login.",
      },
      { property: "og:title", content: "Qielfeell digital — Kado digital personal, gratis" },
      {
        property: "og:description",
        content: "Bikin kado digital dengan animasi lucu, bunga yang mekar, dan link privat siap dibagikan.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const PERKS = [
  { icon: Gift, title: "Gratis per kado", text: "Setiap link kado gratis. Bikin sebanyak yang kamu mau." },
  { icon: PenLine, title: "Tanpa login", text: "Langsung isi dan jadi. Isi kado bisa diubah nanti." },
  { icon: QrCode, title: "Link privat + QR", text: "Bagikan lewat chat atau cetak QR-nya di kartu." },
  { icon: MessageCircleHeart, title: "Bisa dibalas", text: "Penerima bisa kirim balasan langsung dari kadonya." },
];

const SCENES = [
  { icon: KeyRound, title: "Kunci kecil", text: "PIN atau pertanyaan rahasia yang cuma kalian tahu." },
  { icon: Sparkles, title: "Intro animasi", text: "Lilin ditiup, surat dibuka, bintang disambung." },
  { icon: Heart, title: "Cerita utama", text: "Pesanmu, foto kenangan, dan lagu pilihan." },
  { icon: Palette, title: "Penutup", text: "Buket digital yang mekar pelan-pelan." },
];

const TESTIMONIALS = [
  { name: "Dinda, Bandung", text: "Pacarku nangis pas tiup lilinnya. Padahal cuma lewat link, tapi rasanya niat banget." },
  { name: "Fajar, Makassar", text: "LDR dua tahun. Bintang-bintangnya bikin dia bilang ‘kok kepikiran sih’. Berhasil!" },
  { name: "Salsa, Yogyakarta", text: "Bikin buat wisuda sahabatku, lima menit jadi. QR-nya aku tempel di buket beneran." },
];

function Index() {
  const { data: hidden } = useSuspenseQuery(hiddenTemplatesQuery);
  const templates = visibleTemplates(hidden);
  return (
    <>
      <Splash />
      <SiteShell>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 -top-40 -z-10 h-[620px] opacity-60 blur-3xl"
            style={{
              background:
                "radial-gradient(40% 50% at 25% 40%, var(--brand-pink), transparent), radial-gradient(40% 50% at 75% 30%, color-mix(in oklab, var(--brand-blue) 55%, white), transparent)",
            }}
          />
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-14 pb-16 md:grid-cols-2 md:pt-20">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-4 py-1.5 text-xs font-semibold text-primary">
                <Sparkles className="size-3.5" /> Studio kado digital personal
              </p>
              <h1 className="font-display mt-5 text-5xl leading-[1.02] font-semibold text-balance sm:text-6xl">
                Kado kecil yang bikin dia <span className="font-script text-gradient-brand pr-2 font-normal">senyum</span> seharian.
              </h1>
              <p className="mt-5 max-w-md text-lg text-muted-foreground">
                Pilih template, tulis pesanmu, tambah foto dan lagu. Jadi satu link privat dengan animasi lucu dan bunga
                yang mekar. Gratis, tanpa login.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/buat"
                  className="bg-gradient-brand shadow-soft rounded-full px-7 py-3.5 font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5"
                >
                  Buat Kado Gratis
                </Link>
                <Link
                  to="/demo"
                  className="rounded-full border border-border bg-card px-7 py-3.5 font-semibold text-primary hover:bg-secondary"
                >
                  Lihat Demo
                </Link>
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-md">
              <div className="shadow-soft rounded-[3rem] border border-border bg-card/80 p-10 backdrop-blur-sm">
                <img
                  src={logo.url}
                  alt="Logo Qielfeell digital: hati dan bintang bergradasi pink, ungu, dan biru"
                  width={800}
                  height={821}
                  fetchPriority="high"
                  className="w-full"
                />
              </div>
              <div className="anim-hover absolute -top-8 -left-6 w-20">
                <Butterfly slow />
              </div>
              <div className="anim-hover absolute -right-4 bottom-6 w-16" style={{ animationDelay: "1.2s" }}>
                <Butterfly slow />
              </div>
            </div>
          </div>
        </section>

        {/* Perks */}
        <section className="mx-auto grid max-w-6xl gap-4 px-4 sm:grid-cols-2 lg:grid-cols-4">
          {PERKS.map((p) => (
            <div key={p.title} className="rounded-3xl border border-border bg-card p-5">
              <p.icon className="size-6 text-primary" />
              <h2 className="mt-3 font-semibold">{p.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{p.text}</p>
            </div>
          ))}
        </section>

        {/* Templates */}
        <section className="mx-auto max-w-6xl px-4 pt-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-script text-3xl text-primary">Template</p>
              <h2 className="font-display text-4xl font-semibold">Satu momen, satu cerita</h2>
            </div>
            <Link to="/templates" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
              Lihat semua template
            </Link>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {templates.slice(0, 4).map((t) => (
              <TemplateCard key={t.id} template={t} />
            ))}
          </div>
        </section>

        {/* Cara kerja */}
        <section className="mx-auto max-w-6xl px-4 pt-24">
          <p className="font-script text-3xl text-primary">Cara kerja</p>
          <h2 className="font-display text-4xl font-semibold">Tiga langkah, lima menit</h2>
          <ol className="mt-8 grid gap-5 md:grid-cols-3">
            {[
              { icon: Palette, t: "Pilih template & tema", d: "Anniversary, ulang tahun, nembak, minta maaf, LDR, wisuda, sahabat, atau kangen." },
              { icon: PenLine, t: "Isi kadomu", d: "Nama, pesan, foto, dan lagu sambil lihat live preview. Pilih intro dan kunci kecilnya." },
              { icon: Link2, t: "Bagikan link privat", d: "Dapat link + QR yang bisa dicetak. Dia cukup buka di browser HP." },
            ].map((s, i) => (
              <li key={s.t} className="relative rounded-3xl bg-secondary/60 p-7">
                <span className="font-display text-gradient-brand text-6xl font-bold">{i + 1}</span>
                <h3 className="mt-2 flex items-center gap-2 text-lg font-semibold">
                  <s.icon className="size-5 text-primary" /> {s.t}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.d}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Scenes */}
        <section className="mx-auto max-w-6xl px-4 pt-24">
          <p className="font-script text-3xl text-primary">Yang dia rasakan</p>
          <h2 className="font-display text-4xl font-semibold">Dibuka adegan demi adegan</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SCENES.map((s, i) => (
              <div key={s.title} className="rounded-3xl border border-border bg-card p-6">
                <span className="flex size-11 items-center justify-center rounded-full bg-secondary text-primary">
                  <s.icon className="size-5" />
                </span>
                <p className="mt-4 text-xs font-semibold tracking-widest text-muted-foreground uppercase">Adegan {i + 1}</p>
                <h3 className="font-display text-2xl font-semibold">{s.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Testimoni */}
        <section className="mx-auto max-w-6xl px-4 pt-24">
          <p className="font-script text-3xl text-primary">Kata mereka</p>
          <h2 className="font-display text-4xl font-semibold">Cerita kecil dari pengirim</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <figure key={t.name} className="rounded-3xl border border-border bg-card p-6">
                <blockquote className="font-display text-xl leading-snug">“{t.text}”</blockquote>
                <figcaption className="mt-4 text-sm font-semibold text-primary">{t.name}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-6xl px-4 pt-24">
          <div className="bg-gradient-brand shadow-soft relative overflow-hidden rounded-[2.5rem] px-6 py-14 text-center text-primary-foreground">
            <h2 className="font-display text-4xl font-semibold text-balance sm:text-5xl">Ada yang lagi kamu pikirin?</h2>
            <p className="mx-auto mt-3 max-w-md opacity-90">Bikin kadonya sekarang. Gratis, dan selesai sebelum kopimu dingin.</p>
            <Link to="/buat" className="mt-7 inline-block rounded-full bg-background px-8 py-3.5 font-semibold text-primary">
              Buat Kado
            </Link>
            <div className="anim-hover absolute top-6 left-8 hidden w-16 sm:block">
              <Butterfly slow />
            </div>
          </div>
        </section>
      </SiteShell>
    </>
  );
}
