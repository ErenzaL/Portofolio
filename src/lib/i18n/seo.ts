import type { Metadata } from "next";
import { LOCALES, type Locale } from "@/i18n/routing";

/**
 * Public base URL for canonical links, hreflang, Open Graph and the sitemap.
 * 1. NEXT_PUBLIC_SITE_URL (set this to the final domain),
 * 2. on Vercel, the project's production domain (set automatically by Vercel),
 * 3. localhost for local development only.
 */
function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}
export const SITE_URL = siteUrl().replace(/\/$/, "");

/**
 * The one title used everywhere: browser tab, og:title and twitter:title.
 * Link previews (KakaoTalk, WhatsApp, X, …) show only this — no description or subtitle is set.
 */
export const SITE_TITLE = "erenza-portfolio";

const OG_LOCALE: Record<Locale, string> = { en: "en_US", id: "id_ID", ko: "ko_KR" };

/** Canonical + hreflang alternates (incl. x-default → English) for a locale-less path. */
export function localeAlternates(locale: Locale, path = ""): Metadata["alternates"] {
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[l] = `${SITE_URL}/${l}${path}`;
  languages["x-default"] = `${SITE_URL}/en${path}`;
  return { canonical: `${SITE_URL}/${locale}${path}`, languages };
}

export function ogLocale(locale: Locale) {
  return { locale: OG_LOCALE[locale], alternateLocale: LOCALES.filter((l) => l !== locale).map((l) => OG_LOCALE[l]) };
}
