import type { CVData } from "@/lib/cv/types";
import { contactLine, dateRange, eduMeta, expMeta, skillGroups } from "@/lib/cv/format";

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");

function Marked({ text, keywords }: { text: string; keywords: string[] }) {
  if (!keywords.length || !text) return <>{text}</>;
  const sorted = [...keywords].filter(Boolean).sort((a, b) => b.length - a.length);
  const re = new RegExp(`(${sorted.map(escapeRe).join("|")})`, "gi");
  const parts = text.split(re);
  return (
    <>
      {parts.map((p, i) =>
        sorted.some((k) => k.toLowerCase() === p.toLowerCase()) ? (
          <mark key={i} className="rounded bg-fresh/25 px-0.5 font-semibold text-forest">
            {p}
          </mark>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

/**
 * Compact CV rendering for side-by-side comparison.
 * `changed` lines (not present in the original) get a green rail; `keywords` are highlighted.
 */
export function HighlightedCv({ cv, compareTo, keywords = [] }: { cv: CVData; compareTo?: CVData; keywords?: string[] }) {
  const origLines = new Set<string>();
  if (compareTo) {
    origLines.add(compareTo.summary.trim());
    compareTo.experience.forEach((x) => x.bullets.forEach((b) => origLines.add(b.trim())));
  }
  const changed = (s: string) => !!compareTo && !origLines.has(s.trim());
  const rail = (s: string) => (changed(s) ? "border-l-[3px] border-fresh bg-fresh-50/70 pl-2 -ml-[11px]" : "");

  const H = ({ children }: { children: React.ReactNode }) => (
    <h4 className="mt-4 mb-1.5 border-b border-forest/60 pb-0.5 text-[11.5px] font-bold tracking-wider text-forest uppercase">{children}</h4>
  );

  return (
    <div dir="ltr" className="text-[13px] leading-relaxed text-ink">
      <p className="font-display text-lg font-bold">{cv.personal.fullName}</p>
      {cv.personal.title && (
        <p className={`text-forest ${compareTo && compareTo.personal.title !== cv.personal.title ? "font-semibold" : ""}`}>{cv.personal.title}</p>
      )}
      <p className="text-xs text-muted">{contactLine(cv)}</p>
      {cv.sections.map((s) => {
        if (!s.visible) return null;
        if (s.type === "summary" && cv.summary)
          return (
            <div key={s.id}>
              <H>{s.title}</H>
              <p className={`rounded-r ${rail(cv.summary)}`}>
                <Marked text={cv.summary} keywords={keywords} />
              </p>
            </div>
          );
        if (s.type === "experience" && cv.experience.length)
          return (
            <div key={s.id}>
              <H>{s.title}</H>
              {cv.experience.map((x) => (
                <div key={x.id} className="mb-2">
                  <p className="font-semibold">
                    {x.role} <span className="font-normal text-muted">· {dateRange(x.start, x.end, x.current, cv)}</span>
                  </p>
                  <p className="text-xs text-muted italic">{expMeta(x)}</p>
                  <ul className="mt-1 space-y-1">
                    {x.bullets.map((b, i) => (
                      <li key={i} className={`flex gap-1.5 rounded-r ${rail(b)}`}>
                        <span className="text-forest">•</span>
                        <span>
                          <Marked text={b} keywords={keywords} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          );
        if (s.type === "education" && cv.education.length)
          return (
            <div key={s.id}>
              <H>{s.title}</H>
              {cv.education.map((x) => (
                <p key={x.id}>
                  <span className="font-semibold">{x.degree}</span> — {eduMeta(x)} {dateRange(x.start, x.end) && `(${dateRange(x.start, x.end)})`}
                </p>
              ))}
            </div>
          );
        if (s.type === "skills" && skillGroups(cv).length)
          return (
            <div key={s.id}>
              <H>{s.title}</H>
              {skillGroups(cv).map((g) => (
                <div key={g.title} className="mb-1.5">
                  <p className="mb-1 text-xs font-semibold text-ink">{g.title}</p>
                  <div className="flex flex-wrap gap-1">
                    {g.items.map((k) => {
                      const kw = keywords.some((w) => w.toLowerCase() === k.toLowerCase() || k.toLowerCase().includes(w.toLowerCase()));
                      return (
                        <span key={k} className={`rounded px-1.5 py-0.5 text-xs ${kw ? "bg-fresh/25 font-semibold text-forest" : "bg-canvas"}`}>
                          {k}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          );
        if (s.type === "certifications" && cv.certifications.length)
          return (
            <div key={s.id}>
              <H>{s.title}</H>
              {cv.certifications.map((c) => (
                <p key={c.id}>{[c.name, c.issuer, c.year].filter(Boolean).join(" — ")}</p>
              ))}
            </div>
          );
        if (s.type === "languages" && cv.languages.length)
          return (
            <div key={s.id}>
              <H>{s.title}</H>
              <p>{cv.languages.map((l) => `${l.name} — ${l.level}`).join(" | ")}</p>
            </div>
          );
        if (s.type === "custom" && (cv.custom[s.id] || []).length)
          return (
            <div key={s.id}>
              <H>{s.title}</H>
              {(cv.custom[s.id] || []).map((c) => (
                <p key={c.id}>
                  <span className="font-semibold">{c.heading}</span> {c.subheading && `— ${c.subheading}`} {c.body}
                </p>
              ))}
            </div>
          );
        return null;
      })}
    </div>
  );
}
