"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import type { GuideData, GuideProject } from "@/lib/i18n/guide";
import { ArrowUpRight, Close } from "@/components/ui/icons";

/**
 * Mini Erenza — a small, deterministic portfolio guide.
 *
 * It looks like a chat, but every answer is assembled from the verified,
 * localised portfolio content (see lib/i18n/guide.ts). There is no free text
 * input, no model and no network request: visitors pick a question and get a
 * short factual answer with links to the matching section or project.
 */

const QUESTIONS = ["about", "ai", "vision", "skills", "experience", "cv", "contact"] as const;
type Q = (typeof QUESTIONS)[number];
type Msg = { id: number; from: "guide" | "user"; q: Q | "hello" };

const AVATAR = "/assets/chibi/waving.webp";
const TEASER_KEY = "portfolio:guide-teaser";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function PortfolioGuide({ data }: { data: GuideData }) {
  const t = useTranslations("guide");
  const ts = useTranslations("status");
  const locale = useLocale();
  const pathname = usePathname();
  const onHome = pathname === "/";
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [typing, setTyping] = useState<Q | null>(null);
  const [teaser, setTeaser] = useState(false);
  const nextId = useRef(1);
  const launcher = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const titleId = useId();

  const asked = new Set(msgs.filter((m) => m.from === "user").map((m) => m.q));
  const remaining = QUESTIONS.filter((q) => !asked.has(q));
  const suggestions = remaining.length ? remaining : QUESTIONS;

  // One gentle teaser per session, a few seconds after arrival.
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(TEASER_KEY) === "1";
    } catch {}
    if (seen) return;
    const show = setTimeout(() => setTeaser(true), 4000);
    const hide = setTimeout(() => setTeaser(false), 13000);
    return () => (clearTimeout(show), clearTimeout(hide));
  }, []);
  const dismissTeaser = () => {
    setTeaser(false);
    try {
      sessionStorage.setItem(TEASER_KEY, "1");
    } catch {}
  };

  const openGuide = () => {
    dismissTeaser();
    if (!msgs.length) setMsgs([{ id: nextId.current++, from: "guide", q: "hello" }]);
    setOpen(true);
  };
  const minimize = useCallback(() => {
    setOpen(false);
    launcher.current?.focus();
  }, []);
  const close = () => {
    clearTimeout(timer.current);
    setTyping(null);
    setMsgs([]);
    setOpen(false);
    launcher.current?.focus();
  };
  const restart = () => {
    clearTimeout(timer.current);
    setTyping(null);
    setMsgs([{ id: nextId.current++, from: "guide", q: "hello" }]);
  };

  const ask = (q: Q) => {
    if (typing) return;
    setMsgs((m) => [...m, { id: nextId.current++, from: "user", q }]);
    const reply = () => {
      setTyping(null);
      setMsgs((m) => [...m, { id: nextId.current++, from: "guide", q }]);
    };
    if (reduced()) reply();
    else {
      setTyping(q);
      timer.current = setTimeout(reply, 650);
    }
  };

  // Focus: the first suggestion on open; the newest answer after each reply.
  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>("[data-suggestion]")?.focus());
  }, [open]);
  useEffect(() => {
    const el = log.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: reduced() ? "auto" : "smooth" });
    const last = msgs.at(-1);
    if (open && last?.from === "guide" && last.q !== "hello") el.querySelector<HTMLElement>(`[data-msg="${last.id}"]`)?.focus({ preventScroll: true });
  }, [msgs, typing, open]);
  useEffect(() => () => clearTimeout(timer.current), []);

  // Escape minimises; focus goes back to the launcher.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && panel.current?.contains(document.activeElement)) {
        e.preventDefault();
        minimize();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, minimize]);

  /* ---------------------------------------------------------- answers -- */

  const section = (id: string, label: string) => ({ href: onHome ? `#${id}` : `/${locale}#${id}`, label });
  const projectsIn = (cat: GuideProject["categories"][number]) => data.projects.filter((p) => p.categories.includes(cat));

  const answer = (q: Q | "hello"): { text: ReactNode; list?: ReactNode; actions: { href: string; label: string; external?: boolean }[] } => {
    switch (q) {
      case "hello":
        return { text: <>{t("intro")}</>, actions: [] };
      case "about":
        return {
          text: <>{t("a.about", { role: data.role, school: data.school, years: data.years, origin: data.origin, basedIn: data.basedIn, languages: data.languages.join(", ") })}</>,
          list: <p className="mt-2 font-mono text-[11px] text-muted">{t("a.aboutFacts", { gpa: data.gpa, deans: data.deans })}</p>,
          actions: [section("about", t("go.about")), section("journey", t("go.journey"))],
        };
      case "ai":
      case "vision": {
        const list = projectsIn(q === "ai" ? "ai-llm" : "computer-vision");
        return {
          text: <>{t(`a.${q}`, { count: list.length })}</>,
          list: <ProjectList items={list} status={(s) => ts(s)} openLabel={(title) => t("go.open", { title })} onNavigate={() => setOpen(false)} />,
          actions: [section("projects", t("go.projects"))],
        };
      }
      case "skills":
        return {
          text: <>{t("a.skills", { groups: data.skills.length, tools: data.skills.reduce((n, g) => n + g.count, 0) })}</>,
          list: (
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {data.topTools.map((x) => (
                <li key={x} className="rounded-full border border-line bg-white px-2 py-0.5 font-mono text-[11px] text-ink/80">
                  {x}
                </li>
              ))}
            </ul>
          ),
          actions: [section("toolkit", t("go.toolkit"))],
        };
      case "experience":
        return {
          text: <>{t("a.experience")}</>,
          list: (
            <ul className="mt-2 space-y-2">
              {data.experience.map((e) => (
                <li key={e.org + e.period} className="border-l-2 border-accent/40 pl-2.5">
                  <span className="block text-[13.5px] font-medium text-ink">{e.role}</span>
                  <span className="block text-[12.5px] text-muted">
                    {e.org}
                    {e.period && <span className="font-mono text-[11px]"> · {e.period}</span>}
                  </span>
                </li>
              ))}
            </ul>
          ),
          actions: [section("journey", t("go.journey"))],
        };
      case "cv":
        return data.cv
          ? { text: <>{t("a.cv")}</>, actions: [{ href: data.cv, label: t("go.cv"), external: true }] }
          : { text: <>{t("a.cvMissing")}</>, actions: [section("contact", t("go.contact"))] };
      case "contact":
        return {
          text: <>{t("a.contact")}</>,
          list: <p className="mt-2 font-mono text-[12px] break-all text-ink">{data.email}</p>,
          actions: [
            { href: `mailto:${data.email}`, label: t("go.email"), external: true },
            { href: data.links.linkedin, label: "LinkedIn", external: true },
            { href: data.links.github, label: "GitHub", external: true },
            ...(data.links.instagram ? [{ href: data.links.instagram, label: "Instagram", external: true }] : []),
            section("contact", t("go.contact")),
          ],
        };
    }
  };

  /* -------------------------------------------------------------- view -- */

  return (
    <div className="guide fixed right-4 bottom-4 z-30 flex flex-col items-end gap-3 md:right-6 md:bottom-6">
      {open && (
        <div
          ref={panel}
          role="dialog"
          aria-modal="false"
          aria-labelledby={titleId}
          className="guide-panel flex h-[min(620px,calc(100dvh-var(--header-h)-7.25rem))] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-[22px] border border-line bg-white shadow-[0_30px_80px_-30px_rgb(17_17_17/0.45)]"
        >
          {/* header */}
          <div className="flex items-center gap-3 border-b border-line bg-surface-2 px-4 py-3">
            <span className="relative inline-flex size-10 shrink-0 items-end justify-center overflow-hidden rounded-full border border-line bg-white">
              <Image src={AVATAR} alt="" width={40} height={40} className="translate-y-1 scale-125" />
              <span aria-hidden className="absolute right-0.5 bottom-0.5 size-2 rounded-full border border-white bg-accent" />
            </span>
            <div className="min-w-0 flex-1">
              <p id={titleId} className="text-[15px] leading-tight font-semibold text-ink">
                {t("title")}
              </p>
              <p className="font-mono text-[10.5px] leading-snug text-muted">{t("subtitle")}</p>
            </div>
            <button type="button" onClick={minimize} aria-label={t("minimize")} className="inline-flex size-8 items-center justify-center rounded-full text-ink hover:bg-white">
              <span aria-hidden className="h-[1.5px] w-3.5 rounded bg-current" />
            </button>
            <button type="button" onClick={close} aria-label={t("close")} className="inline-flex size-8 items-center justify-center rounded-full text-ink hover:bg-white">
              <Close size={16} />
            </button>
          </div>

          {/* conversation */}
          <div ref={log} role="log" aria-live="polite" aria-label={t("log")} className="scroll-quiet flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4">
            {msgs.map((m) =>
              m.from === "user" ? (
                <div key={m.id} className="guide-msg flex justify-end">
                  <p className="max-w-[85%] rounded-2xl rounded-br-md bg-ink px-3.5 py-2 text-[14px] leading-snug text-white">
                    <span className="sr-only">{t("you")}: </span>
                    {t(`q.${m.q as Q}`)}
                  </p>
                </div>
              ) : (
                <GuideBubble key={m.id} id={m.id} name={t("guide")} greeting={m.q === "hello" ? t("greeting") : undefined} onNavigate={() => setOpen(false)} {...answer(m.q)} />
              ),
            )}
            {typing && (
              <div className="guide-msg flex items-center gap-2" aria-label={t("typing")} role="status">
                <span className="inline-flex gap-1 rounded-2xl rounded-bl-md bg-surface-2 px-3.5 py-3">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="guide-dot size-1.5 rounded-full bg-ink/40" style={{ animationDelay: `${i * 140}ms` }} />
                  ))}
                </span>
              </div>
            )}
          </div>

          {/* suggestions */}
          <div className="border-t border-line px-3 pt-2.5 pb-3">
            <div className="flex items-center justify-between px-1 pb-2">
              <p className="font-mono text-[10.5px] tracking-[0.04em] text-muted uppercase">{asked.size ? t("more") : t("suggestions")}</p>
              {asked.size > 0 && (
                <button type="button" onClick={restart} className="rounded-full px-2 py-0.5 font-mono text-[10.5px] text-muted underline-offset-2 hover:text-ink hover:underline">
                  {t("restart")}
                </button>
              )}
            </div>
            <ul aria-label={t("suggestions")} className="flex max-h-[7.5rem] flex-wrap gap-1.5 overflow-y-auto">
              {suggestions.map((q) => (
                <li key={q}>
                  <button
                    type="button"
                    data-suggestion
                    disabled={!!typing}
                    onClick={() => ask(q)}
                    className="rounded-full border border-line bg-white px-3 py-1.5 text-left text-[13px] text-ink transition-colors hover:border-ink disabled:opacity-50"
                  >
                    {t(`q.${q}`)}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* teaser + launcher */}
      <div className="flex items-end gap-2">
        {teaser && !open && (
          <div className="guide-msg mb-2 flex items-center gap-1 rounded-2xl rounded-br-md border border-line bg-white py-2 pr-1.5 pl-3.5 text-[13.5px] text-ink shadow-[0_14px_30px_-18px_rgb(17_17_17/0.4)]">
            <button type="button" onClick={openGuide} className="text-left">
              {t("teaser")}
            </button>
            <button type="button" onClick={dismissTeaser} aria-label={t("dismissTeaser")} className="inline-flex size-6 items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-ink">
              <Close size={12} />
            </button>
          </div>
        )}
        <button
          ref={launcher}
          type="button"
          onClick={() => (open ? minimize() : openGuide())}
          aria-expanded={open}
          aria-label={t("launcher")}
          className="guide-launcher group relative inline-flex size-[60px] items-end justify-center overflow-hidden rounded-full border border-line bg-white shadow-[0_16px_34px_-18px_rgb(17_17_17/0.55)] transition-transform hover:-translate-y-0.5"
        >
          <Image src={AVATAR} alt="" width={60} height={60} className="translate-y-1.5 scale-[1.2] transition-transform group-hover:rotate-[-4deg]" />
          {!open && msgs.length > 0 && <span aria-hidden className="absolute top-1.5 right-1.5 size-2.5 rounded-full border-2 border-white bg-accent" />}
        </button>
      </div>
    </div>
  );
}

