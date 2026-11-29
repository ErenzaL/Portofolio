"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

/**
 * TableOfContents — persistent case-study navigation with active-section
 * tracking. `rootId` is the scrolling element (the project window); omit it
 * on the full-page route, where the document scrolls.
 */
export default function TableOfContents({ items, rootId, variant = "sidebar" }: { items: { id: string; title: string }[]; rootId?: string; variant?: "sidebar" | "bar" }) {
  const t = useTranslations("case");
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const root = rootId ? document.getElementById(rootId) : null;
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { root, rootMargin: "-15% 0px -70% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items, rootId]);

  const go = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    setActive(id);
    el.focus({ preventScroll: true });
  };

  if (variant === "bar")
    return (
      <nav aria-label={t("sectionsNav")} className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none]">
        <ul className="flex gap-1.5">
          {items.map((it) => (
            <li key={it.id}>
              <button type="button" onClick={() => go(it.id)} aria-current={active === it.id ? "true" : undefined} className={`h-8 rounded-full px-3 text-[13px] whitespace-nowrap ${active === it.id ? "bg-ink text-white" : "border border-line text-ink"}`}>
                {it.title}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    );

  return (
    <nav aria-label={t("sectionsNav")}>
      <p className="mb-3 font-mono text-[11px] tracking-[0.05em] text-muted uppercase">{t("contents")}</p>
      <ol className="space-y-0.5 border-l border-line">
        {items.map((it, i) => (
          <li key={it.id}>
            <button
              type="button"
              onClick={() => go(it.id)}
              aria-current={active === it.id ? "true" : undefined}
              className={`-ml-px flex w-full gap-2.5 border-l-2 py-1.5 pl-3 text-left text-[14px] transition-colors ${active === it.id ? "border-accent text-ink" : "border-transparent text-muted hover:text-ink"}`}
            >
              <span className="tabular font-mono text-[10.5px] leading-5">{String(i + 1).padStart(2, "0")}</span>
              {it.title}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
