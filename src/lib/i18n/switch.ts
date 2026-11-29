"use client";

import { LOCALE_COOKIE, type Locale } from "@/i18n/routing";

/**
 * Remembering where the visitor was when they change language.
 *
 * Positions are stored as "section id + fraction of that section", because the
 * same section has a different height in each language.
 */
const KEY = "portfolio:locale-switch";
const HOME_SECTIONS = ["home", "about", "projects", "journey", "achievements", "toolkit", "beyond", "contact"];

export interface Anchor {
  id: string;
  ratio: number;
}

export type SwitchState =
  | { to: Locale; at: number; kind: "home"; home: Anchor | null }
  | { to: Locale; at: number; kind: "window"; slug: string; home: Anchor | null; section: Anchor | null }
  | { to: Locale; at: number; kind: "page"; section: Anchor | null };

export function rememberLocale(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
}

/** The anchor element in view: the last one whose top is above the reading line. */
function anchorIn(ids: string[] | NodeListOf<Element>, viewTop: number, line: number): Anchor | null {
  const els = (Array.isArray(ids) ? ids.map((id) => document.getElementById(id)) : [...ids]).filter(Boolean) as HTMLElement[];
  let best: HTMLElement | null = null;
  for (const el of els) if (el.getBoundingClientRect().top - viewTop <= line) best = el;
  if (!best) return null;
  const r = best.getBoundingClientRect();
  return { id: best.id, ratio: Math.max(0, Math.min(1, (viewTop + line - r.top) / Math.max(1, r.height))) };
}

export function captureState(to: Locale, pathname: string): SwitchState {
  const at = Date.now();
  const header = 72;
  const home = HOME_SECTIONS.some((id) => document.getElementById(id)) ? anchorIn(HOME_SECTIONS, 0, header + 8) : null;
  const project = /^\/projects\/([^/]+)/.exec(pathname)?.[1];
  const scroller = document.getElementById("project-window-scroll");
  if (project && scroller) {
    const top = scroller.getBoundingClientRect().top;
    return { to, at, kind: "window", slug: project, home, section: anchorIn(scroller.querySelectorAll("section[id^='cs-']"), top, 24) };
  }
  if (project) return { to, at, kind: "page", section: anchorIn(document.querySelectorAll("section[id^='cs-']"), 0, header + 24) };
  return { to, at, kind: "home", home };
}

export function saveState(s: SwitchState) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(s));
  } catch {}
}

/** Read (and optionally consume) the pending state for this locale. Ignored after 15 s. */
export function pendingState(locale: Locale, consume = false): SwitchState | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as SwitchState;
    if (s.to !== locale || Date.now() - s.at > 15000) return null;
    if (consume) sessionStorage.removeItem(KEY);
    return s;
  } catch {
    return null;
  }
}

export function clearState() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {}
}

/** Scroll so that `anchor` is back at the reading line, inside `scroller` or the window. */
export function restoreAnchor(anchor: Anchor | null, scroller?: HTMLElement | null, line = 80) {
  if (!anchor) return;
  const el = document.getElementById(anchor.id);
  if (!el) return;
  const apply = () => {
    const r = el.getBoundingClientRect();
    const target = r.top + r.height * anchor.ratio - line;
    if (scroller) scroller.scrollTop += target - scroller.getBoundingClientRect().top;
    else window.scrollTo({ top: window.scrollY + target, behavior: "instant" as ScrollBehavior });
  };
  apply();
  // Re-apply once late layout (fonts, images) has settled.
  requestAnimationFrame(apply);
  setTimeout(apply, 350);
}
