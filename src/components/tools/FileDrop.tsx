"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Eye, FileCheck2, Loader2, UploadCloud, X } from "lucide-react";
import { useCallback, useId, useRef, useState } from "react";

const ACCEPT = ".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain";
const MAX = 5 * 1024 * 1024;

export interface ParsedFile {
  name: string;
  text: string;
}

export function FileDrop({
  value,
  onParsed,
  onClear,
  compact = false,
}: {
  value: ParsedFile | null;
  onParsed: (f: ParsedFile) => void;
  onClear: () => void;
  compact?: boolean;
}) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState(false);

  const handle = useCallback(
    async (file: File | undefined) => {
      setError(null);
      if (!file) return;
      const ok = /\.(pdf|docx|txt)$/i.test(file.name);
      if (!ok) return setError("Please upload a PDF, DOCX or TXT file. Old .doc files: save as .docx first.");
      if (file.size > MAX) return setError("This file is larger than 5 MB. Please upload a smaller file.");
      setLoading(true);
      try {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/parse", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "We couldn't read this file.");
        onParsed({ name: file.name, text: data.text });
      } catch (e) {
        setError(e instanceof Error ? e.message : "Upload failed. Please try again.");
      } finally {
        setLoading(false);
        if (inputRef.current) inputRef.current.value = "";
      }
    },
    [onParsed],
  );

  if (value) {
    return (
      <div className="rounded-2xl border border-fresh/40 bg-fresh-50 p-5">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-forest text-white">
            <FileCheck2 className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold text-ink">{value.name}</p>
            <p className="text-sm text-muted">{value.text.split(/\s+/).length} words extracted</p>
          </div>
          <button type="button" className="btn-ghost px-3" onClick={() => setPreview(true)}>
            <Eye className="h-4 w-4" /> <span className="hidden sm:inline">Preview</span>
          </button>
          <button type="button" className="btn-ghost px-3" aria-label="Remove file" onClick={onClear}>
            <X className="h-4 w-4" />
          </button>
        </div>
        <AnimatePresence>
          {preview && (
            <motion.div
              className="fixed inset-0 z-[80] grid place-items-center bg-deep-900/50 p-4 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPreview(false)}
            >
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label="Extracted CV text"
                initial={{ y: 20, scale: 0.98 }}
                animate={{ y: 0, scale: 1 }}
                exit={{ y: 20, scale: 0.98 }}
                className="card flex max-h-[80vh] w-full max-w-2xl flex-col"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between border-b border-line px-5 py-3">
                  <div>
                    <p className="font-semibold text-ink">{value.name}</p>
                    <p className="text-xs text-muted">This is the text an ATS can read from your file.</p>
                  </div>
                  <button type="button" className="btn-ghost px-3" aria-label="Close preview" onClick={() => setPreview(false)}>
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <pre className="overflow-auto px-5 py-4 font-sans text-sm leading-relaxed whitespace-pre-wrap text-ink">{value.text}</pre>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div>
      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          handle(e.dataTransfer.files?.[0]);
        }}
        className={`group relative flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed text-center transition-all duration-200 ${
          compact ? "min-h-56 px-6 py-8" : "min-h-72 px-6 py-12"
        } ${drag ? "scale-[1.01] border-fresh bg-fresh-50" : "border-fresh/40 bg-white hover:border-fresh hover:bg-fresh-50/50"}`}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={ACCEPT}
          className="sr-only"
          onChange={(e) => handle(e.target.files?.[0])}
          disabled={loading}
        />
        {loading ? (
          <>
            <Loader2 className="h-10 w-10 animate-spin text-forest" />
            <p className="mt-4 font-semibold text-ink">Reading your CV…</p>
          </>
        ) : (
          <>
            <motion.span
              animate={drag ? { y: -6, scale: 1.08 } : { y: 0, scale: 1 }}
              className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-forest to-deep text-white shadow-glow transition-transform group-hover:-translate-y-1"
            >
              <UploadCloud className="h-7 w-7" />
            </motion.span>
            <p className="mt-5 font-display text-lg font-bold text-ink">
              {drag ? "Drop your CV here" : "Drag & drop your CV here"}
            </p>
            <p className="mt-1 text-sm text-muted">
              or <span className="font-semibold text-forest underline-offset-2 group-hover:underline">browse files</span> from your device
            </p>
            <p className="mt-4 text-xs text-grey">PDF, DOCX or TXT · max 5 MB · not stored on our servers</p>
          </>
        )}
      </label>
      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-[#FEF3F2] px-4 py-3 text-sm text-[#B42318]">
          {error}
        </p>
      )}
    </div>
  );
}
