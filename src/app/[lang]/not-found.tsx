"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { lp, splitPath } from "@/i18n/config";

const T = {
  en: { title: "This page doesn't exist", text: "The link may be broken or the page may have moved.", home: "Go home", check: "Check my CV" },
  fr: { title: "Cette page n'existe pas", text: "Le lien est peut-être erroné ou la page a été déplacée.", home: "Retour à l'accueil", check: "Analyser mon CV" },
  ar: { title: "هذه الصفحة غير موجودة", text: "قد يكون الرابط خاطئًا، أو انتهى الإعلان، أو نُقلت الصفحة.", home: "الصفحة الرئيسية", check: "تقييم سيرتي الذاتية" },
};

export default function NotFound() {
  const { lang } = splitPath(usePathname() || "/");
  const t = T[lang];
  return (
    <section className="container-page grid min-h-[60dvh] place-items-center py-20 text-center">
      <div>
        <p className="font-display text-7xl font-extrabold text-gradient">404</p>
        <h1 className="mt-4 text-3xl font-extrabold">{t.title}</h1>
        <p className="mt-3 text-muted">{t.text}</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href={lp(lang, "/")} className="btn-primary">{t.home}</Link>
          <Link href={lp(lang, "/ats-checker")} className="btn-secondary">{t.check}</Link>
        </div>
      </div>
    </section>
  );
}
