"use client";

import { usePathname } from "next/navigation";
import { ConstellationField } from "@/components/constellation/ConstellationField";
import { splitPath } from "@/i18n/config";

/**
 * First-impression pages: their stars move and react to the pointer. Everywhere else the stars
 * are a still picture, so nothing moves behind forms and long texts, or slows down video recording.
 */
const LIVE_PAGES = ["/", "/jobs", "/scholarships", "/employers", "/about"];

/**
 * Page content, on the dark star background (one sky behind the whole page); the "on-dark" rules
 * in globals.css adapt the text colours to it.
 */
export function SiteMain({ children }: { children: React.ReactNode }) {
  const { path } = splitPath(usePathname() || "/");
  return (
    <main id="main" className="on-dark relative isolate overflow-x-clip">
      {/* h-lvh: a phone's address bar sliding away must not resize the picture. */}
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 -z-20 h-lvh bg-[#04130f] print:hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_80%_at_65%_35%,#0b3b30_0%,#062019_55%,#04130f_100%)]" />
        {LIVE_PAGES.includes(path) ? (
          <ConstellationField className={path === "/" ? "opacity-90" : "opacity-70"} />
        ) : (
          <div className="absolute inset-0 bg-[url(/bg/stars.svg)] bg-cover bg-center opacity-70" />
        )}
      </div>
      {children}
    </main>
  );
}
