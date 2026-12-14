"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { AudienceScene } from "@/components/home/audience-scenes";
import { cn } from "@/lib/utils";

export type AudienceItem = { kind: string; name: string; text: string };

// The three sizes of organization as large typographic rows. The row in focus lights up,
// the others step back, and its illustration glides alongside it in a glow of its color.
// On phones every row shows its illustration and text.
export function AudiencesEditorial({ items }: { items: AudienceItem[] }) {
  const [active, setActive] = useState(0);
  const [y, setY] = useState(0);
  const rows = useRef<(HTMLLIElement | null)[]>([]);
  const list = useRef<HTMLUListElement>(null);

  useLayoutEffect(() => {
    const place = () => {
      const row = rows.current[active];
      const box = list.current;
      if (!row || !box) return;
      setY(row.offsetTop + row.offsetHeight / 2);
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [active]);

  return (
    <div className="audience-editorial" style={{ "--hue": `var(--d${active * 2 + 1})` } as React.CSSProperties}>
      <ul ref={list} className="audience-rows">
        {items.map((item, i) => (
          <li
            key={item.kind}
            ref={(node) => { rows.current[i] = node; }}
            className={cn("audience-row", i === active && "is-on")}
            style={{ "--row-hue": `var(--d${i * 2 + 1})` } as React.CSSProperties}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            tabIndex={0}
          >
            <div className="audience-row-art lg:hidden"><AudienceScene kind={item.kind} index={i * 2} /></div>
            <span className="audience-row-index">{String(i + 1).padStart(2, "0")}</span>
            <div className="min-w-0">
              <h3 className="audience-row-name">{item.name}</h3>
              <p className="audience-row-text">{item.text}</p>
            </div>
          </li>
        ))}
      </ul>

      {/* Desktop: the illustration that follows the row in focus */}
      <div aria-hidden="true" className="audience-float hidden lg:block" style={{ transform: `translateY(${y}px) translateY(-50%)` }}>
        <div className="audience-float-glow" />
        <div key={active} className="audience-float-art"><AudienceScene kind={items[active].kind} index={active * 2} /></div>
      </div>
    </div>
  );
}
