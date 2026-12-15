"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CVData } from "@/lib/cv/types";
import { templateCV } from "@/lib/cv/sample";
import { useLang } from "@/i18n/LangProvider";

const KEY = "dzhire.cv.v1";

export type SaveState = "idle" | "saving" | "saved" | "error";

function load(): CVData | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as CVData;
    return data && data.version === 1 && Array.isArray(data.sections) ? data : null;
  } catch {
    return null;
  }
}

export function useCv() {
  const [cv, setCvState] = useState<CVData | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lang = useLang();

  useEffect(() => {
    // First visit: start from the anonymous, placeholder-guided template in the page's language.
    setCvState(load() ?? templateCV(lang));
  }, [lang]);

  const persist = useCallback((data: CVData) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
  }, []);

  const update = useCallback(
    (fn: (draft: CVData) => CVData) => {
      setCvState((prev) => {
        if (!prev) return prev;
        const next = { ...fn(prev), updatedAt: new Date().toISOString() };
        setSaveState("saving");
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => persist(next), 600);
        return next;
      });
    },
    [persist],
  );

  const saveNow = useCallback(() => {
    if (cv) persist(cv);
  }, [cv, persist]);

  const replace = useCallback(
    (data: CVData) => {
      setCvState(data);
      persist(data);
    },
    [persist],
  );

  return { cv, update, saveNow, replace, saveState };
}
