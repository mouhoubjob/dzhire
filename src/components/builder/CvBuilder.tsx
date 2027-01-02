"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  FileDown,
  FileText,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  ScanSearch,
  Trash2,
  User,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { CVData, SectionKey } from "@/lib/cv/types";
import { SECTION_TITLES } from "@/lib/cv/types";
import { putInLanguage } from "@/lib/cv/models";
import { emptyCV, sampleCV, templateCV, uid } from "@/lib/cv/sample";
import { cvToText, fileBaseName } from "@/lib/cv/format";
import { downloadBlob } from "@/lib/download";
import { useToast } from "@/components/ui/Toast";
import { CvPreview } from "./CvPreview";
import { IconBtn, move } from "./fields";
import { useCv } from "./useCv";
import { cvLangOf } from "@/i18n/config";
import { useT } from "@/i18n/LangProvider";

const T = {
  en: {
    loaded: "Optimized CV loaded into the editor",
    loading: "Loading editor",
    wordOk: "Word document downloaded",
    wordFail: "Could not create the Word file. Please try again.",
    pdfOk: "PDF downloaded",
    pdfFail: "Could not create the PDF. Please try again.",
    savedBoth: "Saved to your browser and your DZHire account",
    savedLocal: "Saved in this browser. Log in to also save it to your account.",
    saving: "Saving…",
    saved: "Saved in this browser",
    saveError: "Couldn't save — storage is full or blocked",
    auto: "Changes save automatically",
    save: "Save",
    check: "Check ATS score",
    word: "Download Word",
    views: { edit: "Edit", preview: "Preview" },
    personal: "Personal Information",
    up: (s: string) => `Move ${s} up`,
    down: (s: string) => `Move ${s} down`,
    hide: (s: string) => `Hide ${s}`,
    show: (s: string) => `Show ${s}`,
    del: (s: string) => `Delete ${s} section`,
    confirmDel: (s: string) => `Delete the "${s}" section and its content?`,
    heading: "Section heading",
    tip: (s: string) => `Tip: standard headings like “${s}” parse best in ATS.`,
    add: "Add section",
    extra: ["Projects", "Volunteer Experience", "Awards", "Publications", "Custom Section"],
    confirmExample: "Replace your CV with the example CV?",
    example: "Load example",
    confirmTemplate: "Replace your CV with the blank guided template?",
    template: "Load template",
    confirmBlank: "Clear all fields and start a blank CV? This cannot be undone.",
    blank: "Start blank",
    live: "Live preview",
    a4: "A4 · ATS-friendly single column",
    cvLang: "CV language",
    langHint: "Headings and labels inside your CV",
  },
  fr: {
    loaded: "CV optimisé chargé dans l'éditeur",
    loading: "Chargement de l'éditeur",
    wordOk: "Document Word téléchargé",
    wordFail: "Impossible de créer le fichier Word. Veuillez réessayer.",
    pdfOk: "PDF téléchargé",
    pdfFail: "Impossible de créer le PDF. Veuillez réessayer.",
    savedBoth: "Enregistré dans votre navigateur et dans votre compte DZHire",
    savedLocal: "Enregistré dans ce navigateur. Connectez-vous pour l'enregistrer aussi dans votre compte.",
    saving: "Enregistrement…",
    saved: "Enregistré dans ce navigateur",
    saveError: "Échec de l'enregistrement — stockage plein ou bloqué",
    auto: "Les modifications sont enregistrées automatiquement",
    save: "Enregistrer",
    check: "Vérifier le score ATS",
    word: "Télécharger en Word",
    views: { edit: "Modifier", preview: "Aperçu" },
    personal: "Informations personnelles",
    up: (s: string) => `Monter « ${s} »`,
    down: (s: string) => `Descendre « ${s} »`,
    hide: (s: string) => `Masquer « ${s} »`,
    show: (s: string) => `Afficher « ${s} »`,
    del: (s: string) => `Supprimer la rubrique « ${s} »`,
    confirmDel: (s: string) => `Supprimer la rubrique « ${s} » et son contenu ?`,
    heading: "Titre de la rubrique",
    tip: (s: string) => `Conseil : les titres standard comme « ${s} » sont mieux lus par les ATS.`,
    add: "Ajouter une rubrique",
    extra: ["Projets", "Bénévolat", "Distinctions", "Publications", "Rubrique personnalisée"],
    confirmExample: "Remplacer votre CV par le CV d'exemple ?",
    example: "Charger l'exemple",
    confirmTemplate: "Remplacer votre CV par le modèle guidé vierge ?",
    template: "Charger le modèle",
    confirmBlank: "Effacer tous les champs et repartir d'un CV vierge ? Cette action est irréversible.",
    blank: "Repartir de zéro",
    live: "Aperçu en direct",
    a4: "A4 · une colonne compatible ATS",
    cvLang: "Langue du CV",
    langHint: "Titres et libellés à l'intérieur de votre CV",
  },
  ar: {
    loaded: "فُتحت السيرة المحسّنة في المحرر",
    loading: "جارٍ فتح المحرر",
    wordOk: "حُمّل ملف Word",
    wordFail: "تعذّر إنشاء ملف Word. حاول مرة أخرى.",
    pdfOk: "حُمّل ملف PDF",
    pdfFail: "تعذّر إنشاء ملف PDF. حاول مرة أخرى.",
    savedBoth: "حُفظت في متصفحك وفي حسابك على DZHire",
    savedLocal: "حُفظت في هذا المتصفح. ادخل إلى حسابك لتحفظها فيه أيضًا.",
    saving: "جارٍ الحفظ…",
    saved: "محفوظة في هذا المتصفح",
    saveError: "تعذّر الحفظ: مساحة التخزين ممتلئة أو محظورة",
    auto: "تُحفظ التعديلات تلقائيًا",
    save: "حفظ",
    check: "قيّم السيرة",
    word: "تحميل Word",
    views: { edit: "تعديل", preview: "معاينة" },
    personal: "المعلومات الشخصية",
    up: (s: string) => `نقل «${s}» إلى الأعلى`,
    down: (s: string) => `نقل «${s}» إلى الأسفل`,
    hide: (s: string) => `إخفاء «${s}»`,
    show: (s: string) => `إظهار «${s}»`,
    del: (s: string) => `حذف قسم «${s}»`,
    confirmDel: (s: string) => `هل تريد حذف قسم «${s}» ومحتواه؟`,
    heading: "عنوان القسم",
    tip: (s: string) => `نصيحة: تقرأ أنظمة الفرز العناوين المعروفة مثل «${s}» بسهولة أكبر.`,
    add: "إضافة قسم",
    extra: ["المشاريع", "العمل التطوعي", "الجوائز", "المنشورات", "قسم آخر"],
    confirmExample: "هل تريد استبدال سيرتك بمثال جاهز؟",
    example: "فتح المثال",
    confirmTemplate: "هل تريد استبدال سيرتك بالنموذج الإرشادي؟",
    template: "فتح النموذج",
    confirmBlank: "هل تريد مسح كل الخانات والبدء من جديد؟ لا يمكن التراجع عن ذلك.",
    blank: "البدء من الصفر",
    live: "معاينة مباشرة",
    a4: "A4 · عمود واحد متوافق مع أنظمة الفرز",
    cvLang: "لغة السيرة",
    langHint: "لغة العناوين داخل سيرتك الذاتية",
  },
};
import { saveCvToAccount } from "@/lib/account-client";
import {
  CertificationsEditor,
  CustomEditor,
  EducationEditor,
  ExperienceEditor,
  LanguagesEditor,
  PersonalEditor,
  SkillsEditor,
  SummaryEditor,
} from "./SectionEditors";