function GuideBubble({
  id,
  name,
  greeting,
  text,
  list,
  actions,
  onNavigate,
}: {
  id: number;
  onNavigate: () => void;
  name: string;
  greeting?: string;
  text: ReactNode;
  list?: ReactNode;
  actions: { href: string; label: string; external?: boolean }[];
}) {
  return (
    <div data-msg={id} tabIndex={-1} className="guide-msg flex gap-2 outline-none">
      <Image src={AVATAR} alt="" width={26} height={26} className="mt-0.5 size-[26px] shrink-0 rounded-full border border-line bg-white object-cover object-top" />
      <div className="min-w-0 flex-1 rounded-2xl rounded-tl-md bg-surface-2 px-3.5 py-2.5 text-[14px] leading-relaxed text-ink">
        <span className="sr-only">{name}: </span>
        {greeting && <p className="font-semibold">{greeting}</p>}
        <p className={greeting ? "mt-0.5 text-ink/80" : ""}>{text}</p>
        {list}
        {actions.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {actions.map((a) => (
              <a
                key={a.href + a.label}
                href={a.href}
                {...(a.external ? { target: a.href.startsWith("mailto:") ? undefined : "_blank", rel: "noreferrer" } : { onClick: onNavigate })}
                className="inline-flex items-center gap-1 rounded-full bg-ink px-2.5 py-1 font-mono text-[11px] text-white transition-colors hover:bg-accent"
              >
                {a.label}
                {a.external && <ArrowUpRight size={11} />}
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ProjectList({
  items,
  status,
  openLabel,
  onNavigate,
}: {
  items: GuideProject[];
  status: (s: GuideProject["status"]) => string;
  openLabel: (title: string) => string;
  onNavigate: () => void;
}) {
  return (
    <ul className="mt-2 space-y-1.5">
      {items.map((p) => (
        <li key={p.slug}>
          <Link
            href={`/projects/${p.slug}`}
            scroll={false}
            onClick={onNavigate}
            aria-label={openLabel(p.title)}
            className="group block rounded-xl border border-line bg-white px-3 py-2 transition-colors hover:border-ink"
          >
            <span className="flex items-baseline justify-between gap-2">
              <span className="text-[13.5px] leading-snug font-semibold text-ink group-hover:text-accent">{p.title}</span>
              <span className="tabular shrink-0 font-mono text-[10.5px] text-muted">{p.index}</span>
            </span>
            <span className="mt-0.5 line-clamp-2 block text-[12.5px] leading-snug text-muted">{p.subtitle}</span>
            <span className="mt-1 block font-mono text-[10px] tracking-[0.03em] text-accent uppercase">{status(p.status)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
