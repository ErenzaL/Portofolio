"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { CATEGORY_TONES, TONES, type Category, type ProjectCard } from "@content/types";
import SectionLabel from "@/components/site/SectionLabel";
import ProjectFolder from "./ProjectFolder";

type Filter = Category | "all";
const FILTERS: Filter[] = ["all", "ai-llm", "computer-vision", "data-science", "full-stack", "product-design"];

export default function ProjectsSection({ projects }: { projects: ProjectCard[] }) {
  const t = useTranslations();
  const [filter, setFilter] = useState<Filter>("all");
  // Keep the chosen filter when the language changes (see LocaleStateRestore).
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("portfolio:filter") as Filter | null;
      // Restored after hydration so the server-rendered list always matches.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved && FILTERS.includes(saved)) setFilter(saved);
    } catch {}
  }, []);
  useEffect(() => {
    try {
      sessionStorage.setItem("portfolio:filter", filter);
    } catch {}
  }, [filter]);
  const counts = useMemo(() => {
    const c: Record<string, number> = { all: projects.length };
    for (const p of projects) for (const k of p.categories) c[k] = (c[k] ?? 0) + 1;
    return c;
  }, [projects]);
  const shown = filter === "all" ? projects : projects.filter((p) => p.categories.includes(filter));

  return (
    <section id="projects" aria-labelledby="projects-title" className="relative bg-canvas py-24 md:py-36">
      <div className="mx-auto max-w-[1440px] px-5 md:px-8">
        <SectionLabel index="02" label={t("projects.label")} />
        <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-[760px]">
            <h2 id="projects-title" className="text-[clamp(3rem,7vw,6.5rem)] leading-[0.92] font-semibold tracking-[-0.045em] text-ink">
              {t("projects.title")}
            </h2>
            <p className="mt-6 max-w-[560px] text-[18px] leading-relaxed text-muted">
              {t("projects.intro")}
            </p>
          </div>
          <Image src="/assets/chibi/laptop.webp" width={560} height={560} alt="" aria-hidden sizes="140px" className="hidden w-[130px] self-end md:block" />
        </div>

        <div role="group" aria-label={t("projects.filterLabel")} className="mt-12 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-[14px] transition-colors ${
                filter === f ? "border-ink bg-ink text-white" : "border-line text-ink hover:border-ink"
              }`}
            >
              {f !== "all" && <span aria-hidden className="size-2 rounded-full" style={{ background: TONES[CATEGORY_TONES[f]] }} />}
              {f === "all" ? t("projects.all") : t(`categories.${f}`)}
              <span className={`tabular font-mono text-[11px] ${filter === f ? "text-white/60" : "text-muted"}`}>{counts[f] ?? 0}</span>
            </button>
          ))}
        </div>
        <p className="sr-only" aria-live="polite">
          {t("projects.showing", { count: shown.length })}
        </p>

        <ul className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-y-14">
          {shown.map((p) => {
            const featured = filter === "all" && !!p.featured;
            return (
              <li key={p.slug} className={featured ? "md:col-span-1 lg:col-span-6" : "lg:col-span-4"}>
                <ProjectFolder project={p} featured={featured} />
              </li>
            );
          })}
          {filter === "all" && (
            <li className="md:col-span-2 lg:col-span-8">
              <a
                href="https://github.com/ErenzaL"
                target="_blank"
                rel="noreferrer"
                className="group flex h-full min-h-[200px] flex-col justify-between rounded-[20px] border border-dashed border-line p-6 transition-colors hover:border-ink md:p-8"
              >
                <span className="font-mono text-[11px] tracking-[0.04em] text-muted uppercase">{t("projects.archiveKicker")}</span>
                <span className="flex items-end justify-between gap-6">
                  <span>
                    <span className="block text-[clamp(1.5rem,2.4vw,2.25rem)] leading-tight font-semibold tracking-[-0.03em] text-ink">{t("projects.archiveTitle")}</span>
                    <span className="mt-1.5 block text-[15px] text-muted">{t("projects.archiveBody")}</span>
                  </span>
                  <span aria-hidden className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-line text-ink transition-colors group-hover:bg-ink group-hover:text-white">↗</span>
                </span>
              </a>
            </li>
          )}
        </ul>
      </div>
    </section>
  );
}