const STANDARD: Exclude<SectionKey, "custom">[] = ["summary", "experience", "education", "certifications", "skills", "languages"];

function Panel({
  title,
  icon,
  open,
  onToggle,
  actions,
  children,
}: {
  title: React.ReactNode;
  icon?: React.ReactNode;
  open: boolean;
  onToggle: () => void;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="card overflow-hidden">
      <div className="flex items-center gap-1 pe-2">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className="flex min-h-14 min-w-0 flex-1 cursor-pointer items-center gap-2 px-4 text-start sm:gap-3 sm:px-5 font-display text-[15px] font-semibold text-ink"
        >
          {icon}
          <span className="min-w-0 flex-1 truncate">{title}</span>
          <ChevronDown className={`h-4 w-4 text-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
        </button>
        {actions}
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <div className="border-t border-line px-5 py-5">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function CvBuilder() {
  const { cv, update, saveNow, replace, saveState } = useCv();
  const [open, setOpen] = useState<string>("personal");
  const [busy, setBusy] = useState<"docx" | "pdf" | "account" | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");
  const toast = useToast();
  const router = useRouter();
  const t = useT(T);

  useEffect(() => {
    // CV handed over from the optimizer ("Edit online")
    const incoming = sessionStorage.getItem("dzhire.cv.import");
    if (incoming) {
      sessionStorage.removeItem("dzhire.cv.import");
      try {
        const data = JSON.parse(incoming) as CVData;
        if (data?.version === 1) {
          replace(data);
          toast.success(t.loaded);
        }
      } catch {
        /* ignore */
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!cv) {
    return (
      <div className="grid min-h-[60vh] place-items-center text-muted">
        <Loader2 className="h-6 w-6 animate-spin" aria-label={t.loading} />
      </div>
    );
  }

  const cvLang = cv.lang === "fr" ? "fr" : "en";
  const TITLES = SECTION_TITLES[cvLang];
  const missingStandard = STANDARD.filter((k) => !cv.sections.some((s) => s.type === k));

  /** Switches the CV's own language: model text and standard headings are translated, the person's text stays. */
  const setCvLang = (next: "en" | "fr") => update((d) => putInLanguage(d, next));

  const exportDocx = async () => {
    setBusy("docx");
    try {
      const { cvToDocxBlob } = await import("@/lib/cv/docx");
      downloadBlob(await cvToDocxBlob(cv), `${fileBaseName(cv)}.docx`);
      toast.success(t.wordOk);
    } catch (e) {
      console.error(e);
      toast.error(t.wordFail);
    } finally {
      setBusy(null);
    }
  };

  const exportPdf = async () => {
    setBusy("pdf");
    try {
      const { cvToPdfBlob } = await import("@/lib/cv/pdf");
      downloadBlob(await cvToPdfBlob(cv), `${fileBaseName(cv)}.pdf`);
      toast.success(t.pdfOk);
    } catch (e) {
      console.error(e);
      toast.error(t.pdfFail);
    } finally {
      setBusy(null);
    }
  };

  const saveAll = async () => {
    saveNow();
    setBusy("account");
    const res = await saveCvToAccount(cv);
    setBusy(null);
    if (res === "saved") toast.success(t.savedBoth);
    else toast.success(t.savedLocal);
  };

  const checkScore = () => {
    sessionStorage.setItem("dzhire.ats.import", cvToText(cv));
    router.push(t.href("/ats-checker?from=builder"));
  };

  return (
    <div>
      {/* Toolbar */}
      <div className="sticky top-16 z-30 -mx-5 mb-6 border-b border-line bg-canvas/90 px-5 py-3 backdrop-blur-xl sm:-mx-8 sm:px-8">
        <div className="flex flex-wrap items-center gap-2">
          <div className="me-auto flex items-center gap-2 text-sm text-muted" aria-live="polite">
            {saveState === "saving" && (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> {t.saving}
              </>
            )}
            {saveState === "saved" && (
              <>
                <Check className="h-4 w-4 text-fresh" /> {t.saved}
              </>
            )}
            {saveState === "error" && <span className="text-danger">{t.saveError}</span>}
            {saveState === "idle" && <span>{t.auto}</span>}
          </div>
          <button type="button" className="btn-ghost" onClick={saveAll} disabled={busy !== null}>
            {busy === "account" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} {t.save}
          </button>
          <button type="button" className="btn-secondary" onClick={checkScore}>
            <ScanSearch className="h-4 w-4" /> {t.check}
          </button>
          <button type="button" className="btn-secondary" onClick={exportPdf} disabled={busy !== null}>
            {busy === "pdf" ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />} PDF
          </button>
          <button type="button" className="btn-primary" onClick={exportDocx} disabled={busy !== null}>
            {busy === "docx" ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />} {t.word}
          </button>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-white p-1 ring-1 ring-line lg:hidden" role="tablist">
          {(["edit", "preview"] as const).map((v) => (
            <button
              key={v}
              role="tab"
              aria-selected={mobileView === v}
              onClick={() => setMobileView(v)}
              className={`min-h-10 cursor-pointer rounded-lg text-sm font-semibold transition ${
                mobileView === v ? "bg-forest text-white" : "text-muted"
              }`}
            >
              {t.views[v]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        {/* Editor */}
        <div className={`space-y-3 ${mobileView === "preview" ? "hidden lg:block" : ""}`}>
          <div className="card flex flex-wrap items-center justify-between gap-3 px-5 py-3">
            <div>
              <p className="text-sm font-semibold text-ink">{t.cvLang}</p>
              <p className="text-xs text-muted">{t.langHint}</p>
            </div>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-canvas p-1 ring-1 ring-line" role="radiogroup" aria-label={t.cvLang}>
              {(
                [
                  ["en", "English"],
                  ["fr", "Français"],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={cvLang === k}
                  onClick={() => cvLang !== k && setCvLang(k)}
                  className={`min-h-9 cursor-pointer rounded-lg px-3 text-sm font-semibold transition ${
                    cvLang === k ? "bg-white text-forest shadow-soft" : "text-muted hover:text-ink"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <Panel
            title={t.personal}
            icon={<User className="h-4 w-4 text-forest" />}
            open={open === "personal"}
            onToggle={() => setOpen(open === "personal" ? "" : "personal")}
          >
            <PersonalEditor cv={cv} update={update} />
          </Panel>

          {cv.sections.map((s, i) => (
            <Panel
              key={s.id}
              title={
                <span className={s.visible ? "" : "text-grey line-through"}>
                  {s.title}
                </span>
              }
              open={open === s.id}
              onToggle={() => setOpen(open === s.id ? "" : s.id)}
              actions={
                <div className="flex shrink-0">
                  <IconBtn label={t.up(s.title)} disabled={i === 0} onClick={() => update((d) => ({ ...d, sections: move(d.sections, i, i - 1) }))}>
                    <ArrowUp className="h-4 w-4" />
                  </IconBtn>
                  <IconBtn
                    label={t.down(s.title)}
                    disabled={i === cv.sections.length - 1}
                    onClick={() => update((d) => ({ ...d, sections: move(d.sections, i, i + 1) }))}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </IconBtn>
                  <IconBtn
                    label={s.visible ? t.hide(s.title) : t.show(s.title)}
                    onClick={() => update((d) => ({ ...d, sections: d.sections.map((x) => (x.id === s.id ? { ...x, visible: !x.visible } : x)) }))}
                  >
                    {s.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  </IconBtn>
                  <IconBtn
                    label={t.del(s.title)}
                    danger
                    onClick={() => {
                      if (!confirm(t.confirmDel(s.title))) return;
                      update((d) => {
                        const next = { ...d, sections: d.sections.filter((x) => x.id !== s.id) };
                        if (s.type === "custom") {
                          const c = { ...d.custom };
                          delete c[s.id];
                          next.custom = c;
                        } else if (s.type === "summary") next.summary = "";
                        else if (s.type === "skills") {
                          next.skills = [];
                          next.technicalSkills = [];
                        }
                        else next[s.type] = [] as never;
                        return next;
                      });
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </IconBtn>
                </div>
              }
            >
              <div className="mb-4">
                <label className="label text-[13px]" htmlFor={`title-${s.id}`}>
                  {t.heading}
                </label>
                <input
                  id={`title-${s.id}`}
                  className="input"
                  value={s.title}
                  onChange={(e) =>
                    update((d) => ({ ...d, sections: d.sections.map((x) => (x.id === s.id ? { ...x, title: e.target.value } : x)) }))
                  }
                />
                {s.type !== "custom" && s.title.trim().toLowerCase() !== TITLES[s.type].toLowerCase() && (
                  <p className="mt-1.5 text-xs text-warn">{t.tip(TITLES[s.type])}</p>
                )}
              </div>
              {s.type === "summary" && <SummaryEditor cv={cv} update={update} />}
              {s.type === "experience" && <ExperienceEditor cv={cv} update={update} />}
              {s.type === "education" && <EducationEditor cv={cv} update={update} />}
              {s.type === "skills" && <SkillsEditor cv={cv} update={update} />}
              {s.type === "certifications" && <CertificationsEditor cv={cv} update={update} />}
              {s.type === "languages" && <LanguagesEditor cv={cv} update={update} />}
              {s.type === "custom" && <CustomEditor sectionId={s.id} cv={cv} update={update} />}
            </Panel>
          ))}

          {/* Add section */}
          <div className="relative">
            <button type="button" className="btn-secondary w-full" onClick={() => setAddOpen((v) => !v)} aria-expanded={addOpen}>
              <Plus className="h-4 w-4" /> {t.add}
            </button>
            <AnimatePresence>
              {addOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="card absolute inset-x-0 top-full z-20 mt-2 p-2"
                >
                  {missingStandard.map((k) => (
                    <button
                      key={k}
                      type="button"
                      className="flex min-h-11 w-full cursor-pointer items-center rounded-lg px-3 text-start text-sm hover:bg-fresh-50"
                      onClick={() => {
                        update((d) => ({ ...d, sections: [...d.sections, { id: k, type: k, title: TITLES[k], visible: true }] }));
                        setOpen(k);
                        setAddOpen(false);
                      }}
                    >
                      {TITLES[k]}
                    </button>
                  ))}
                  {(cvLang === "fr" ? T.fr.extra : T.en.extra).map((title) => (
                    <button
                      key={title}
                      type="button"
                      className="flex min-h-11 w-full cursor-pointer items-center rounded-lg px-3 text-start text-sm hover:bg-fresh-50"
                      onClick={() => {
                        const id = `custom-${uid()}`;
                        update((d) => ({
                          ...d,
                          sections: [...d.sections, { id, type: "custom", title, visible: true }],
                          custom: { ...d.custom, [id]: [{ id: uid(), heading: "", subheading: "", body: "" }] },
                        }));
                        setOpen(id);
                        setAddOpen(false);
                      }}
                    >
                      {title}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              className="btn-ghost text-xs"
              onClick={() => {
                if (confirm(t.confirmTemplate)) replace(templateCV(cvLangOf(t.lang)));
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" /> {t.template}
            </button>
            <button
              type="button"
              className="btn-ghost text-xs"
              onClick={() => {
                if (confirm(t.confirmExample)) replace(sampleCV(cvLangOf(t.lang)));
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" /> {t.example}
            </button>
            <button
              type="button"
              className="btn-ghost text-xs"
              onClick={() => {
                if (confirm(t.confirmBlank)) replace(emptyCV(cvLangOf(t.lang)));
              }}
            >
              <Trash2 className="h-3.5 w-3.5" /> {t.blank}
            </button>
          </div>
        </div>

        {/* Preview */}
        <div className={`${mobileView === "edit" ? "hidden lg:block" : ""}`}>
          <div className="lg:sticky lg:top-36">
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="font-semibold text-ink">{t.live}</span>
              <span className="text-muted">{t.a4}</span>
            </div>
            <CvPreview cv={cv} />
          </div>
        </div>
      </div>
    </div>
  );
}
