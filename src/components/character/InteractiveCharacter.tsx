"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { acquireStore, releaseStore, type FrameStore } from "@/lib/character/frame-store";
import { loadManifest, type CharacterManifest, type Tier } from "@/lib/character/manifest";
import { CharacterMotion, MotionGraph, type Pose } from "@/lib/character/motion";
import { pointerToPose, smoothPose } from "@/lib/character/pointer";

export interface CharacterDebugInfo {
  frame: number;
  goal: number;
  blend: number;
  target: Pose | null;
  tier: Tier;
  loaded: number;
  total: number;
  decoded: number;
  fps: number;
  mode: "motion" | "reduced";
  sleeping: boolean;
}

export interface InteractiveCharacterProps {
  /** Folder containing manifest.json and the frame tiers. */
  src?: string;
  /** Accessible description of the character. */
  alt?: string;
  className?: string;
  /** Track the pointer anywhere in the window (default) or only over the element. */
  tracking?: "window" | "element";
  /** "auto" follows the OS `prefers-reduced-motion` setting. */
  reducedMotion?: "auto" | "reduce" | "no-preference";
  /** Delay before returning to neutral after a touch ends (ms). */
  touchReleaseDelay?: number;
  /**
   * What reduced motion means: "static" shows the neutral poster only (no frames
   * are downloaded); "dissolve" fades between a few key poses.
   */
  reducedMotionBehavior?: "static" | "dissolve";
  /** Show the static poster on low-power devices (≤2 cores, ≤2 GB RAM or data saver). */
  lowPowerFallback?: boolean;
  /** `sizes` attribute for the poster image. */
  sizes?: string;
  /** Wait for the browser to be idle before streaming frames (keeps first paint fast). */
  deferFrames?: boolean;
  onDebug?: (info: CharacterDebugInfo) => void;
}

function isLowPower() {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  return (
    !!nav.connection?.saveData ||
    (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) ||
    (navigator.hardwareConcurrency !== undefined && navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 2)
  );
}

/** Last pose shown, so a remount (e.g. after a language switch) continues from it. */
let lastFrame = 0;

const idle = () =>
  new Promise<void>((resolve) =>
    "requestIdleCallback" in window
      ? window.requestIdleCallback(() => resolve(), { timeout: 1200 })
      : setTimeout(resolve, 250),
  );

const REDUCED_FADE_MS = 320;

