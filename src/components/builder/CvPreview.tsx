"use client";

import { useEffect, useRef, useState } from "react";
import type { CVData } from "@/lib/cv/types";
import { cvLabels } from "@/lib/cv/types";
import { contactLine, dateRange, eduMeta, expMeta, skillGroups } from "@/lib/cv/format";

/** Width the page is laid out at, so its lines and its length match the exported A4 page. */
const PAGE_WIDTH = 720;
/** Narrower than this (phones), a scaled page would be unreadable: the text keeps its size and the page grows. */
const MIN_SCALED = 480;

/** Live A4-style preview. Mirrors the Word/PDF export layout (single column, standard headings). */
export function CvPreview({ cv }: { cv: CVData }) {
  const p = cv.personal;
  const contact = contactLine(cv);
  const L = cvLabels(cv);
  const frame = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth >= MIN_SCALED ? Math.min(1, el.clientWidth / PAGE_WIDTH) : null);
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    fit();
    return () => ro.disconnect();
  }, []);

  const Heading = ({ children }: { children: React.ReactNode }) => (
    <h2 className="mt-5 mb-2 border-b-[1.5px] border-black pb-1 font-sans text-[12.5px] font-bold tracking-[0.06em] text-black uppercase">
      {children}
    </h2>
  );

  return (
    <div ref={frame} className="w-full">
    <article
      id="cv-print"
      dir="ltr"
      className="mx-auto aspect-[210/297] w-full max-w-[720px] bg-white px-[7%] py-[6%] font-sans text-[11.5px] leading-[1.5] text-ink shadow-lift ring-1 ring-line sm:text-[12px]"
      style={{ fontFamily: "Calibri, Carlito, var(--font-inter), sans-serif", ...(scale ? { width: PAGE_WIDTH, zoom: scale } : {}) }}
      aria-label={cv.lang === "fr" ? "Aperçu du CV" : "CV preview"}
      lang={cv.lang === "fr" ? "fr" : "en"}
    >
      <h1 className="font-sans text-[24px] leading-tight font-bold text-black">{p.fullName || L.fullName}</h1>
      {p.title && <p className="mt-0.5 text-[13.5px] text-black">{p.title}</p>}
      {contact && <p className="mt-1 text-[11px] text-[#4A5A53]">{contact}</p>}

      {cv.sections.map((s) => {
        if (!s.visible) return null;
        switch (s.type) {
          case "summary":
            return cv.summary.trim() ? (
              <section key={s.id}>
                <Heading>{s.title}</Heading>
                <p className="whitespace-pre-line">{cv.summary}</p>
              </section>
            ) : null;
          case "experience":
            return cv.experience.length ? (
              <section key={s.id}>
                <Heading>{s.title}</Heading>
                {cv.experience.map((x) => (
                  <div key={x.id} className="mb-2.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-sans text-[12.5px] font-bold text-black">{x.role || L.jobTitle}</h3>
                      <span className="shrink-0 text-[11px] text-[#4A5A53]">{dateRange(x.start, x.end, x.current, cv)}</span>
                    </div>
                    {expMeta(x) && <p className="text-[11px] text-[#4A5A53] italic">{expMeta(x)}</p>}
                    <ul className="mt-1 list-disc space-y-0.5 pl-4 marker:text-black">
                      {x.bullets.filter((b) => b.trim()).map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </section>
            ) : null;
          case "education":
            return cv.education.length ? (
              <section key={s.id}>
                <Heading>{s.title}</Heading>
                {cv.education.map((x) => (
                  <div key={x.id} className="mb-2">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-sans text-[12.5px] font-bold text-black">{x.degree || L.degree}</h3>
                      <span className="shrink-0 text-[11px] text-[#4A5A53]">{dateRange(x.start, x.end)}</span>
                    </div>
                    {eduMeta(x) && <p className="text-[11px] text-[#4A5A53] italic">{eduMeta(x)}</p>}
                    {x.details && <p>{x.details}</p>}
                  </div>
                ))}
              </section>
            ) : null;
          case "skills":
            return skillGroups(cv).length ? (
              <section key={s.id}>
                <Heading>{s.title}</Heading>
                {skillGroups(cv).map((g) => (
                  <p key={g.title} className="mb-1">
                    <strong className="font-semibold text-ink">{g.title}{cvLabels(cv).colon}</strong> {g.items.join("  •  ")}
                  </p>
                ))}
              </section>
            ) : null;
          case "certifications":
            return cv.certifications.length ? (
              <section key={s.id}>
                <Heading>{s.title}</Heading>
                <ul className="list-disc space-y-0.5 pl-4 marker:text-black">
                  {cv.certifications.map((c) => (
                    <li key={c.id}>{[c.name, c.issuer, c.year].filter(Boolean).join(" — ")}</li>
                  ))}
                </ul>
              </section>
            ) : null;
          case "languages":
            return cv.languages.length ? (
              <section key={s.id}>
                <Heading>{s.title}</Heading>
                <p>{cv.languages.map((l) => [l.name, l.level].filter(Boolean).join(" — ")).join("   |   ")}</p>
              </section>
            ) : null;
          case "custom": {
            const items = cv.custom[s.id] || [];
            return items.length ? (
              <section key={s.id}>
                <Heading>{s.title}</Heading>
                {items.map((c) => (
                  <div key={c.id} className="mb-2">
                    {c.heading && <h3 className="font-sans text-[12.5px] font-bold text-black">{c.heading}</h3>}
                    {c.subheading && <p className="text-[11px] text-[#4A5A53] italic">{c.subheading}</p>}
                    {c.body && <p className="whitespace-pre-line">{c.body}</p>}
                  </div>
                ))}
              </section>
            ) : null;
          }
        }
      })}
    </article>
    </div>
  );
}
