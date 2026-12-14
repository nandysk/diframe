import Link from "next/link";
import { AudiencesEditorial } from "@/components/home/audiences-editorial";
import { GlassStage, RevealText } from "@/components/site/motion";
import { ParticleField } from "@/components/site/particle-field";
import { buttonVariants } from "@/components/ui/button";
import type { Dictionary } from "@/content";
import { pagePath, type Locale } from "@/lib/i18n/routes";

export function Audiences({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const { audiences } = dict;

  return (
    <section id="who-we-serve" data-surface="dark" className="section relative isolate overflow-hidden">
      <GlassStage variant="wide" />
      <ParticleField />
      <div className="wrap">
        <div className="grid gap-5 lg:grid-cols-2 lg:items-end lg:gap-16">
          <RevealText text={audiences.title} className="type-section max-w-[16ch]" />
          <p data-reveal="" className="type-lead max-w-[46ch] text-[#c7c8ce]">
            {audiences.text}
          </p>
        </div>

        <div data-reveal="" className="mt-12 md:mt-16">
          <AudiencesEditorial items={audiences.items.map(({ kind, name, text }) => ({ kind, name, text }))} />
        </div>

        <div data-reveal="" className="mt-10 md:mt-12">
          <Link href={pagePath(lang, "contact")} className={buttonVariants({ variant: "glass", size: "pill" })}>
            {audiences.action}
          </Link>
        </div>
      </div>
    </section>
  );
}
