import { defineRouting } from "next-intl/routing";

export const LOCALES = ["en", "id", "ko"] as const;
export type Locale = (typeof LOCALES)[number];

/** Native names for the language switcher. */
export const LOCALE_NAMES: Record<Locale, { short: string; native: string }> = {
  en: { short: "EN", native: "English" },
  id: { short: "ID", native: "Bahasa Indonesia" },
  ko: { short: "KO", native: "한국어" },
};

export const LOCALE_COOKIE = "NEXT_LOCALE";

export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: "en",
  localePrefix: "always",
  // Redirects for unprefixed URLs are handled in src/proxy.ts (cookie, else English),
  // so the browser language never overrides the English default.
  localeDetection: false,
});
