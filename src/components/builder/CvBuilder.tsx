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
import { DEFAULT_TITLES } from "@/lib/cv/types";
import { emptyCV, sampleCV, uid } from "@/lib/cv/sample";
import { cvToText, fileBaseName } from "@/lib/cv/format";
import { downloadBlob } from "@/lib/download";
import { useToast } from "@/components/ui/Toast";
import { CvPreview } from "./CvPreview";
import { IconBtn, move } from "./fields";
import { useCv } from "./useCv";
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
      <div className="flex items-center gap-1 pr-2">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className="flex min-h-14 min-w-0 flex-1 cursor-pointer items-center gap-2 px-4 text-left sm:gap-3 sm:px-5 font-display text-[15px] font-semibold text-ink"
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

  useEffect(() => {
    // CV handed over from the optimizer ("Edit online")
    const incoming = sessionStorage.getItem("dzhire.cv.import");
    if (incoming) {
      sessionStorage.removeItem("dzhire.cv.import");
      try {
        const data = JSON.parse(incoming) as CVData;
        if (data?.version === 1) {
          replace(data);
          toast.success("Optimized CV loaded into the editor");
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
        <Loader2 className="h-6 w-6 animate-spin" aria-label="Loading editor" />
      </div>
    );
  }

  const missingStandard = STANDARD.filter((t) => !cv.sections.some((s) => s.type === t));

  const exportDocx = async () => {
    setBusy("docx");
    try {
      const { cvToDocxBlob } = await import("@/lib/cv/docx");
      downloadBlob(await cvToDocxBlob(cv), `${fileBaseName(cv)}.docx`);
      toast.success("Word document downloaded");
    } catch (e) {
      console.error(e);
      toast.error("Could not create the Word file. Please try again.");
    } finally {
      setBusy(null);
    }
  };

  const exportPdf = async () => {
    setBusy("pdf");
    try {
      const { cvToPdfBlob } = await import("@/lib/cv/pdf");
      downloadBlob(await cvToPdfBlob(cv), `${fileBaseName(cv)}.pdf`);
      toast.success("PDF downloaded");
    } catch (e) {
      console.error(e);
      toast.error("Could not create the PDF. Please try again.");
    } finally {
      setBusy(null);
    }
  };

  const saveAll = async () => {
    saveNow();
    setBusy("account");
    const res = await saveCvToAccount(cv);
    setBusy(null);
    if (res === "saved") toast.success("Saved to your browser and your DZHire account");
    else toast.success("Saved in this browser. Log in to also save it to your account.");
  };

  const checkScore = () => {
    sessionStorage.setItem("dzhire.ats.import", cvToText(cv));
    router.push("/ats-checker?from=builder");
  };

  return (
    <div>
      {/* Toolbar */}
      <div className="sticky top-16 z-30 -mx-5 mb-6 border-b border-line bg-canvas/90 px-5 py-3 backdrop-blur-xl sm:-mx-8 sm:px-8">
        <div className="flex flex-wrap items-center gap-2">
          <div className="mr-auto flex items-center gap-2 text-sm text-muted" aria-live="polite">
            {saveState === "saving" && (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Saving…
              </>
            )}
            {saveState === "saved" && (
              <>
                <Check className="h-4 w-4 text-fresh" /> Saved in this browser
              </>
            )}
            {saveState === "error" && <span className="text-danger">Couldn&apos;t save — storage is full or blocked</span>}
            {saveState === "idle" && <span>Changes save automatically</span>}
          </div>
          <button type="button" className="btn-ghost" onClick={saveAll} disabled={busy !== null}>
            {busy === "account" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save
          </button>
          <button type="button" className="btn-secondary" onClick={checkScore}>
            <ScanSearch className="h-4 w-4" /> Check ATS score
          </button>
          <button type="button" className="btn-secondary" onClick={exportPdf} disabled={busy !== null}>
            {busy === "pdf" ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />} PDF
          </button>
          <button type="button" className="btn-primary" onClick={exportDocx} disabled={busy !== null}>
            {busy === "docx" ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />} Download Word
          </button>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-white p-1 ring-1 ring-line lg:hidden" role="tablist">
          {(["edit", "preview"] as const).map((v) => (
            <button
              key={v}
              role="tab"
              aria-selected={mobileView === v}
              onClick={() => setMobileView(v)}
              className={`min-h-10 cursor-pointer rounded-lg text-sm font-semibold capitalize transition ${
                mobileView === v ? "bg-forest text-white" : "text-muted"
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        {/* Editor */}
        <div className={`space-y-3 ${mobileView === "preview" ? "hidden lg:block" : ""}`}>
          <Panel
            title="Personal Information"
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
                  <IconBtn label={`Move ${s.title} up`} disabled={i === 0} onClick={() => update((d) => ({ ...d, sections: move(d.sections, i, i - 1) }))}>
                    <ArrowUp className="h-4 w-4" />
                  </IconBtn>
                  <IconBtn
                    label={`Move ${s.title} down`}
                    disabled={i === cv.sections.length - 1}
                    onClick={() => update((d) => ({ ...d, sections: move(d.sections, i, i + 1) }))}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </IconBtn>
                  <IconBtn
                    label={s.visible ? `Hide ${s.title}` : `Show ${s.title}`}
                    onClick={() => update((d) => ({ ...d, sections: d.sections.map((x) => (x.id === s.id ? { ...x, visible: !x.visible } : x)) }))}
                  >
                    {s.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  </IconBtn>
                  <IconBtn
                    label={`Delete ${s.title} section`}
                    danger
                    onClick={() => {
                      if (!confirm(`Delete the "${s.title}" section and its content?`)) return;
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
                  Section heading
                </label>
                <input
                  id={`title-${s.id}`}
                  className="input"
                  value={s.title}
                  onChange={(e) =>
                    update((d) => ({ ...d, sections: d.sections.map((x) => (x.id === s.id ? { ...x, title: e.target.value } : x)) }))
                  }
                />
                {s.type !== "custom" && s.title.trim().toLowerCase() !== DEFAULT_TITLES[s.type].toLowerCase() && (
                  <p className="mt-1.5 text-xs text-warn">Tip: standard headings like “{DEFAULT_TITLES[s.type]}” parse best in ATS.</p>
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
              <Plus className="h-4 w-4" /> Add section
            </button>
            <AnimatePresence>
              {addOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="card absolute inset-x-0 top-full z-20 mt-2 p-2"
                >
                  {missingStandard.map((t) => (
                    <button
                      key={t}
                      type="button"
                      className="flex min-h-11 w-full cursor-pointer items-center rounded-lg px-3 text-left text-sm hover:bg-fresh-50"
                      onClick={() => {
                        update((d) => ({ ...d, sections: [...d.sections, { id: t, type: t, title: DEFAULT_TITLES[t], visible: true }] }));
                        setOpen(t);
                        setAddOpen(false);
                      }}
                    >
                      {DEFAULT_TITLES[t]}
                    </button>
                  ))}
                  {[
                    "Projects",
                    "Volunteer Experience",
                    "Awards",
                    "Publications",
                    "Custom Section",
                  ].map((title) => (
                    <button
                      key={title}
                      type="button"
                      className="flex min-h-11 w-full cursor-pointer items-center rounded-lg px-3 text-left text-sm hover:bg-fresh-50"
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
                if (confirm("Replace your CV with the example CV?")) replace(sampleCV());
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" /> Load example
            </button>
            <button
              type="button"
              className="btn-ghost text-xs"
              onClick={() => {
                if (confirm("Clear all fields and start a blank CV? This cannot be undone.")) replace(emptyCV());
              }}
            >
              <Trash2 className="h-3.5 w-3.5" /> Start blank
            </button>
          </div>
        </div>

        {/* Preview */}
        <div className={`${mobileView === "edit" ? "hidden lg:block" : ""}`}>
          <div className="lg:sticky lg:top-36">
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="font-semibold text-ink">Live preview</span>
              <span className="text-muted">A4 · ATS-friendly single column</span>
            </div>
            <CvPreview cv={cv} />
          </div>
        </div>
      </div>
    </div>
  );
}
