import Link from "next/link";
import { lp, pick, type Lang } from "@/i18n/config";

/**
 * The DZHire logo: D and Z in one shape, a small constellation drifting in its green part, and a gold
 * "recording" dot. The files are in public/brand ("dark"/"light" = the background they are made for).
 * Visitors who prefer less motion get the still drawing.
 */
function LogoImage({ name, width, height, className = "" }: { name: "logo-dark" | "logo-light" | "mark-dark"; width: number; height: number; className?: string }) {
  return (
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcSet={`/brand/${name}.svg`} />
      {/* eslint-disable-next-line @next/next/no-img-element -- an animated SVG has nothing to optimize */}
      <img src={`/brand/${name}-live.svg`} alt="" width={width} height={height} className={className} />
    </picture>
  );
}

/** The symbol alone, for dark backgrounds. */
export function LogoMark({ size = 32, className = "" }: { size?: number; className?: string }) {
  return <LogoImage name="mark-dark" width={Math.round((size * 99) / 96)} height={size} className={className} />;
}

/** `light` = light lettering, for dark backgrounds. */
export function Logo({ className = "", light = false, lang = "en" }: { className?: string; light?: boolean; lang?: Lang }) {
  return (
    <Link
      href={lp(lang, "/")}
      className={`inline-flex min-h-11 shrink-0 items-center ${className}`}
      aria-label={pick(lang, "DZHire home", "Accueil DZHire", "الصفحة الرئيسية لموقع DZHire")}
    >
      <LogoImage name={light ? "logo-dark" : "logo-light"} width={149} height={42} />
    </Link>
  );
}
