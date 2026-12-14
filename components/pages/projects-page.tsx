import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import Link from "next/link";
import { Closing } from "@/components/home/closing";
import { GlassStage, order } from "@/components/site/motion";
import { ParticleField } from "@/components/site/particle-field";
import { PageHero } from "@/components/site/page-hero";
import { Badge, badgeVariants } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Dictionary } from "@/content";
import { cn } from "@/lib/utils";
import { divisionPath, type Locale } from "@/lib/i18n/routes";

// Real pictures of each product, taken from its own landing page.
const VISUALS: Record<string, { src: string; width: number; height: number; framed: boolean }> = {
  erp: { src: "/projects/infini-erp-app.webp", width: 1110, height: 800, framed: false },
  fleet: { src: "/projects/diframe-fleet-app.webp", width: 1800, height: 1176, framed: false },
  web: { src: "/projects/diframe-software-site.webp", width: 1600, height: 1000, framed: true },
};

function ProjectVisual({ kind, alt }: { kind: string; alt: string }) {
  const v = VISUALS[kind];
  if (!v) return null;
  const image = <Image src={v.src} alt={alt} width={v.width} height={v.height} sizes="(min-width: 1024px) 560px, 100vw" className="h-auto w-full" />;
  if (!v.framed) return <div className="project-visual">{image}</div>;
  return (
    <div className="project-visual project-browser">
      <div className="project-browser-bar" aria-hidden="true"><span /><span /><span /></div>
      {image}
    </div>
  );
}

export function ProjectsPage({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const { projects, divisions } = dict;
  const { page } = projects;

  return (
    <>
      <PageHero title={page.title} text={page.text} />

      <section data-surface="dark" className="relative isolate overflow-hidden pb-[clamp(72px,10vw,152px)]">
        <GlassStage variant="wide" />
        <ParticleField />
        <div className="wrap grid gap-5">
          {projects.items.map((project, index) => {
            const steps = [
              { label: page.need, text: project.need },
              { label: page.built, text: project.built },
              { label: page.result, text: project.result },
            ].filter((step) => step.text);

            return (
              <Card
                key={project.kind}
                id={project.kind}
                variant="glass"
                data-reveal="card"
                style={order(0)}
                className="scroll-mt-28 gap-8 rounded-[32px] p-6 text-base md:rounded-[40px] md:p-10 lg:grid lg:grid-cols-2 lg:items-center lg:gap-16 lg:p-14"
              >
                <div className={index % 2 ? "lg:order-last" : ""}>
                  <ProjectVisual kind={project.kind} alt={project.imageAlt} />
                </div>
                <div>
                  <div className="flex flex-wrap gap-2">
                    <Badge
                      variant="outline"
                      className="h-auto whitespace-normal border-white/25 px-3 py-1 text-[0.8125rem] font-medium"
                    >
                      {project.category}
                    </Badge>
                    {project.client && (
                      <Badge className="h-auto whitespace-normal bg-white/12 px-3 py-1 text-[0.8125rem] font-medium text-foreground">
                        {project.client}
                      </Badge>
                    )}
                  </div>
                  <h2 className="mt-5 flex items-center gap-4 text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.1] tracking-[-0.03em]">
                    {project.logo && (
                      <Image src={project.logo} alt="" width={56} height={56} unoptimized className="size-12 shrink-0 rounded-[14px] md:size-14" />
                    )}
                    {project.name}
                  </h2>
                  <dl className="mt-6 grid gap-4">
                    {steps.map((step) => (
                      <div key={step.label}>
                        <dt className="text-[0.9375rem] font-semibold">{step.label}</dt>
                        <dd className="mt-1 max-w-[50ch] text-muted-foreground">{step.text}</dd>
                      </div>
                    ))}
                  </dl>
                  {project.url && (
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noopener"
                      className={cn(buttonVariants({ variant: "glass", size: "pillSm" }), "mt-6")}
                    >
                      {page.visit}
                      <ArrowUpRightIcon aria-hidden="true" size={18} />
                    </a>
                  )}
                  <div className="mt-6">
                    <p className="text-[0.9375rem] font-semibold">{page.related}</p>
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {project.divisions.map((division) => (
                        <li key={division}>
                          <Link
                            href={divisionPath(lang, division)}
                            className={cn(
                              badgeVariants({ variant: "outline" }),
                              "h-auto min-h-11 whitespace-normal border-white/25 px-4 py-2 text-[0.875rem] font-medium hover:bg-white/10",
                            )}
                          >
                            {divisions.items[division].short}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      <Closing lang={lang} dict={dict} />
    </>
  );
}
