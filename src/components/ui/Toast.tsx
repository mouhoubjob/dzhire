"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, X } from "lucide-react";
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { pick } from "@/i18n/config";
import { useLang } from "@/i18n/LangProvider";

type Toast = { id: number; kind: "success" | "error"; text: string };
type Api = { success: (t: string) => void; error: (t: string) => void };

const Ctx = createContext<Api | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const lang = useLang();
  const push = useCallback((kind: Toast["kind"], text: string) => {
    const id = Date.now() + Math.random();
    setItems((s) => [...s.slice(-2), { id, kind, text }]);
    setTimeout(() => setItems((s) => s.filter((t) => t.id !== id)), 4500);
  }, []);
  const api = useMemo<Api>(() => ({ success: (t) => push("success", t), error: (t) => push("error", t) }), [push]);

  return (
    <Ctx.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[90] flex flex-col items-center gap-2 px-4" aria-live="polite" role="status">
        <AnimatePresence>
          {items.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              className={`pointer-events-auto flex max-w-md items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium shadow-lift ring-1 ${
                t.kind === "success" ? "bg-deep text-white ring-white/10" : "bg-white text-[#B42318] ring-[#F5C2BC]"
              }`}
            >
              {t.kind === "success" ? <CheckCircle2 className="h-4 w-4 shrink-0 text-fresh" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
              <span>{t.text}</span>
              <button
                type="button"
                aria-label={pick(lang, "Dismiss", "Fermer", "إغلاق")}
                className="-me-1 grid h-7 w-7 cursor-pointer place-items-center rounded-md opacity-70 hover:opacity-100"
                onClick={() => setItems((s) => s.filter((x) => x.id !== t.id))}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}

export function useToast(): Api {
  const v = useContext(Ctx);
  if (!v) throw new Error("useToast must be used inside ToastProvider");
  return v;
}
