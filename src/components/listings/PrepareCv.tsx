"use client";

import { FileText, Wand2 } from "lucide-react";
import Link from "next/link";
import { useT } from "@/i18n/LangProvider";

const T = {
  en: { title: "Get your CV ready first", build: "Build my CV", adapt: "Adapt my CV to this job", hint: "Write your CV in the language of the ad." },
  fr: { title: "Préparez d'abord votre CV", build: "Créer mon CV", adapt: "Adapter mon CV à cette offre", hint: "Rédigez votre CV dans la langue de l'annonce." },
  ar: { title: "جهّز سيرتك الذاتية أولًا", build: "أنشئ سيرتي الذاتية", adapt: "طابق السيرة الذاتية مع الوظيفة", hint: "اكتب سيرتك بلغة الإعلان." },
};

/** `job` is handed to the CV optimizer, so the visitor doesn't have to copy the ad. */
export function PrepareCv({ job }: { job: string }) {
  const t = useT(T);
  return (
    <div className="mt-5 border-t border-line pt-4">
      <p className="text-sm font-bold">{t.title}</p>
      <div className="mt-3 grid gap-2">
        <Link href={t.href("/cv-builder")} className="btn-secondary">
          <FileText className="h-4 w-4" aria-hidden /> {t.build}
        </Link>
        <Link href={t.href("/cv-optimizer")} className="btn-secondary" onClick={() => sessionStorage.setItem("dzhire.opt.job", job)}>
          <Wand2 className="h-4 w-4" aria-hidden /> {t.adapt}
        </Link>
      </div>
      <p className="mt-2 text-xs text-muted">{t.hint}</p>
    </div>
  );
}
