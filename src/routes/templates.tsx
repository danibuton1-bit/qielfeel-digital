import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { TemplateCard } from "@/components/gift/TemplateCard";
import { SiteShell } from "@/components/site/SiteHeader";
import { hiddenTemplatesQuery } from "@/lib/queries";
import { visibleTemplates } from "@/lib/templates";

export const Route = createFileRoute("/templates")({
  loader: ({ context }) => context.queryClient.ensureQueryData(hiddenTemplatesQuery),
  head: () => ({
    meta: [
      { title: "Template kado digital — Qielfeell digital" },
      { name: "description", content: "Template kado digital untuk anniversary, ulang tahun, nembak, minta maaf, LDR, wisuda, sahabat, dan kangen." },
      { property: "og:title", content: "Template kado digital — Qielfeell digital" },
      { property: "og:description", content: "Pilih template dengan animasi pembuka yang berbeda untuk tiap momen." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TemplatesPage,
});

function TemplatesPage() {
  const { data: hidden } = useSuspenseQuery(hiddenTemplatesQuery);
  const templates = visibleTemplates(hidden);
  return (
    <SiteShell>
      <section className="mx-auto max-w-6xl px-4 pt-14">
        <p className="font-script text-3xl text-primary">Template</p>
        <h1 className="font-display text-5xl font-semibold">Pilih cerita yang pas</h1>
        <p className="mt-3 max-w-xl text-muted-foreground">
          Tiap template punya animasi pembuka sendiri. Semua bisa diganti tema warnanya, diisi foto, lagu, dan kunci kecil.
        </p>
        {templates.length === 0 ? (
          <p className="mt-10 rounded-3xl bg-secondary p-8 text-center text-muted-foreground">Belum ada template yang tampil saat ini.</p>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {templates.map((t) => (
              <TemplateCard key={t.id} template={t} />
            ))}
          </div>
        )}
      </section>
    </SiteShell>
  );
}
