"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ActionLink } from "@/components/site/action-link";
import { IsoScene } from "@/components/solutions/iso-scenes";
import { cn } from "@/lib/utils";

export type ShowcaseDivision = { name: string; short: string; text: string; href: string; services: string[] };

const STEP_MS = 6500;
const pad = (n: number) => String(n + 1).padStart(2, "0");

// The six divisions as a showcase: the names on the left, a liquid-glass stage on the right
// with the division's own illustration lit in its color, a large numeral and its main services.
// It moves on by itself while it is on screen, until the visitor picks a division.
// On phones, the same stages become cards that scroll sideways.
export function DivisionsShowcase({ items, explore, hint }: { items: ShowcaseDivision[]; explore: string; hint: string }) {
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false); // hover or focus: pause
  const [chosen, setChosen] = useState(false); // a click: stop for good
  const [visible, setVisible] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const running = visible && !held && !chosen;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!running || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => setActive((i) => (i + 1) % items.length), STEP_MS);
    return () => window.clearTimeout(id);
  }, [running, active, items.length]);

  const pick = useCallback((i: number) => { setActive(i); setChosen(true); }, []);
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const next = (active + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length;
    pick(next);
    root.current?.querySelector<HTMLButtonElement>(`[data-tab="${next}"]`)?.focus();
  };

  const d = items[active];
  return (
    <div ref={root} className="divisions-showcase" style={{ "--hue": `var(--d${active + 1})` } as React.CSSProperties}>
      {/* The division's color, as a slow light behind the section. */}
      <div aria-hidden="true" className="divisions-aura" />

      {/* Desktop: list + stage */}
      <div className="hidden gap-12 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] xl:gap-16">
        <div role="tablist" aria-orientation="vertical" aria-label={hint} onKeyDown={onKey}
          onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}
          className="flex flex-col justify-center">
          {items.map((item, i) => {
            const on = i === active;
            return (
              <button key={item.short} type="button" role="tab" data-tab={i} id={`division-tab-${i}`} aria-selected={on} aria-controls="division-stage"
                tabIndex={on ? 0 : -1} onClick={() => pick(i)} onMouseEnter={() => setActive(i)}
                className={cn("division-tab group", on && "is-on")} style={{ "--tab-hue": `var(--d${i + 1})` } as React.CSSProperties}>
                <span className="division-tab-index">{pad(i)}</span>
                <span className="division-tab-name">{item.name}</span>
                <span aria-hidden="true" className="division-tab-track">
                  <span key={`${active}-${running}`} className={cn("division-tab-bar", on && running && "is-running")} style={{ animationDuration: `${STEP_MS}ms` }} />
                </span>
              </button>
            );
          })}
        </div>

        <div id="division-stage" role="tabpanel" aria-labelledby={`division-tab-${active}`} className="liquid division-stage">
          <span aria-hidden="true" className="division-stage-numeral">{pad(active)}</span>
          <div aria-hidden="true" className="division-stage-glow" />
          <div key={active} className="division-stage-art">
            <IsoScene index={active} />
          </div>
          <div key={`t${active}`} className="division-stage-copy">
            <p className="division-stage-kicker"><span className="division-dot" />{d.short}</p>
            <p className="max-w-[46ch] text-[1.0625rem] leading-relaxed text-muted-foreground">{d.text}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {d.services.map((s) => <li key={s} className="division-chip">{s}</li>)}
            </ul>
            <ActionLink href={d.href} className="mt-6">{explore}</ActionLink>
          </div>
        </div>
      </div>

      {/* Phones and tablets: cards that scroll sideways */}
      <ul className="division-cards lg:hidden">
        {items.map((item, i) => (
          <li key={item.short} className="liquid division-card" style={{ "--hue": `var(--d${i + 1})` } as React.CSSProperties}>
            <span aria-hidden="true" className="division-stage-numeral">{pad(i)}</span>
            <div aria-hidden="true" className="division-stage-glow" />
            <div className="division-card-art"><IsoScene index={i} /></div>
            <p className="division-stage-kicker"><span className="division-dot" />{item.short}</p>
            <h3 className="division-card-name">{item.name}</h3>
            <p className="mt-2 text-[0.98rem] leading-relaxed text-muted-foreground">{item.text}</p>
            <ActionLink href={item.href} className="mt-5">{explore}</ActionLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
