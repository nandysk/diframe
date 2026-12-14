"use client";

import { ArrowUpRightIcon, CaretLeftIcon, CaretRightIcon, XIcon } from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useRef, useState, type ReactNode } from "react";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { badgeVariants } from "@/components/ui/badge";
import { BrowserFrame } from "@/components/showcase/device-frames";
import type { Dictionary } from "@/content";
import { groupShowcase, pageOrder } from "@/lib/showcase";
import { cn } from "@/lib/utils";

type Showcase = Dictionary["showcase"];
type Item = Showcase["items"][number];

function Gallery({ showcase, type }: { showcase: Showcase; type: string | null }) {
  const pathname = usePathname();
  const { page, items, projects } = showcase;
  // Only types that have pieces get a filter, and the filters only appear once there are two.
  const filters = Object.entries(page.types).filter(([key]) => items.some((item) => item.type === key));
  const active = filters.some(([key]) => key === type) ? type : null;
  const groups = groupShowcase(items.filter((item) => !active || item.type === active));
  const viewable = pageOrder(groups).filter((item) => item.image);

  const [open, setOpen] = useState<number | null>(null);
  const touchStart = useRef<number | null>(null);
  const current: Item | undefined = open === null ? undefined : viewable[open];

  const step = (by: number) => {
    setOpen((index) => (index === null ? index : (index + by + viewable.length) % viewable.length));
  };

  const filterLink = (href: string, label: string, isActive: boolean) => (
    <Link
      key={label}
      href={href}
      scroll={false}
      aria-current={isActive ? "true" : undefined}
      className={cn(
        badgeVariants({ variant: isActive ? "default" : "outline" }),
        "h-auto min-h-11 whitespace-normal px-5 py-2 text-[0.9375rem] font-medium",
      )}
    >
      {label}
    </Link>
  );

  return (
    <>
      {filters.length > 1 && (
        <nav aria-label={page.filterLabel} className="flex flex-wrap gap-2">
          {filterLink(pathname, page.all, !active)}
          {filters.map(([key, label]) => filterLink(`${pathname}?type=${key}`, label, active === key))}
        </nav>
      )}

      <div className={cn("grid gap-6 md:gap-8", filters.length > 1 && "mt-8")}>
        {groups.map(({ project, cover, rest }) => {
          const details = projects[project as keyof typeof projects];
          // Each frame opens the full-size screenshot in the viewer.
          // The button's label describes the screenshot, so the image inside needs no description of its own.
          const opens = (item: Item, children: ReactNode) =>
            item.image ? (
              <button
                type="button"
                aria-label={`${page.open}: ${item.caption || item.alt}`}
                onClick={() => setOpen(viewable.indexOf(item))}
                className="block w-full cursor-zoom-in rounded-[14px] text-left"
              >
                {children}
              </button>
            ) : (
              children
            );

          const second = rest[0];
          const number = String(groups.findIndex((g) => g.project === project) + 1).padStart(2, "0");
          const flip = groups.findIndex((g) => g.project === project) % 2 === 1;

          return (
            <section
              key={project}
              aria-labelledby={`project-${project}`}
              className="liquid showcase-card duration-500 animate-in fade-in-0"
              style={{ "--hue": details?.tint ?? "var(--d3)" } as React.CSSProperties}
            >
              <span aria-hidden="true" className={cn("showcase-numeral", flip && "lg:left-auto lg:right-[0.02em]")}>{number}</span>
              <div aria-hidden="true" className="showcase-glow" />
              <div className={cn("showcase-copy", flip && "lg:order-last")}>
                <h2 id={`project-${project}`} className="flex items-center gap-4 text-[clamp(1.75rem,3vw,2.75rem)] font-medium leading-[1.08] tracking-[-0.03em]">
                  {details?.logo && (
                    <Image src={details.logo} alt="" width={56} height={56} unoptimized className="size-12 shrink-0 rounded-[14px] md:size-14" />
                  )}
                  {details?.name}
                </h2>
                <p className="mt-5 max-w-[46ch] text-[1.0625rem] leading-relaxed text-muted-foreground">{details?.text}</p>
                {details?.site && (
                  <a href={`https://${details.site}`} target="_blank" rel="noopener noreferrer" className="action-link mt-7">
                    <span>{page.visit}</span>
                    <span aria-hidden="true" className="action-link-icon"><ArrowUpRightIcon size={16} weight="bold" /></span>
                  </a>
                )}
              </div>

              <div className={cn("showcase-shots", second && "has-second")}>
                {cover && opens(
                  cover,
                  <BrowserFrame site={details?.site ?? ""} src={cover.image} alt="" sizes="(min-width: 1280px) 720px, 90vw" />,
                )}
                {second && (
                  <div className="showcase-second">
                    {opens(
                      second,
                      <BrowserFrame site={details?.site ?? ""} src={second.image} alt="" sizes="(min-width: 1280px) 380px, 50vw" />,
                    )}
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>

      <Dialog open={open !== null} onOpenChange={(isOpen) => !isOpen && setOpen(null)}>
        <DialogContent
          className="flex flex-col p-4 text-white md:p-6"
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") step(1);
            if (event.key === "ArrowLeft") step(-1);
          }}
          onTouchStart={(event) => {
            touchStart.current = event.touches[0].clientX;
          }}
          onTouchEnd={(event) => {
            if (touchStart.current === null) return;
            const moved = event.changedTouches[0].clientX - touchStart.current;
            touchStart.current = null;
            if (Math.abs(moved) > 48) step(moved < 0 ? 1 : -1);
          }}
        >
          <div className="flex items-start justify-between gap-4">
            <DialogTitle className="min-h-11 pt-2 text-[1.0625rem]">{current?.caption || current?.alt}</DialogTitle>
            <DialogClose aria-label={page.close} className="icon-button shrink-0 text-white hover:bg-white/15">
              <XIcon size={22} weight="light" />
            </DialogClose>
          </div>
          <div className="relative mt-3 min-h-0 flex-1">
            {current && (
              <Image src={current.image} alt={current.alt} fill sizes="100vw" className="object-contain" />
            )}
          </div>
          {viewable.length > 1 && (
            <div className="mt-3 flex justify-center gap-2">
              <button
                type="button"
                aria-label={page.previous}
                onClick={() => step(-1)}
                className="icon-button text-white hover:bg-white/15"
              >
                <CaretLeftIcon size={22} weight="light" />
              </button>
              <button
                type="button"
                aria-label={page.next}
                onClick={() => step(1)}
                className="icon-button text-white hover:bg-white/15"
              >
                <CaretRightIcon size={22} weight="light" />
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function GalleryFromAddress({ showcase }: { showcase: Showcase }) {
  return <Gallery showcase={showcase} type={useSearchParams().get("type")} />;
}

// Each filter has its own shareable address, such as /en/showcase?type=graphics.
export function ShowcaseGallery({ showcase }: { showcase: Showcase }) {
  return (
    <Suspense fallback={<Gallery showcase={showcase} type={null} />}>
      <GalleryFromAddress showcase={showcase} />
    </Suspense>
  );
}
