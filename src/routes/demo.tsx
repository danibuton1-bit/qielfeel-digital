import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { GiftExperience } from "@/components/gift/GiftExperience";
import { PhoneFrame } from "@/components/gift/PhoneFrame";
import { SiteShell } from "@/components/site/SiteHeader";
import { hiddenTemplatesQuery } from "@/lib/queries";
import { sampleGift } from "@/lib/sample";
import { visibleTemplates } from "@/lib/templates";

export const Route = createFileRoute("/demo")({
  validateSearch: (search): { template?: string } => {
    const t = search["template"];
    return typeof t === "string" ? { template: t } : {};
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(hiddenTemplatesQuery),
  head: () => ({
    meta: [
      { title: "Demo kado — Qielfeell digital" },
      { name: "description", content: "Coba rasakan kado digital dari sisi penerima: intro animasi, pesan, dan buket penutup." },
      { property: "og:title", content: "Demo kado — Qielfeell digital" },
      { property: "og:description", content: "Coba semua template kado digital langsung di browser." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DemoPage,
});

function DemoPage() {
  const { data: hidden } = useSuspenseQuery(hiddenTemplatesQuery);
  const templates = visibleTemplates(hidden);
  const { template: picked } = Route.useSearch();
  const current = templates.find((t) => t.id === picked) ?? templates[0];
  return (
    <SiteShell>
      <section className="mx-auto grid max-w-6xl gap-10 px-4 pt-14 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div>
          <p className="font-script text-3xl text-primary">Demo</p>
          <h1 className="font-display text-5xl font-semibold">Rasakan jadi penerimanya</h1>
          <p className="mt-3 max-w-lg text-muted-foreground">
            Pilih template, lalu mainkan kadonya di layar HP di samping. Ini persis yang dilihat orang yang kamu kirimi.
          </p>
          <div className="mt-7 flex flex-wrap gap-2">
            {templates.map((t) => (
              <Link
                key={t.id}
                to="/demo"
                search={{ template: t.id }}
                className={`rounded-full border px-4 py-2 text-sm ${t.id === current?.id ? "bg-gradient-brand border-transparent font-semibold text-primary-foreground" : "border-border hover:bg-secondary"}`}
              >
                {t.name}
              </Link>
            ))}
          </div>
          {current && (
            <div className="mt-8 rounded-3xl border border-border bg-card p-6">
              <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">{current.category}</p>
              <h2 className="font-display mt-1 text-3xl font-semibold">{current.name}</h2>
              <p className="mt-2 text-muted-foreground">{current.description}</p>
              <Link
                to="/buat"
                search={{ template: current.id }}
                className="bg-gradient-brand mt-5 inline-block rounded-full px-6 py-3 text-sm font-semibold text-primary-foreground"
              >
                Pakai template ini
              </Link>
            </div>
          )}
        </div>
        {current && (
          <PhoneFrame>
            <GiftExperience key={current.id} gift={sampleGift(current)} embedded />
          </PhoneFrame>
        )}
      </section>
    </SiteShell>
  );
}
