"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import LanguageSwitcher from "@/components/site/LanguageSwitcher";
import type { Locale } from "@/i18n/routing";
import { pendingState, restoreAnchor } from "@/lib/i18n/switch";
import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { Close } from "@/components/ui/icons";
import { lastOpened } from "./ProjectFolder";

/**
 * Desktop-style project window shown over the homepage (intercepted route).
 * - Background scroll is locked; the window scrolls on its own.
 * - Escape, the close button or a click on the backdrop closes it (history back),
 *   so the browser back button and deep links behave naturally.
 * - Focus is trapped inside while open and returned to the folder afterwards.
 */
export default function ProjectWindow({ slug, index, title, children }: { slug: string; index: string; title: string; children: ReactNode }) {
  const router = useRouter();
  const t = useTranslations("case");
  const locale = useLocale() as Locale;
  const win = useRef<HTMLDivElement>(null);

  // Reopened after a language switch: return to the same case-study section.
  useEffect(() => {
    const s = pendingState(locale);
    if (s?.kind !== "window" || s.slug !== slug) return;
    pendingState(locale, true);
    restoreAnchor(s.section, document.getElementById("project-window-scroll"), 24);
  }, [locale, slug]);
  const closing = useRef(false);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    router.back();
  }, [router]);

  // Scroll lock without losing the homepage position.
  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
    const html = document.documentElement;
    const gap = window.innerWidth - html.clientWidth;
    const prev = { overflow: html.style.overflow, pad: html.style.paddingRight };
    html.style.overflow = "hidden";
    if (gap > 0) html.style.paddingRight = `${gap}px`;
    return () => {
      html.style.overflow = prev.overflow;
      html.style.paddingRight = prev.pad;
      // Return focus to whatever opened the window (a folder or a toolkit link).
      const back = opener?.isConnected ? opener : document.querySelector<HTMLElement>(`[data-folder="${lastOpened.slug || slug}"]`);
      back?.focus({ preventScroll: true });
    };
  }, [slug]);

  // Initial focus, Escape, focus trap.
  useEffect(() => {
    win.current?.querySelector<HTMLElement>("[data-window-title]")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      } else if (e.key === "Tab" && win.current) {
        const f = [...win.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter((el) => el.offsetParent !== null);
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || !win.current.contains(document.activeElement))) (e.preventDefault(), last.focus());
        else if (!e.shiftKey && document.activeElement === last) (e.preventDefault(), first.focus());
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [close]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center md:p-6">
      <div aria-hidden className="anim-overlay absolute inset-0 bg-ink/35" onClick={close} />
      <div
        ref={win}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-window-title"
        className="anim-window relative flex h-full w-full flex-col overflow-hidden bg-white md:h-[min(90vh,1100px)] md:w-[min(92vw,1520px)] md:rounded-2xl md:border md:border-line md:shadow-[0_40px_120px_-40px_rgb(17_17_17/0.45)]"
      >
        {/* title bar */}
        <div className="flex h-12 shrink-0 items-center gap-3 border-b border-line bg-surface-2 pr-2 pl-4">
          <span aria-hidden className="hidden gap-1.5 md:flex">
            <span className="size-2.5 rounded-full bg-accent" />
            <span className="size-2.5 rounded-full border border-[#d4d4d4]" />
            <span className="size-2.5 rounded-full border border-[#d4d4d4]" />
          </span>
          <p id="project-window-title" data-window-title tabIndex={-1} className="min-w-0 flex-1 truncate font-mono text-[12px] text-muted outline-none md:text-center">
            ~/projects/<span className="text-ink">{index}-{slug}</span>
            <span className="sr-only"> — {title}</span>
          </p>
          <LanguageSwitcher variant="window" />
          <a href={`/${locale}/projects/${slug}`} className="hidden rounded-md px-2.5 py-1.5 font-mono text-[11px] text-muted hover:bg-white hover:text-ink md:inline-block">
            {t("openAsPage")}
          </a>
          <button type="button" onClick={close} aria-label={t("close")} className="inline-flex h-9 items-center gap-2 rounded-full px-3 text-ink hover:bg-white">
            <span className="hidden font-mono text-[11px] text-muted md:inline">{t("esc")}</span>
            <Close size={18} />
          </button>
        </div>
        <div className="min-h-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
