import { NextResponse } from "next/server";
import { lp, splitPath } from "@/i18n/config";
import { getSupabaseServer } from "@/lib/supabase/server";

/** Handles email confirmation and password-recovery links from Supabase. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const nextParam = url.searchParams.get("next") || "/dashboard";
  const next = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/dashboard";

  if (code) {
    const sb = await getSupabaseServer();
    if (sb) {
      const { error } = await sb.auth.exchangeCodeForSession(code);
      if (!error) return NextResponse.redirect(new URL(next, url.origin));
    }
  }
  return NextResponse.redirect(new URL(`${lp(splitPath(next).lang, "/login")}?error=link`, url.origin));
}
