"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { LOCALE_NAMES, LOCALES, type Locale } from "@/i18n/routing";
import { captureState, rememberLocale, saveState } from "@/lib/i18n/switch";
import { Check, Globe } from "@/components/ui/icons";

/**
 * Compact globe + code button with a native-name menu. Keeps the visitor on the
 * same page (and section) in the new language and remembers the choice.
 */
export default function LanguageSwitcher({ variant = "header" }: { variant?: "header" | "window" | "menu" }) {
  const locale = useLocale() as Locale;
  const t = useTranslations("lang");
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [focus, setFocus] = useState(0);
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();

  const choose = (next: Locale) => {
    setOpen(false);
    rememberLocale(next);
    if (next === locale) return;
    const state = captureState(next, pathname);
    saveState(state);
    if (state.kind === "page") {
      // A soft navigation from one project page to the same project in another
      // language would be caught by the project-window route; load the page instead.
      window.location.replace(`/${next}${pathname}`);
      return;
    }
    // From an open project window, go to the homepage first; it reopens the window.
    router.replace(state.kind === "window" ? "/" : pathname, { locale: next, scroll: false });
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!list.current?.contains(e.target as Node) && !btn.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, locale]);

  useEffect(() => {
    if (open) (list.current?.children[focus] as HTMLElement | undefined)?.focus();
  }, [open, focus]);

  const onListKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown") (e.preventDefault(), setFocus((f) => (f + 1) % LOCALES.length));
    else if (e.key === "ArrowUp") (e.preventDefault(), setFocus((f) => (f - 1 + LOCALES.length) % LOCALES.length));
    else if (e.key === "Home") (e.preventDefault(), setFocus(0));
    else if (e.key === "End") (e.preventDefault(), setFocus(LOCALES.length - 1));
    else if (e.key === "Escape" || e.key === "Tab") {
      e.stopPropagation();
      setOpen(false);
      if (e.key === "Escape") (e.preventDefault(), btn.current?.focus());
    }
  };

  const menu = variant === "menu";
  return (
    <div className={`relative ${menu ? "" : "shrink-0"}`}>
      <button
        ref={btn}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-label={t("choose", { current: LOCALE_NAMES[locale].native })}
        onClick={() => {
          setFocus(Math.max(0, LOCALES.indexOf(locale)));
          setOpen((v) => !v);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setFocus(Math.max(0, LOCALES.indexOf(locale)));
            setOpen(true);
          }
        }}
        className={`inline-flex items-center gap-1.5 rounded-full border font-mono text-[12px] tracking-[0.04em] transition-colors ${
          variant === "window" ? "h-8 border-transparent px-2.5 text-muted hover:bg-white hover:text-ink" : "h-9 border-line px-3 text-ink hover:border-ink"
        } ${open ? "border-ink" : ""}`}
      >
        <Globe size={15} />
        <span>{LOCALE_NAMES[locale].short}</span>
      </button>
      {open && (
        <ul
          ref={list}
          id={`${id}-list`}
          role="listbox"
          aria-label={t("label")}
          onKeyDown={onListKey}
          className={`anim-overlay absolute z-[80] mt-2 w-52 overflow-hidden rounded-xl border border-line bg-white p-1 shadow-[0_18px_40px_-20px_rgb(17_17_17/0.35)] ${
            menu ? "left-0 bottom-full mb-2" : "right-0"
          }`}
        >
          {LOCALES.map((l, i) => {
            const current = l === locale;
            return (
              <li
                key={l}
                role="option"
                aria-selected={current}
                lang={l}
                tabIndex={i === focus ? 0 : -1}
                onClick={() => choose(l)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") (e.preventDefault(), choose(l));
                }}
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-[14px] outline-none ${
                  current ? "text-ink" : "text-ink/75"
                } hover:bg-surface-2 focus-visible:bg-surface-2`}
              >
                <span className="flex items-baseline gap-2.5">
                  <span className="w-6 font-mono text-[11px] text-muted">{LOCALE_NAMES[l].short}</span>
                  {LOCALE_NAMES[l].native}
                </span>
                {current && (
                  <span className="text-accent">
                    <Check size={15} />
                    <span className="sr-only">{t("current")}</span>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
