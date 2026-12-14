import { Fragment } from "react";
import { ActionLink } from "@/components/site/action-link";
import type { Dictionary } from "@/content";
import { pagePath, type Locale } from "@/lib/i18n/routes";

// The About manifesto: the sentence in large type, its words lighting up as the visitor
// scrolls. Its key words turn to the signal gradient, and a glass tag for each one appears
// beside it (the scroll loop marks lit words with data-lit). A faint globe sits behind.
// Without motion everything is shown at once.
export function About({
  lang,
  dict,
  showLink = true,
}: {
  lang: Locale;
  dict: Dictionary;
  showLink?: boolean;
}) {
  const { about } = dict;
  const used = new Set<number>();
  const keyOf = (word: string) => {
    const plain = word.toLowerCase();
    const k = about.keys.findIndex((key, i) => !used.has(i) && plain.includes(key.toLowerCase()));
    if (k >= 0) used.add(k);
    return k;
  };

  return (
    <section className="section about-manifesto relative isolate overflow-hidden">
      <AboutGlobe />
      <div className="wrap">
        <h2 className="font-mono text-[0.8125rem] font-normal uppercase tracking-[0.12em] text-muted-foreground">{about.label}</h2>
        <div className="mt-8 grid gap-10 lg:mt-10 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:gap-12">
          <p data-words="" className="about-statement">
            {about.statement.split(" ").map((word, index) => {
              const k = keyOf(word);
              return (
                <Fragment key={index}>
                  <span data-word="" data-key={k >= 0 ? k : undefined} className={k >= 0 ? "about-key" : undefined}>{word}</span>{" "}
                </Fragment>
              );
            })}
          </p>
          <ul className="about-tags">
            {about.tags.map((tag, i) => (
              <li key={tag} data-key={i} className="about-tag liquid" style={{ "--hue": `var(--d${i + 2})` } as React.CSSProperties}>
                <span aria-hidden="true" className="about-tag-check">
                  <svg viewBox="0 0 16 16" width="14" height="14"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </span>
                {tag}
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-12 grid gap-5 md:mt-16 md:grid-cols-[minmax(0,6fr)_minmax(0,3fr)] md:items-end md:gap-10">
          <p data-reveal="" className="type-lead max-w-[56ch] text-muted-foreground">
            {about.text}
          </p>
          {showLink && (
            <div data-reveal="" className="md:justify-self-end">
              <ActionLink href={pagePath(lang, "company")}>{about.link}</ActionLink>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/** A faint wireframe globe that turns slowly behind the manifesto. */
function AboutGlobe() {
  return (
    <svg aria-hidden="true" viewBox="-110 -110 220 220" className="about-globe">
      <g>
        <circle r="100" />
        {/* Meridians that widen and narrow in turn, so the globe seems to turn on itself. */}
        {[0, 1, 2, 3, 4, 5].map((m) => (
          <ellipse key={`m${m}`} rx="100" ry="100">
            <animate attributeName="rx" values="100;0;100" dur="36s" begin={`${-m * 6}s`} repeatCount="indefinite" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" />
          </ellipse>
        ))}
        {[-70, -40, 0, 40, 70].map((y) => (
          <ellipse key={`p${y}`} cy={y} rx={Math.sqrt(100 * 100 - y * y)} ry={Math.sqrt(100 * 100 - y * y) * 0.18} />
        ))}
      </g>
      <circle className="about-globe-dot" cx="-38" cy="-52" r="2.4" />
      <circle className="about-globe-dot" cx="56" cy="-18" r="2.4" />
      <circle className="about-globe-dot" cx="12" cy="64" r="2.4" />
    </svg>
  );
}
