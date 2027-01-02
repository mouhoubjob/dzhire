import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic, Inter, Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import "../globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SiteMain } from "@/components/layout/SiteMain";
import { ToastProvider } from "@/components/ui/Toast";
import { SITE_TEXT, site } from "@/lib/site";
import { LANGS, OG_LOCALE, alternates, dirOf, langFromParams, lp, pick } from "@/i18n/config";
import { LangProvider } from "@/i18n/LangProvider";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["600", "700", "800"],
  display: "swap",
});
// Only its Arabic letters, and only downloaded by pages that show some. No automatic fallback: Latin letters go on to Inter.
const arabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], variable: "--font-arabic", weight: ["400", "500", "600", "700"], display: "swap", preload: false, adjustFontFallback: false });

export const dynamicParams = false;
export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await langFromParams(params);
  const t = SITE_TEXT[lang];
  return {
    metadataBase: new URL(site.url),
    title: { default: t.title, template: "%s | DZHire" },
    description: t.description,
    keywords: [...t.keywords],
    applicationName: site.name,
    alternates: alternates(lang, "/"),
    openGraph: {
      type: "website",
      siteName: site.name,
      title: t.title,
      description: t.description,
      url: lp(lang, "/"),
      locale: OG_LOCALE[lang],
      alternateLocale: LANGS.filter((l) => l !== lang).map((l) => OG_LOCALE[l]),
    },
    twitter: { card: "summary_large_image", title: t.title, description: t.description },
    robots: { index: true, follow: true },
    ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
      ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }
      : {}),
  };
}

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export const viewport: Viewport = {
  themeColor: "#145A45",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children, params }: { children: React.ReactNode } & Props) {
  const lang = await langFromParams(params);
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.name,
    url: site.url,
    logo: `${site.url}/icon.svg`,
    description: SITE_TEXT[lang].description,
  };
  return (
    <html lang={lang} dir={dirOf(lang)} className={`${inter.variable} ${jakarta.variable} ${arabic.variable}`}>
      <body className="min-h-dvh">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow-lift"
        >
          {pick(lang, "Skip to content", "Aller au contenu", "انتقل إلى المحتوى")}
        </a>
        <LangProvider lang={lang}>
          <ToastProvider>
            <Navbar />
            <SiteMain>{children}</SiteMain>
            <Footer lang={lang} />
          </ToastProvider>
        </LangProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
        {GA_ID && /^G-[A-Z0-9]+$/.test(GA_ID) && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
            <Script id="ga-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}',{anonymize_ip:true});`}
            </Script>
          </>
        )}
        <Analytics />
      </body>
    </html>
  );
}
