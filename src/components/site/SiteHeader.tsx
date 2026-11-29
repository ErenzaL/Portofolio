"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "@/i18n/navigation";
import LanguageSwitcher from "./LanguageSwitcher";
import { Close, Menu } from "@/components/ui/icons";

export const NAV = [{ id: "home" }, { id: "about" }, { id: "projects" }, { id: "journey" }, { id: "toolkit" }, { id: "contact" }] as const;

/**
 * Sticky navigation with active-section tracking, a reading-progress line and
 * an accessible full-screen menu on small screens.
 */
export default function SiteHeader() {
  const pathname = usePathname();
  const t = useTranslations("nav");
  const locale = useLocale();
  const onHome = pathname === "/";
  const [active, setActive] = useState<string>("home");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Active section: the section crossing the upper-middle of the viewport.
  useEffect(() => {
    if (!onHome) return;
    const els = NAV.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [onHome]);

  // Header border + reading progress (rAF-throttled, transform only).
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setScrolled(h.scrollTop > 8);
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${max > 0 ? h.scrollTop / max : 0})`;
    };
    const onScroll = () => (raf ||= requestAnimationFrame(update));
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Mobile menu: Escape closes, focus stays inside, focus returns to the toggle.
  useEffect(() => {
    if (!open) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const first = menuRef.current?.querySelector<HTMLElement>("a,button");
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "Tab" && menuRef.current) {
        const f = [...menuRef.current.querySelectorAll<HTMLElement>("a,button")];
        const i = f.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) (e.preventDefault(), f[f.length - 1].focus());
        else if (!e.shiftKey && i === f.length - 1) (e.preventDefault(), f[0].focus());
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
      toggleRef.current?.focus();
    };
  }, [open]);

  const href = (id: string) => (onHome ? `#${id}` : `/${locale}#${id}`);

  return (
    <header
      className={`anim-fade fixed inset-x-0 top-0 z-40 h-[var(--header-h)] bg-canvas transition-[border-color] duration-300 ${scrolled ? "border-b border-line" : "border-b border-transparent"}`}
      style={{ ["--d" as string]: "80ms" }}
    >
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-5 md:px-8">
        <a href={href("home")} className="font-sans text-[17px] font-bold tracking-[-0.02em] text-ink" aria-label={t("homeLink")}>
          ERENZA<span className="text-accent">.</span>
        </a>

        <nav aria-label={t("main")} className="ml-auto hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV.map((n) => {
              const isActive = onHome && active === n.id;
              return (
                <li key={n.id}>
                  <a
                    href={href(n.id)}
                    aria-current={isActive ? "true" : undefined}
                    className={`relative rounded-full px-3 py-2 font-mono text-[12px] tracking-[0.04em] uppercase transition-colors ${isActive ? "text-ink" : "text-muted hover:text-ink"}`}
                  >
                    {isActive && <span aria-hidden className="absolute top-1/2 left-0.5 size-1.5 -translate-y-1/2 rounded-full bg-accent" />}
                    {t(n.id)}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2 md:gap-0">
          <div className="md:ml-3">
            <LanguageSwitcher />
          </div>
        <button
          ref={toggleRef}
          type="button"
          className="-mr-2 inline-flex size-10 items-center justify-center rounded-full text-ink md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? t("closeMenu") : t("openMenu")}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <Close size={22} /> : <Menu size={22} />}
        </button>
        </div>
      </div>

      {/* reading progress */}
      <div aria-hidden className="absolute inset-x-0 bottom-[-1px] h-[2px] overflow-hidden">
        <div ref={progressRef} className="h-full origin-left scale-x-0 bg-accent" />
      </div>

      {open && (
        <div
          id="mobile-menu"
          ref={menuRef}
          role="dialog"
          aria-modal="true"
          aria-label={t("menu")}
          className="anim-overlay fixed inset-0 top-[var(--header-h)] z-40 flex flex-col bg-canvas px-5 pt-6 pb-10 md:hidden"
        >
          <ul className="flex flex-col">
            {NAV.map((n, i) => (
              <li key={n.id} className="border-b border-line">
                <a
                  href={href(n.id)}
                  onClick={() => setOpen(false)}
                  className="flex items-baseline justify-between py-4 text-[34px] leading-none font-semibold tracking-[-0.03em] text-ink"
                >
                  {t(n.id)}
                  <span className="font-mono text-[11px] font-normal text-muted">0{i + 1}</span>
                </a>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => setOpen(false)} className="mt-auto self-start font-mono text-[12px] text-muted uppercase">
            {t("closeMenu")}
          </button>
        </div>
      )}
    </header>
  );
}
