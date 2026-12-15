import Link from "next/link";

/** DZHire mark: an ascending path (career growth) rising out of a document corner, ending in an opportunity node. */
export function LogoMark({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="dzh-g" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#145A45" />
          <stop offset="1" stopColor="#0B3B30" />
        </linearGradient>
        <linearGradient id="dzh-a" x1="10" y1="30" x2="30" y2="10" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" stopOpacity="0.85" />
          <stop offset="1" stopColor="#54B889" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#dzh-g)" />
      <path d="M10 29.5h7.5v-6h6.5v-6.5H30" stroke="url(#dzh-a)" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="30" cy="11" r="3.4" fill="#54B889" />
      <circle cx="30" cy="11" r="1.4" fill="#FFFFFF" />
    </svg>
  );
}

export function Logo({ className = "", light = false, lang = "en" }: { className?: string; light?: boolean; lang?: "en" | "fr" }) {
  return (
    <Link
      href={lang === "fr" ? "/fr" : "/"}
      className={`group inline-flex items-center gap-2.5 ${className}`}
      aria-label={lang === "fr" ? "Accueil DZHire" : "DZHire home"}
    >
      <LogoMark className="transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105" />
      <span className={`font-display text-[1.35rem] font-extrabold tracking-tight ${light ? "text-white" : "text-ink"}`}>
        DZ<span className={light ? "text-fresh" : "text-forest"}>Hire</span>
      </span>
    </Link>
  );
}
