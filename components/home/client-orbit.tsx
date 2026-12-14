"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { BrandImage } from "@/lib/brand-assets";

export type OrbitStat = { value: string; label: string };
export type OrbitClient = { name: string; logo?: BrandImage };

const TAU = Math.PI * 2;

// Client logos circling the headline number on a slow ellipse, like the islands around the
// hero's globe: a logo grows, sharpens and comes forward as it passes in front. The orbit keeps
// turning (also on hover) and stays still with reduced motion. Phones get a grid of glass tiles.
export function ClientOrbit({ clients, lead, stats, label }: { clients: OrbitClient[]; lead: OrbitStat; stats: OrbitStat[]; label: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let angle = -Math.PI / 2;
    let last = performance.now();
    let visible = false;
    let raf = 0;
    const place = () => {
      const { width: w, height: h } = el.getBoundingClientRect();
      const rx = w * 0.4, ry = h * 0.28, cx = w / 2, cy = h * 0.42;
      items.current.forEach((li, i) => {
        if (!li) return;
        const a = angle + (i * TAU) / clients.length;
        const depth = (Math.sin(a) + 1) / 2;
        const x = cx + Math.cos(a) * rx;
        const y = cy + Math.sin(a) * ry;
        const scale = 0.68 + 0.42 * depth;
        li.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        li.style.opacity = (0.35 + 0.65 * depth).toFixed(3);
        li.style.filter = depth < 0.35 ? `blur(${((0.35 - depth) * 4).toFixed(2)}px)` : "none";
        li.style.zIndex = String(Math.round(depth * 100));
      });
    };
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (visible) angle += dt * 0.12;
      place();
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.1 });
    io.observe(el);
    place();
    if (!still) raf = requestAnimationFrame(tick);
    const ro = new ResizeObserver(place);
    ro.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, [clients.length]);

  const logo = (c: OrbitClient, big = false) =>
    c.logo ? (
      <Image src={c.logo.src} alt={c.name} width={c.logo.width} height={c.logo.height} sizes="200px"
        className={c.logo.width / c.logo.height < 2.6 ? (big ? "h-14 w-auto object-contain" : "h-11 w-auto object-contain") : (big ? "h-9 w-auto max-w-[9.5rem] object-contain" : "h-7 w-auto max-w-[8rem] object-contain")} />
    ) : <span className="text-[1rem] font-medium whitespace-nowrap">{c.name}</span>;

  return (
    <>
      {/* Desktop: the orbit */}
      <div className="liquid client-orbit hidden md:block">
        <div ref={stage} className="client-orbit-stage">
          <svg aria-hidden="true" className="client-orbit-ring" viewBox="0 0 100 100" preserveAspectRatio="none">
            <ellipse cx="50" cy="42" rx="40" ry="28" />
          </svg>
          <div className="client-orbit-center">
            <span className="client-orbit-value">{lead.value}</span>
            <span className="client-orbit-label">{lead.label}</span>
          </div>
          <ul aria-label={label}>
            {clients.map((c, i) => (
              <li key={c.name} ref={(node) => { items.current[i] = node; }} className="client-orbit-chip">{logo(c, true)}</li>
            ))}
          </ul>
        </div>
        <dl className="client-orbit-stats">
          {stats.map((s) => (
            <div key={s.label}>
              <dd className="client-orbit-stat">{s.value}</dd>
              <dt className="text-muted-foreground">{s.label}</dt>
            </div>
          ))}
        </dl>
      </div>

      {/* Phones: the numbers, then a grid of logos */}
      <div className="md:hidden">
        <dl className="grid gap-3">
          {[lead, ...stats].map((s, i) => (
            <div key={s.label} className="liquid rounded-[24px] px-6 py-5">
              <dd className={i === 0 ? "client-orbit-stat client-orbit-gradient" : "client-orbit-stat"}>{s.value}</dd>
              <dt className="mt-1 text-muted-foreground">{s.label}</dt>
            </div>
          ))}
        </dl>
        <p className="mt-8 font-mono text-[0.8125rem] uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
        <ul aria-label={label} className="mt-4 grid grid-cols-2 gap-3">
          {clients.map((c) => <li key={c.name} className="client-tile">{logo(c)}</li>)}
        </ul>
      </div>
    </>
  );
}
