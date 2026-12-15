import { Link } from "@tanstack/react-router";
import type { GiftTemplate } from "@/lib/templates";
import { TEMPLATE_INTROS, ButterflyIntro } from "./intros";

const noop = () => {};

export function TemplateArt({ template }: { template: GiftTemplate }) {
  const Intro = TEMPLATE_INTROS[template.id] ?? ButterflyIntro;
  return (
    <div
      aria-hidden="true"
      className={`gt-${template.theme} pointer-events-none flex aspect-4/3 items-center justify-center overflow-hidden bg-g-bg px-8 text-g-ink`}
    >
      <div className="w-full max-w-[220px] scale-[0.8]">
        <Intro onDone={noop} preview />
      </div>
    </div>
  );
}

export function TemplateCard({ template }: { template: GiftTemplate }) {
  return (
    <article className="shadow-soft group flex flex-col overflow-hidden rounded-3xl border border-border bg-card transition-transform duration-300 hover:-translate-y-1">
      <TemplateArt template={template} />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <span className="self-start rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
          {template.category}
        </span>
        <h3 className="font-display text-2xl leading-none font-semibold">{template.name}</h3>
        <p className="text-sm text-muted-foreground">{template.description}</p>
        <ul className="flex flex-wrap gap-1.5 text-xs text-muted-foreground">
          {template.features.map((f) => (
            <li key={f} className="rounded-full border border-border px-2.5 py-1">
              {f}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex gap-2 pt-2">
          <Link
            to="/buat"
            search={{ template: template.id }}
            className="bg-gradient-brand flex-1 rounded-full px-4 py-2.5 text-center text-sm font-semibold text-primary-foreground"
          >
            Pakai template
          </Link>
          <Link
            to="/demo"
            search={{ template: template.id }}
            className="rounded-full border border-border px-4 py-2.5 text-sm font-semibold text-primary hover:bg-secondary"
          >
            Demo
          </Link>
        </div>
      </div>
    </article>
  );
}
