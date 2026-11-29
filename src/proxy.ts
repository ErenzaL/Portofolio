import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, LOCALES, routing } from "./i18n/routing";

/**
 * Every page lives under /en, /id or /ko. An unprefixed URL — the root, or a
 * project link shared before languages existed — is redirected to the visitor's
 * saved language (cookie) or, for new visitors, to English.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const first = pathname.split("/")[1];
  if ((LOCALES as readonly string[]).includes(first)) return NextResponse.next();
  const saved = request.cookies.get(LOCALE_COOKIE)?.value;
  const locale = saved && (LOCALES as readonly string[]).includes(saved) ? saved : routing.defaultLocale;
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  url.search = search;
  return NextResponse.redirect(url, 307);
}

export const config = {
  // Skip Next internals, API routes, metadata files and anything with a file extension.
  matcher: ["/((?!_next|api|character|assets|favicon|sitemap|robots|.*\\..*).*)"],
};