export default function InteractiveCharacter({
  src = "/character",
  alt = "Illustrated character that turns to look at your cursor",
  className = "",
  tracking = "window",
  reducedMotion = "auto",
  touchReleaseDelay = 900,
  reducedMotionBehavior = "static",
  lowPowerFallback = true,
  sizes = "(max-width: 640px) 80vw, 480px",
  deferFrames = true,
  onDebug,
}: InteractiveCharacterProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debugRef = useRef(onDebug);
  const rmPropRef = useRef(reducedMotion);
  // Keep the latest props visible to the animation loop without restarting it.
  useLayoutEffect(() => {
    debugRef.current = onDebug;
    rmPropRef.current = reducedMotion;
  });
  const wakeRef = useRef<() => void>(() => {});

  // Re-evaluate reduced motion when the prop changes at runtime.
  useEffect(() => wakeRef.current(), [reducedMotion]);

  // Static poster vs. interactive frames. `null` until measured on the client.
  const [staticMode, setStaticMode] = useState<boolean | null>(null);
  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    const evaluate = () => {
      const reduced = reducedMotion === "auto" ? mql.matches : reducedMotion === "reduce";
      setStaticMode((reduced && reducedMotionBehavior === "static") || (lowPowerFallback && isLowPower()));
    };
    evaluate();
    mql.addEventListener("change", evaluate);
    return () => mql.removeEventListener("change", evaluate);
  }, [reducedMotion, reducedMotionBehavior, lowPowerFallback]);

  useEffect(() => {
    if (staticMode !== false) return;
    const wrap = wrapRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) {
      setError("Canvas 2D is not supported");
      return;
    }
    let disposed = false;
    let raf = 0;
    let running = false;
    let visible = true;
    let store: FrameStore | null = null;
    let manifest: CharacterManifest | null = null;
    let motion: CharacterMotion | null = null;
    let reducedCandidates: number[] = [];
    const ac = new AbortController();

    // ---- input state --------------------------------------------------------
    const input = { active: false, x: 0, y: 0 };
    let touchTimer: ReturnType<typeof setTimeout> | undefined;
    let smoothed: Pose = { yaw: 0, pitch: 0 };
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    const isReduced = () => (rmPropRef.current === "auto" ? mql.matches : rmPropRef.current === "reduce");

    // ---- reduced-motion crossfade state --------------------------------------
    let fade: { from: number; to: number; start: number } | null = null;

    // ---- rendering -------------------------------------------------------------
    let cssW = 0;
    let cssH = 0;
    let lastDrawKey = "";
    const resize = () => {
      const r = wrap.getBoundingClientRect();
      cssW = r.width;
      cssH = r.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(cssW * dpr));
      const h = Math.max(1, Math.round(cssH * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        lastDrawKey = "";
      }
    };

    const draw = (a: number, b: number, t: number) => {
      if (!store) return;
      const A = store.nearest(a);
      if (!A) return;
      const B = t > 0.004 && b !== a ? store.nearest(b) : undefined;
      const tt = B && B.frame !== A.frame ? t : 0;
      const key = `${A.frame}|${B?.frame}|${tt.toFixed(3)}|${canvas.width}`;
      if (key === lastDrawKey) return;
      lastDrawKey = key;
      const { width: W, height: H } = canvas;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, W, H);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      if (!B || tt === 0) {
        ctx.drawImage(A.img, 0, 0, W, H);
      } else {
        // 'lighter' adds premultiplied pixels: (1-t)·A + t·B — an exact linear
        // crossfade that keeps opaque areas opaque and blends the alpha edges.
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 1 - tt;
        ctx.drawImage(A.img, 0, 0, W, H);
        ctx.globalAlpha = tt;
        ctx.drawImage(B.img, 0, 0, W, H);
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
      }
      wrap.dataset.frame = String(A.frame);
    };

    // ---- main loop --------------------------------------------------------------
    let last = 0;
    let fpsAcc = 0;
    let fpsFrames = 0;
    let fps = 0;
    let lastDebug = 0;

    const targetPose = (): Pose | null => {
      if (!input.active || !manifest) return null;
      const r = wrap.getBoundingClientRect();
      const ex = r.left + manifest.eyeAnchor.x * r.width;
      const ey = r.top + manifest.eyeAnchor.y * r.height;
      return pointerToPose(input.x, input.y, ex, ey, window.innerWidth, window.innerHeight);
    };

    const tick = (now: number) => {
      raf = 0;
      if (disposed || !motion || !store || !manifest) return;
      // Cap dt so a slow frame (or a background tab) slows the motion down rather
      // than skipping a long stretch of the head turn in one step.
      const dt = last ? Math.min(0.034, (now - last) / 1000) : 1 / 60;
      last = now;
      fpsAcc += dt;
      fpsFrames++;
      if (fpsAcc >= 0.5) ((fps = fpsFrames / fpsAcc), (fpsAcc = 0), (fpsFrames = 0));

      const target = targetPose();
      let busy = false;
      let a: number, b: number, t: number;

      if (isReduced()) {
        // Reduced motion: no head travel. Pick one of a few key poses and dissolve to it.
        const goal = motion.chooseGoal(target, reducedCandidates).frame;
        const shown = fade ? fade.to : motion.goalFrame;
        if (goal !== shown) {
          if (fade) motion.jumpTo(fade.to);
          fade = { from: motion.goalFrame, to: goal, start: now };
          store.prefetch([goal]);
        }
        if (fade) {
          const p = Math.min(1, (now - fade.start) / REDUCED_FADE_MS);
          const e = p * p * (3 - 2 * p);
          ({ from: a, to: b } = fade);
          t = e;
          if (p >= 1) (motion.jumpTo(fade.to), (fade = null));
          busy = true;
        } else {
          a = b = motion.goalFrame;
          t = 0;
        }
        wrap.dataset.goal = String(fade?.to ?? motion.goalFrame);
      } else {
        if (fade) (motion.jumpTo(fade.to), (fade = null));
        if (target) {
          smoothed = smoothPose(smoothed, target, dt);
          busy = Math.abs(smoothed.yaw - target.yaw) + Math.abs(smoothed.pitch - target.pitch) > 0.002;
        } else {
          smoothed = { yaw: 0, pitch: 0 };
        }
        motion.setTarget(target ? smoothed : null);
        const moving = motion.update(dt);
        busy ||= moving;
        ({ a, b, t } = motion.blend());
        store.prefetch(motion.upcoming(12));
        wrap.dataset.goal = String(motion.goalFrame);
      }

      draw(a, b, t);
      // Keep animating while frames are still streaming in so the drawn frame
      // upgrades from its nearest-available stand-in to the exact frame.
      const exactShown = store.has(a) && (t === 0 || store.has(b));
      busy ||= !exactShown && store.progress < 1;
      wrap.dataset.state = busy ? "moving" : "idle";
      wrap.dataset.loaded = String(Math.round(store.progress * store.n));
      wrap.dataset.decoded = String(store.decodedCount);

      // Throttled, but always report the final state before the loop sleeps.
      if (debugRef.current && (now - lastDebug > 100 || !busy)) {
        lastDebug = now;
        debugRef.current({
          frame: a,
          goal: Number(wrap.dataset.goal),
          blend: t,
          target,
          tier: store.tier,
          loaded: Math.round(store.progress * store.n),
          total: store.n,
          decoded: store.decodedCount,
          fps: Math.round(fps),
          mode: isReduced() ? "reduced" : "motion",
          sleeping: !busy,
        });
      }

      if (busy && visible) raf = requestAnimationFrame(tick);
      else {
        running = false;
        last = 0;
      }
    };

    const wake = () => {
      if (disposed || running || !visible || !motion) return;
      running = true;
      raf = requestAnimationFrame(tick);
    };
    wakeRef.current = wake;

    // ---- input listeners ----------------------------------------------------------
    const target: HTMLElement | Window = tracking === "element" ? wrap : window;
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return; // handled by touch events (works during scroll)
      input.active = true;
      input.x = e.clientX;
      input.y = e.clientY;
      wake();
    };
    const release = () => {
      input.active = false;
      wake();
    };
    const onMouseOut = (e: MouseEvent) => {
      if (!e.relatedTarget) release(); // left the window
    };
    const onTouch = (e: TouchEvent) => {
      const tp = e.touches[0];
      if (!tp) return;
      clearTimeout(touchTimer);
      input.active = true;
      input.x = tp.clientX;
      input.y = tp.clientY;
      wake();
    };
    const onTouchEnd = () => {
      clearTimeout(touchTimer);
      touchTimer = setTimeout(release, touchReleaseDelay);
    };
    const onVisibility = () => document.hidden && release();
    const opts = { passive: true, signal: ac.signal } as const;
    target.addEventListener("pointermove", onPointerMove as EventListener, opts);
    if (tracking === "element") wrap.addEventListener("pointerleave", release, opts);
    else document.documentElement.addEventListener("mouseout", onMouseOut, opts);
    target.addEventListener("touchstart", onTouch as EventListener, opts);
    target.addEventListener("touchmove", onTouch as EventListener, opts);
    target.addEventListener("touchend", onTouchEnd, opts);
    target.addEventListener("touchcancel", onTouchEnd, opts);
    window.addEventListener("blur", release, opts);
    document.addEventListener("visibilitychange", onVisibility, opts);
    window.addEventListener("scroll", wake, opts); // eyes stay anchored while the page scrolls
    mql.addEventListener("change", wake, { signal: ac.signal });

    const ro = new ResizeObserver(() => {
      resize();
      wake();
    });
    ro.observe(wrap);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
    });
    io.observe(wrap);

    // ---- boot ---------------------------------------------------------------------
    (async () => {
      try {
        if (deferFrames && !lastFrame) await idle();
        if (disposed) return;
        manifest = await loadManifest(src);
        if (disposed) return;
        resize();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const nav = navigator as Navigator & {
          connection?: { saveData?: boolean; effectiveType?: string; downlink?: number };
          deviceMemory?: number;
        };
        const conn = nav.connection;
        // Network Information API (Chromium only): fall back to the 3 MB tier on
        // slow links / data saver, instead of streaming 6.5 MB.
        const slowNet =
          !!conn &&
          (conn.saveData || /(^|-)2g|3g/.test(conn.effectiveType ?? "") || (conn.downlink !== undefined && conn.downlink < 3));
        const lowEnd = slowNet || (nav.deviceMemory !== undefined && nav.deviceMemory <= 2);
        const tier: Tier = !lowEnd && cssW * dpr > manifest.tiers.sm.width * 1.25 ? "lg" : "sm";
        // Decoded-frame budget (≈2 MB per large frame, ≈0.5 MB per small one).
        // Touch devices get a tighter budget: ≈48 MB / ≈32 MB.
        const coarse = window.matchMedia("(pointer: coarse)").matches;
        const budget = tier === "lg" ? (coarse ? 24 : 40) : coarse ? 64 : 80;
        store = acquireStore(manifest, src, tier, { decodeBudget: budget, onProgress: () => wake() }).store;
        const graph = new MotionGraph(manifest);
        motion = new CharacterMotion(graph, manifest, lastFrame);
        reducedCandidates = [...new Set([...manifest.restFrames, ...Object.values(manifest.keyFrames)])];
        wrap.dataset.tier = tier;
        await store.start([0]);
        if (disposed) return;
        setReady(true);
        wake();
      } catch (e) {
        if (disposed) return;
        // Fall back to the static poster; only surface the error in development.
        setStaticMode(true);
        if (process.env.NODE_ENV === "development") setError(e instanceof Error ? e.message : String(e));
      }
    })();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      clearTimeout(touchTimer);
      ac.abort();
      ro.disconnect();
      io.disconnect();
      if (motion) lastFrame = motion.blend().a;
      if (store) releaseStore(store);
      setReady(false);
    };
  }, [src, tracking, touchReleaseDelay, staticMode, deferFrames]);

  const mode = staticMode === null ? "pending" : staticMode ? "static" : "interactive";
  const showCanvas = ready && !staticMode;

  return (
    <div
      ref={wrapRef}
      role="img"
      aria-label={alt}
      data-ready={ready ? "true" : "false"}
      data-mode={mode}
      className={`relative aspect-[672/768] select-none ${className}`}
    >
      {/* Poster: the neutral frame paints immediately (and is the no-JS fallback). */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${src}/sm/f000.webp`}
        srcSet={`${src}/sm/f000.webp 336w, ${src}/lg/f000.webp 672w`}
        sizes={sizes}
        alt=""
        aria-hidden
        draggable={false}
        fetchPriority="high"
        className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-300 ${showCanvas ? "opacity-0" : "opacity-100"}`}
      />
      <canvas
        ref={canvasRef}
        aria-hidden
        className={`absolute inset-0 h-full w-full transition-opacity duration-300 ${showCanvas ? "opacity-100" : "opacity-0"}`}
      />
      {error && (
        <p className="absolute inset-x-0 bottom-2 text-center text-xs text-red-500" role="status">
          {error}
        </p>
      )}
    </div>
  );
}
