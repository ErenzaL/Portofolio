"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState, type CSSProperties, type MouseEvent } from "react";
import { CATEGORY_TONES, TONES, type ProjectCard } from "@content/types";
import { Link, useRouter } from "@/i18n/navigation";
import { ArrowUpRight } from "@/components/ui/icons";

const ACTIVE_STATUSES = new Set(["live", "in-development"]);

/** Remembered so the window can return focus to the folder that opened it. */
export const lastOpened = { slug: "" };

/** `color-mix` helper: a tint of the folder tone over white. */
const tint = (pct: number) => `color-mix(in oklab, var(--tone) ${pct}%, white)`;

export default function ProjectFolder({ project, featured = false }: { project: ProjectCard; featured?: boolean }) {
  const router = useRouter();
  const t = useTranslations();
  const [opening, setOpening] = useState(false);
  const href = `/projects/${project.slug}`;
  const preview = project.preview ?? project.cover;
  const live = ACTIVE_STATUSES.has(project.status);

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    lastOpened.slug = project.slug;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return router.push(href, { scroll: false });
    setOpening(true);
    // Let the folder open for a beat, then hand over to the project window.
    window.setTimeout(() => {
      router.push(href, { scroll: false });
      window.setTimeout(() => setOpening(false), 400);
    }, 230);
  };

  return (
    <Link
      href={href}
      scroll={false}
      onClick={onClick}
      data-folder={project.slug}
      data-opening={opening ? "true" : "false"}
      aria-label={t("projects.open", { index: project.index, title: project.title })}
      style={{ "--tone": TONES[project.tone] } as CSSProperties}
      className="folder group relative flex h-full flex-col rounded-[20px] pt-7 outline-offset-4"
    >
      {/* back panel (tinted) + coloured tab */}
      <span aria-hidden className="absolute inset-x-0 top-7 bottom-0 rounded-[20px] rounded-tl-none border" style={{ background: tint(9), borderColor: tint(22) }} />
      <span
        aria-hidden
        className="absolute top-0 left-0 flex h-[29px] w-[46%] min-w-[150px] items-center gap-2.5 rounded-t-[14px] px-4 font-mono text-[11px] text-white"
        style={{ background: "var(--tone)" }}
      >
        <span className="tabular font-medium">{project.index}</span>
        <span className="truncate text-white/75">{project.slug}</span>
      </span>

      {/* document peeking out: white paper, tinted header strip, real screenshot */}
      <span
        aria-hidden
        className={`folder__doc relative mx-[6%] mt-4 block shrink-0 rotate-[-1.2deg] overflow-hidden rounded-[10px] border border-line bg-white shadow-[0_2px_6px_rgb(17_17_17/0.06)] ${
          featured ? "h-[210px] lg:h-[260px]" : "h-[190px]"
        }`}
      >
        <span className="flex h-5 items-center gap-1 px-2" style={{ background: tint(14) }}>
          <span className="size-1.5 rounded-full" style={{ background: "var(--tone)" }} />
          <span className="h-1 w-10 rounded-full" style={{ background: tint(35) }} />
        </span>
        <span className="relative block h-[calc(100%-1.25rem)] w-full overflow-hidden" style={{ background: tint(10) }}>
          <Image
            src={preview.src}
            alt=""
            fill
            sizes={featured ? "(max-width: 767px) 90vw, 45vw" : "(max-width: 767px) 90vw, 30vw"}
            className="object-cover object-top"
          />
          {project.mascot && (
            <>
              {/* the character lives inside the folder: half hidden behind the front flap, breathing and swaying,
                  and it pops up to say hi when the folder is hovered or focused */}
              <span className="folder__mascot pointer-events-none absolute bottom-[-10%] left-[27%] h-[92%]">
                <Image src={project.mascot.src} alt="" width={project.mascot.width} height={project.mascot.height} sizes="200px" className="folder__mascot-img h-full w-auto" />
              </span>
              <span className="folder__hi absolute top-[9%] left-[50%] rounded-full rounded-bl-[4px] bg-white px-2.5 py-1 text-[11px] font-medium whitespace-nowrap text-ink shadow-[0_4px_12px_rgb(17_17_17/0.18)]">
                {t("projects.mascotHi", { name: project.title })}
              </span>
            </>
          )}
        </span>
      </span>

      {/* front flap */}
      {/* front flap: grows with its content and overlaps the bottom of the document */}
      <span className="folder__flap relative z-10 -mt-14 flex flex-1 flex-col rounded-[20px] border border-line bg-white p-5 md:p-6">
        <span className="flex items-center justify-between gap-3">
          <span className="flex min-w-0 flex-wrap gap-1.5">
            {project.categories.map((c) => (
              <span key={c} className="inline-flex items-center gap-1.5 rounded-full border border-line px-2 py-0.5 font-mono text-[10.5px] tracking-[0.02em] text-ink/75">
                <span className="size-1.5 rounded-full" style={{ background: TONES[CATEGORY_TONES[c]] }} />
                {t(`categories.${c}`)}
              </span>
            ))}
          </span>
          <span className={`inline-flex shrink-0 items-center gap-1.5 font-mono text-[10.5px] ${live ? "text-ink" : "text-muted"}`}>
            <span className={`size-1.5 rounded-full ${live ? "animate-pulse motion-reduce:animate-none" : ""}`} style={{ background: live ? "var(--tone)" : "#a3a3a3" }} />
            {t(`status.${project.status}`)}
          </span>
        </span>

        <span className="mt-auto block min-w-0 pt-6">
          <span className={`block leading-[1.02] font-semibold tracking-[-0.03em] text-ink ${featured ? "text-[clamp(1.6rem,2.5vw,2.35rem)]" : "text-[clamp(1.3rem,1.8vw,1.65rem)]"}`}>
            {project.title}
          </span>
          <span className="mt-1.5 line-clamp-1 block text-[14px] leading-snug text-muted md:line-clamp-2">{project.subtitle}</span>
        </span>

        <span className="mt-4 flex items-end justify-between gap-4 border-t border-line pt-3">
          {project.highlight ? (
            <span className="flex items-baseline gap-2">
              <span className="tabular font-display text-[20px] leading-none font-medium tracking-[-0.02em]" style={{ color: "var(--tone)" }}>
                {project.highlight.value}
              </span>
              <span className="font-mono text-[10.5px] text-muted uppercase">{project.highlight.label}</span>
            </span>
          ) : (
            <span className="font-mono text-[10.5px] text-muted uppercase">{project.type.split("—")[0].trim()}</span>
          )}
          <span
            aria-hidden
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-line text-ink transition-colors group-hover:border-transparent group-hover:bg-[var(--tone)] group-hover:text-white"
          >
            <ArrowUpRight size={16} />
          </span>
        </span>
      </span>
    </Link>
  );
}
