import { ClientOrbit } from "@/components/home/client-orbit";
import { GlassStage, RevealText } from "@/components/site/motion";
import type { Dictionary } from "@/content";
import { clientLogos } from "@/lib/brand-assets";

export function Proof({ dict }: { dict: Dictionary }) {
  const { proof } = dict;
  const [lead, ...stats] = proof.stats.map((s) => ({ value: s.value, label: s.label }));
  const clients = proof.clients.map((name) => ({ name, logo: clientLogos[name] }));

  return (
    <section className="section relative isolate overflow-clip pt-0">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <RevealText text={proof.title} className="type-section max-w-[22ch]" />
          <p className="hidden font-mono text-[0.8125rem] uppercase tracking-[0.12em] text-muted-foreground md:block">{proof.clientsLabel}</p>
        </div>
        <div data-reveal="card" className="relative isolate mt-10 md:mt-14">
          <GlassStage open />
          <ClientOrbit clients={clients} lead={lead} stats={stats} label={proof.clientsLabel} />
        </div>
      </div>
    </section>
  );
}
