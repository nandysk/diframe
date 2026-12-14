import Image from "next/image";
import { BrowserFrame } from "@/components/showcase/device-frames";
import { ActionLink } from "@/components/site/action-link";
import { RevealText, order } from "@/components/site/motion";
import type { Dictionary } from "@/content";
import { pagePath, type Locale } from "@/lib/i18n/routes";
import { groupShowcase } from "@/lib/showcase";

// Three websites side by side, each in a glass card with its number, its brand color and its homepage.
// The other pages are on the Showcase page.
const SHOWN = 3;

export function ShowcaseStrip({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const { showcase } = dict;
  const groups = groupShowcase(showcase.items)
    .filter((group) => group.cover)
    .slice(0, SHOWN);

  return (
    <section className="section">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
          <div>
            <RevealText text={showcase.title} className="type-section" />
            <p data-reveal="" className="type-lead mt-4 text-muted-foreground">
              {showcase.text}
            </p>
          </div>
          <ActionLink href={pagePath(lang, "showcase")}>{showcase.link}</ActionLink>
        </div>

        <ul className="mt-12 grid gap-5 md:mt-16 lg:grid-cols-3">
          {groups.map(({ project, cover }, index) => {
            const details = showcase.projects[project as keyof typeof showcase.projects];
            if (!cover) return null;
            return (
              <li
                key={project}
                data-reveal="card"
                className="liquid showcase-tile"
                style={{ ...order(index), "--hue": details?.tint ?? "var(--d3)" } as React.CSSProperties}
              >
                <span aria-hidden="true" className="showcase-numeral showcase-tile-numeral">{String(index + 1).padStart(2, "0")}</span>
                <div aria-hidden="true" className="showcase-glow" />
                <div className="relative z-[1] pt-14">
                  <BrowserFrame
                    site={details?.site ?? ""}
                    src={cover.image}
                    alt={cover.alt}
                    sizes="(min-width: 1024px) 380px, 90vw"
                  />
                </div>
                <div className="relative z-[1] mt-6">
                  <p className="flex items-center gap-3 text-[1.25rem] font-medium tracking-[-0.02em]">
                    {details?.logo && <Image src={details.logo} alt="" width={36} height={36} unoptimized className="size-9 shrink-0 rounded-[10px]" />}
                    {details?.name}
                  </p>
                  <p className="mt-2 line-clamp-3 text-[0.9375rem] text-muted-foreground">{details?.text}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
