import { DivisionsShowcase } from "@/components/home/divisions-showcase";
import { RevealText } from "@/components/site/motion";
import type { Dictionary } from "@/content";
import { divisionPath, type Locale } from "@/lib/i18n/routes";

export function Divisions({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const items = dict.divisions.items.map((division, index) => ({
    name: division.name,
    short: division.short,
    text: division.text,
    href: divisionPath(lang, index),
    services: (dict.solutions.items[index]?.services ?? []).slice(0, 3).map((service) => service.name),
  }));
  return (
    <section className="section relative isolate overflow-hidden pt-0">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <RevealText text={dict.divisions.title} className="type-section max-w-[20ch]" />
          <p className="hidden font-mono text-[0.8125rem] uppercase tracking-[0.12em] text-muted-foreground lg:block">{dict.divisions.hint} ↓</p>
        </div>
        <div className="mt-12 md:mt-16">
          <DivisionsShowcase items={items} explore={dict.divisions.explore} hint={dict.divisions.hint} />
        </div>
      </div>
    </section>
  );
}
