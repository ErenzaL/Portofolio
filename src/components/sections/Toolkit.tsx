"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import type { SkillGroup } from "@content/skills";
import { TONES, type Tone } from "@content/types";
import SectionLabel from "@/components/site/SectionLabel";
import { ArrowUpRight } from "@/components/ui/icons";

export interface ToolkitProject {
  slug: string;
  index: string;
  title: string;
  tone: Tone;
}

/**
 * The technical toolkit as a workbench: a fanned deck of category cards, a
 * keyboard of tools for the chosen category, and an inspector that shows which
 * real projects used each tool (opening their case-study windows).
 */
export default function Toolkit({ groups, projects }: { groups: SkillGroup[]; projects: ToolkitProject[] }) {
  const t = useTranslations("toolkit");
  const [g, setG] = useState(0);
  const [skill, setSkill] = useState(groups[0].items[0].label);
  const [inView, setInView] = useState(false);
  const [settled, setSettled] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tiltRef = useRef<HTMLDivElement>(null);
  const id = useId();

  const group = groups[g];
  const tone = TONES[group.tone];
  const selected = group.items.find((s) => s.label === skill) ?? group.items[0];
  const used = selected.projects.map((slug) => projects.find((p) => p.slug === slug)).filter(Boolean) as ToolkitProject[];
  const total = groups.reduce((n, x) => n + x.items.length, 0);
  const linked = new Set(groups.flatMap((x) => x.items.flatMap((s) => s.projects))).size;
  const maxUse = Math.max(...groups.flatMap((x) => x.items.map((s) => s.projects.length)));

  // Staggered reveal the first time the section scrolls into view.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    let t: ReturnType<typeof setTimeout>;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setInView(true);
        t = setTimeout(() => setSettled(true), 1400); // stagger only for the first reveal
        io.disconnect();
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => (io.disconnect(), clearTimeout(t));
  }, []);

  const choose = (i: number) => {
    setG(i);
    setSkill(groups[i].items[0].label);
  };
  const onTabKey = (e: KeyboardEvent) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (g + d + groups.length) % groups.length;
    choose(n);
    tabRefs.current[n]?.focus();
  };

  // The front card leans gently toward the pointer.
  const onTilt = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    tiltRef.current?.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
    tiltRef.current?.style.setProperty("--ry", `${(x * 10).toFixed(2)}deg`);
  };
  const resetTilt = () => {
    tiltRef.current?.style.setProperty("--rx", "0deg");
    tiltRef.current?.style.setProperty("--ry", "0deg");
  };

  return (
    <section
      ref={sectionRef}
      id="toolkit"
      aria-labelledby="toolkit-title"
      data-inview={inView ? "true" : "false"}
      data-settled={settled ? "true" : "false"}
      className="toolkit relative overflow-hidden bg-dark py-24 text-white md:py-36"
      style={{ "--tone": tone } as CSSProperties}
    >
      {/* faint workbench grid */}
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />

      <div className="relative mx-auto max-w-[1440px] px-5 md:px-8">
        <SectionLabel index="04" label={t("label")} dark />
        <div className="mt-8 flex items-end justify-between gap-6">
          <div>
            <h2 id="toolkit-title" className="text-[clamp(3rem,7vw,6.5rem)] leading-[0.92] font-semibold tracking-[-0.045em]">
              {t("titleA")}<span style={{ color: TONES.terracotta }}>.</span>
            </h2>
            <p className="mt-6 max-w-[560px] text-[18px] leading-relaxed text-white/60">
              {t("intro")}
            </p>
          </div>
          <Image src="/assets/chibi/coding.webp" width={560} height={560} alt="" aria-hidden sizes="140px" className="hidden w-[130px] md:block" />
        </div>

        <div className="mt-14 grid gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-12">
          {/* ------------------------------------------------ category deck */}
          <div className="min-w-0 lg:col-span-5">
            <div role="tablist" aria-label={t("areas")} onKeyDown={onTabKey} className="-mx-5 mb-6 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] lg:mx-0 lg:mb-10 lg:flex-wrap lg:px-0">
              {groups.map((grp, i) => (
                <button
                  key={grp.id}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  role="tab"
                  id={`${id}-tab-${i}`}
                  aria-selected={i === g}
                  aria-controls={`${id}-panel`}
                  tabIndex={i === g ? 0 : -1}
                  onClick={() => choose(i)}
                  className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-[14px] transition-colors ${
                    i === g ? "border-white bg-white text-ink" : "border-white/15 text-white/75 hover:border-white/50 hover:text-white"
                  }`}
                >
                  <span className="size-2 rounded-full" style={{ background: TONES[grp.tone] }} />
                  {grp.group}
                </button>
              ))}
            </div>
            {/* the deck mirrors the tabs; clicking a peeking card also selects it */}
            <div aria-hidden className="toolkit-deck relative" onPointerMove={onTilt} onPointerLeave={resetTilt}>
              {groups.map((grp, i) => {
                const offset = (i - g + groups.length) % groups.length; // 0 = front
                const active = i === g;
                return (
                  <div
                    key={grp.id}
                    data-active={active ? "true" : "false"}
                    onClick={() => choose(i)}
                    className="toolkit-card group text-left"
                    style={{ "--o": offset, "--i": i, "--card-tone": TONES[grp.tone] } as CSSProperties}
                  >
                    <div ref={active ? tiltRef : undefined} className="toolkit-card__inner">
                      <span aria-hidden className="absolute inset-x-0 top-0 h-2.5 rounded-t-[22px]" style={{ background: "var(--card-tone)" }} />
                      <span className="flex items-center justify-between font-mono text-[11px] tracking-[0.05em] uppercase">
                        <span style={{ color: "var(--card-tone)" }}>{String(i + 1).padStart(2, "0")} / {String(groups.length).padStart(2, "0")}</span>
                        <span className="text-muted">{t("tools", { count: grp.items.length })}</span>
                      </span>
                      <span className="mt-5 block text-[clamp(1.6rem,2.6vw,2.3rem)] leading-[1.02] font-semibold tracking-[-0.03em] text-ink">{grp.group}</span>
                      <span className="mt-3 block text-[15px] leading-snug text-muted">{grp.blurb}</span>
                      {/* most-used tools in this area, by number of projects */}
                      <span className="mt-auto block pt-6">
                        <span className="block font-mono text-[10.5px] tracking-[0.05em] text-muted uppercase">{t("mostUsed")}</span>
                        <span className="mt-3 block space-y-2">
                          {[...grp.items]
                            .sort((a, b) => b.projects.length - a.projects.length)
                            .slice(0, 4)
                            .map((s) => (
                              <span key={s.label} className="grid grid-cols-[7.5rem_1fr_1.25rem] items-center gap-2 text-[13px] text-ink/80">
                                <span className="truncate">{s.label}</span>
                                <span className="h-1.5 rounded-full bg-surface-2">
                                  <span className="block h-full rounded-full" style={{ width: `${(s.projects.length / maxUse) * 100}%`, background: "var(--card-tone)" }} />
                                </span>
                                <span className="tabular text-right font-mono text-[11px] text-muted">{s.projects.length}</span>
                              </span>
                            ))}
                        </span>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="mt-6 hidden font-mono text-[11px] text-white/40 lg:block">{t("hint")}</p>
          </div>

          {/* ------------------------------------------------ tool keys + inspector */}
          <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${g}`} className="min-w-0 lg:col-span-7">
            <ul key={group.id} className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {group.items.map((s, k) => {
                const on = s.label === selected.label;
                return (
                  <li key={s.label} className="toolkit-key" style={{ "--k": k } as CSSProperties}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => setSkill(s.label)}
                      onMouseEnter={() => setSkill(s.label)}
                      onFocus={() => setSkill(s.label)}
                      className={`flex h-full min-h-[76px] w-full flex-col justify-between rounded-xl border px-3.5 py-3 text-left transition-[transform,background-color,border-color,box-shadow] duration-200 ${
                        on
                          ? "-translate-y-0.5 border-transparent bg-white text-ink shadow-[0_6px_0_0_var(--tone),0_18px_40px_-20px_rgb(0_0_0/0.9)]"
                          : "border-line-dark bg-[#181818] text-white shadow-[0_3px_0_0_#262626] hover:-translate-y-0.5 hover:border-white/25"
                      }`}
                    >
                      <span className="text-[15px] leading-tight font-medium">{s.label}</span>
                      <span className={`mt-2 flex items-center gap-1 font-mono text-[10.5px] ${on ? "text-muted" : "text-white/40"}`}>
                        {s.projects.length ? (
                          <>
                            {s.projects.slice(0, 6).map((p) => {
                              const proj = projects.find((x) => x.slug === p);
                              return <span key={p} className="size-1.5 rounded-full" style={{ background: proj ? TONES[proj.tone] : "#666", outline: on ? "none" : "1px solid rgb(255 255 255 / 0.15)" }} />;
                            })}
                            <span className="ml-1">{t("projectsCount", { count: s.projects.length })}</span>
                          </>
                        ) : (
                          t("coursework")
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <div aria-live="polite" className="mt-6 rounded-2xl border border-line-dark bg-[#161616] p-5 md:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-[22px] font-semibold tracking-[-0.02em]">{selected.label}</p>
                <p className="font-mono text-[11px] tracking-[0.05em] text-white/45 uppercase">{group.group}</p>
              </div>
              {used.length ? (
                <>
                  <p className="mt-1 text-[14px] text-white/55">{t("usedIn", { count: used.length })}</p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {used.map((p) => (
                      <li key={p.slug}>
                        <Link
                          href={`/projects/${p.slug}`}
                          scroll={false}
                          // Safari does not focus links on click; focus it so the window can hand focus back.
                          onClick={(e) => e.currentTarget.focus()}
                          className="group inline-flex h-10 items-center gap-2 rounded-full border border-white/15 pr-3 pl-3 text-[14px] transition-colors hover:border-white hover:bg-white hover:text-ink"
                        >
                          <span className="size-2 rounded-full" style={{ background: TONES[p.tone] }} />
                          <span className="tabular font-mono text-[11px] text-white/45 group-hover:text-muted">{p.index}</span>
                          {p.title}
                          <ArrowUpRight size={14} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="mt-2 text-[14px] leading-relaxed text-white/55">{t("notUsed")}</p>
              )}
            </div>

            <p className="mt-6 font-mono text-[11px] text-white/40">
              {t("summary", { tools: total, areas: groups.length, projects: linked })}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
