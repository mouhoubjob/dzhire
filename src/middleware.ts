import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const AUTH_PATHS = /^(\/(?:fr|ar))?\/(dashboard|login|reset-password|video-profile|jobs|employers|talent|admin)(\/|$)|^\/api\/account\/|^\/auth\//;

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // /en/... is the internal route for English pages: send visitors to the public, unprefixed URL.
  if (pathname === "/en" || pathname.startsWith("/en/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }

  // English pages keep their original URLs and are served from app/[lang] with lang = "en".
  const isPage = !/^\/(api|auth)\/|^\/(opengraph-image|twitter-image|icon)(\/|$|-)/.test(pathname);
  const hasPrefix = /^\/(fr|ar)(\/|$)/.test(pathname);
  const rewriteTo = isPage && !hasPrefix ? new URL(`/en${pathname === "/" ? "" : pathname}${request.nextUrl.search}`, request.url) : null;
  const pass = () => (rewriteTo ? NextResponse.rewrite(rewriteTo, { request }) : NextResponse.next({ request }));

  let response = pass();
  if (!AUTH_PATHS.test(pathname)) return response;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = pass();
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // Refreshes the auth token if needed.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const dash = /^(\/(?:fr|ar))?\/dashboard(\/|$)/.exec(pathname);
  if (!user && dash) {
    const prefix = dash[1] ?? "";
    const login = request.nextUrl.clone();
    login.pathname = `${prefix}/login`;
    login.search = "";
    login.searchParams.set("next", `${prefix}/dashboard`);
    return NextResponse.redirect(login);
  }
  return response;
}

export const config = {
  // Everything except Next internals and files with an extension (icons, templates, robots.txt, sitemap.xml…)
  matcher: ["/((?!_next/|_vercel/|.*\\.[a-zA-Z0-9]+$).*)"],
};
