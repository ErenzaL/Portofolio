"use client";

import { useLocale } from "next-intl";
import { useEffect } from "react";
import { useRouter } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { pendingState, restoreAnchor } from "@/lib/i18n/switch";

/**
 * After a language switch, put the visitor back where they were: the same
 * homepage section, the same case-study section, and — if a project window was
 * open — reopen it over the homepage (the window restores its own scroll).
 */
export default function LocaleStateRestore() {
  const locale = useLocale() as Locale;
  const router = useRouter();
  useEffect(() => {
    const s = pendingState(locale);
    if (!s) return;
    if (s.kind === "page") {
      pendingState(locale, true);
      restoreAnchor(s.section, null, 96);
      return;
    }
    restoreAnchor(s.home, null, 80);
    if (s.kind === "home") pendingState(locale, true);
    else router.push(`/projects/${s.slug}`, { scroll: false });
  }, [locale, router]);
  return null;
}
