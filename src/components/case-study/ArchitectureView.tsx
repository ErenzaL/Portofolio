"use client";

import { useTranslations } from "next-intl";
import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type WheelEvent } from "react";
import { createPortal } from "react-dom";
import type { DiagramLayout, LaidNode } from "@/lib/diagram/layout";
import { Close, Expand } from "@/components/ui/icons";
import { rich } from "@/components/ui/Rich";
import { KIND_STYLE, tint } from "./diagram-kinds";

/** Below this scale the SVG text gets too small; switch to the stacked layout. */
const MIN_SCALE = 0.74;

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

/* ------------------------------------------------------------------ SVG -- */

function DiagramSvg({
  layout,
  sel,
  onSelect,
  idPrefix,
  interactive = true,
}: {
  layout: DiagramLayout;
  sel: string | null;
  onSelect: (id: string | null) => void;
  idPrefix: string;
  interactive?: boolean;
}) {
  const td = useTranslations("diagram");
  const related = useMemo(() => {
    if (!sel) return null;
    const ids = new Set([sel]);
    for (const e of layout.edges) if (e.from === sel || e.to === sel) (ids.add(e.from), ids.add(e.to));
    return ids;
  }, [sel, layout.edges]);
  const edgeOn = (from: string, to: string) => !sel || from === sel || to === sel;
  const marker = `${idPrefix}-arrow`;
  const markerOn = `${idPrefix}-arrow-on`;

  const onKey = (e: KeyboardEvent, id: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect(sel === id ? null : id);
    } else if (e.key === "Escape") onSelect(null);
  };

  return (
    <svg viewBox={`0 0 ${layout.width} ${layout.height}`} width={layout.width} height={layout.height} className="block h-auto max-w-none select-none" role="group" aria-label={td("aria")}>
      <defs>
        <marker id={marker} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill="#8a8a8a" />
        </marker>
        <marker id={markerOn} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill="#171717" />
        </marker>
      </defs>

      {/* layer bands */}
      {layout.bands.map((b) => (
        <g key={b.id}>
          <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={14} fill="#f7f7f7" stroke="#ececec" />
          <text x={b.x + 14} y={b.y + 17} className="fill-[#8a8a8a] font-mono" fontSize={10} letterSpacing="0.08em">
            {b.label.toUpperCase()}
          </text>
        </g>
      ))}

      {/* edges */}
      {layout.edges.map((e) => {
        const on = edgeOn(e.from, e.to);
        const strong = !!sel && on;
        return (
          <path
            key={e.id}
            d={e.d}
            fill="none"
            stroke={strong ? "#171717" : "#9a9a9a"}
            strokeWidth={strong ? 1.8 : 1.2}
            strokeDasharray={e.dashed ? "5 4" : undefined}
            opacity={on ? 1 : 0.18}
            markerEnd={e.reversed ? undefined : `url(#${strong ? markerOn : marker})`}
            markerStart={e.reversed ? `url(#${strong ? markerOn : marker})` : undefined}
            className="transition-[opacity,stroke] duration-200"
          />
        );
      })}

      {/* edge labels, in their reserved lanes */}
      {layout.edges.map(
        (e) =>
          e.label && (
            <g key={`l-${e.id}`} opacity={edgeOn(e.from, e.to) ? 1 : 0.25} className="transition-opacity duration-200">
              <rect x={e.label.x} y={e.label.y} width={e.label.w} height={e.label.h} rx={9} fill="#fff" stroke={sel && edgeOn(e.from, e.to) ? "#171717" : "#e5e5e5"} />
              <text x={e.label.x + e.label.w / 2} y={e.label.y + e.label.h / 2 + 3.5} textAnchor="middle" className="fill-[#404040] font-mono" fontSize={10.5}>
                {e.label.text}
              </text>
            </g>
          ),
      )}

      {/* nodes */}
      {layout.nodes.map((n) => {
        const k = KIND_STYLE[n.kind];
        const isSel = sel === n.id;
        const dim = related && !related.has(n.id);
        return (
          <g
            key={n.id}
            transform={`translate(${n.x},${n.y})`}
            {...(interactive
              ? {
                  role: "button",
                  tabIndex: 0,
                  "aria-pressed": isSel,
                  "aria-label": td("showDetails", { label: `${n.label}${n.detail ? ` — ${n.detail}` : ""}`, kind: td(`kinds.${n.kind}`) }),
                  onClick: () => onSelect(isSel ? null : n.id),
                  onKeyDown: (ev: KeyboardEvent) => onKey(ev, n.id),
                }
              : {})}
            opacity={dim ? 0.35 : 1}
            className={`transition-opacity duration-200 ${interactive ? "cursor-pointer outline-none [&:focus-visible>rect]:stroke-[#b95337] [&:focus-visible>rect]:[stroke-width:2.5]" : ""}`}
          >
            <rect width={n.w} height={n.h} rx={10} fill={isSel ? "#fff" : tint(k.color, 7)} stroke={isSel ? k.color : tint(k.color, 40)} strokeWidth={isSel ? 2.2 : 1} strokeDasharray={k.dashed && !isSel ? "4 3" : undefined} />
            {isSel && <rect x={-4} y={-4} width={n.w + 8} height={n.h + 8} rx={13} fill="none" stroke={tint(k.color, 35)} strokeWidth={3} />}
            <rect x={12} y={12} width={7} height={7} rx={2} fill={k.color} />
            <text x={24} y={19} className="font-mono" fontSize={9.5} letterSpacing="0.06em" fill={k.color}>
              {td(`kinds.${n.kind}`).toUpperCase()}
            </text>
            {n.labelLines.map((l, i) => (
              <text key={i} x={12} y={42 + i * 17} className="fill-[#171717] font-sans" fontSize={13.5} fontWeight={600}>
                {l}
              </text>
            ))}
            {n.detailLines.map((l, i) => (
              <text key={i} x={12} y={42 + n.labelLines.length * 17 + 2 + i * 14} className="fill-[#6b6b6b] font-mono" fontSize={10.5}>
                {l}
              </text>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

/* ---------------------------------------------------------- details panel -- */

function Details({ layout, sel, stack = false }: { layout: DiagramLayout; sel: string | null; stack?: boolean }) {
  const td = useTranslations("diagram");
  const node = layout.nodes.find((n) => n.id === sel);
  if (!node) return <p className="text-[14px] text-muted">{td("select")}</p>;
  const byId = (id: string) => layout.nodes.find((n) => n.id === id)!;
  const ins = layout.edges.filter((e) => e.to === node.id);
  const outs = layout.edges.filter((e) => e.from === node.id);
  const k = KIND_STYLE[node.kind];
  const flow = (id: string, label?: string) => (
    <li key={id + label} className="flex items-baseline gap-2">
      <span className="size-1.5 shrink-0 translate-y-[-1px] rounded-full" style={{ background: KIND_STYLE[byId(id).kind].color }} />
      <span>
        {byId(id).label}
        {label && <span className="font-mono text-[12px] text-muted"> · {label}</span>}
      </span>
    </li>
  );
  return (
    <div className={`grid gap-4 ${stack ? "" : "md:grid-cols-[1.4fr_1fr]"}`}>
      <div>
        <p className="font-mono text-[11px] tracking-[0.05em] uppercase" style={{ color: k.color }}>
          {td(`kinds.${node.kind}`)}
          {node.detail && <span className="text-muted normal-case"> · {node.detail}</span>}
        </p>
        <p className="mt-1 text-[18px] font-semibold tracking-[-0.01em] text-ink">{node.label}</p>
        {node.description && <p className="mt-2 text-[15px] leading-relaxed text-ink/80">{rich(node.description)}</p>}
      </div>
      <div className={`grid grid-cols-2 gap-4 text-[14px] text-ink/85 ${stack ? "" : "md:grid-cols-1"}`}>
        <div>
          <p className="font-mono text-[10.5px] tracking-[0.05em] text-muted uppercase">{td("receives")}</p>
          <ul className="mt-1.5 space-y-1">{ins.length ? ins.map((e) => flow(e.from, e.label?.text)) : <li className="text-muted">—</li>}</ul>
        </div>
        <div>
          <p className="font-mono text-[10.5px] tracking-[0.05em] text-muted uppercase">{td("sends")}</p>
          <ul className="mt-1.5 space-y-1">{outs.length ? outs.map((e) => flow(e.to, e.label?.text)) : <li className="text-muted">—</li>}</ul>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- stacked -- */

/** Narrow screens: the same layers and flows as readable stacked cards. */
function Stacked({ layout, sel, onSelect }: { layout: DiagramLayout; sel: string | null; onSelect: (id: string | null) => void }) {
  const td = useTranslations("diagram");
  const byId = (id: string) => layout.nodes.find((n) => n.id === id)!;
  return (
    <ol className="space-y-5">
      {layout.bands.map((b) => (
        <li key={b.id}>
          <p className="mb-2 font-mono text-[10px] tracking-[0.08em] text-muted uppercase">{b.label}</p>
          <ul className="space-y-2">
            {layout.nodes
              .filter((n) => n.layer === b.id)
              .map((n) => {
                const k = KIND_STYLE[n.kind];
                const outs = layout.edges.filter((e) => e.from === n.id);
                return (
                  <li key={n.id}>
                    <button
                      type="button"
                      aria-pressed={sel === n.id}
                      onClick={() => onSelect(sel === n.id ? null : n.id)}
                      className="w-full rounded-xl border p-3 text-left"
                      style={{ background: sel === n.id ? "#fff" : tint(k.color, 7), borderColor: sel === n.id ? k.color : tint(k.color, 40) }}
                    >
                      <span className="font-mono text-[9.5px] tracking-[0.06em] uppercase" style={{ color: k.color }}>
                        {td(`kinds.${n.kind}`)}
                      </span>
                      <span className="block text-[15px] font-semibold text-ink">{n.label}</span>
                      {n.detail && <span className="block font-mono text-[11px] text-muted">{n.detail}</span>}
                      {outs.length > 0 && (
                        <span className="mt-2 flex flex-wrap gap-1.5">
                          {outs.map((e) => (
                            <span key={e.id} className="rounded-full border border-line bg-white px-2 py-0.5 font-mono text-[10.5px] text-ink/75">
                              → {byId(e.to).label}
                              {e.label ? ` · ${e.label.text}` : ""}
                            </span>
                          ))}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
          </ul>
        </li>
      ))}
    </ol>
  );
}

/* ---------------------------------------------------------- fullscreen -- */

function Fullscreen({ layout, sel, onSelect, onClose }: { layout: DiagramLayout; sel: string | null; onSelect: (id: string | null) => void; onClose: () => void }) {
  const td = useTranslations("diagram");
  const [box, bw] = useWidth<HTMLDivElement>();
  const [t, setT] = useState({ k: 1, x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; tx: number; ty: number } | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const prefix = useId().replace(/:/g, "");

  const fit = useCallback(() => {
    const el = box.current;
    if (!el) return;
    const k = Math.min(1.6, (el.clientWidth - 48) / layout.width, (el.clientHeight - 48) / layout.height);
    setT({ k, x: (el.clientWidth - layout.width * k) / 2, y: (el.clientHeight - layout.height * k) / 2 });
  }, [box, layout.width, layout.height]);
  useEffect(fit, [fit, bw]);

  const zoom = (f: number, cx?: number, cy?: number) =>
    setT((p) => {
      const el = box.current!;
      const ox = cx ?? el.clientWidth / 2;
      const oy = cy ?? el.clientHeight / 2;
      const k = Math.min(3, Math.max(0.3, p.k * f));
      return { k, x: ox - ((ox - p.x) * k) / p.k, y: oy - ((oy - p.y) * k) / p.k };
    });

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") (e.stopPropagation(), onClose());
      if (e.key === "+" || e.key === "=") zoom(1.2);
      if (e.key === "-") zoom(1 / 1.2);
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      opener?.focus({ preventScroll: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onWheel = (e: WheelEvent) => {
    const r = box.current!.getBoundingClientRect();
    zoom(e.deltaY < 0 ? 1.1 : 1 / 1.1, e.clientX - r.left, e.clientY - r.top);
  };
  const onDown = (e: PointerEvent) => {
    if ((e.target as Element).closest("[role=button]")) return;
    drag.current = { x: e.clientX, y: e.clientY, tx: t.x, ty: t.y };
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    const d = drag.current;
    if (d) setT((p) => ({ ...p, x: d.tx + e.clientX - d.x, y: d.ty + e.clientY - d.y }));
  };

  const btn = "inline-flex h-9 min-w-9 items-center justify-center rounded-full border border-line bg-white px-3 font-mono text-[13px] text-ink hover:border-ink";
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={td("fullAria")} className="anim-overlay fixed inset-0 z-[70] flex flex-col bg-white">
      <div className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-line px-4">
        <span className="hidden font-mono text-[11px] text-muted sm:inline">{td("hint")}</span>
        <div className="ml-auto flex items-center gap-1.5">
          <button type="button" className={btn} onClick={() => zoom(1 / 1.2)} aria-label={td("zoomOut")}>−</button>
          <span className="tabular w-12 text-center font-mono text-[12px] text-muted">{Math.round(t.k * 100)}%</span>
          <button type="button" className={btn} onClick={() => zoom(1.2)} aria-label={td("zoomIn")}>+</button>
          <button type="button" className={btn} onClick={fit}>{td("fit")}</button>
          <button ref={closeRef} type="button" onClick={onClose} aria-label={td("close")} className="ml-2 inline-flex size-10 items-center justify-center rounded-full hover:bg-surface-2">
            <Close size={20} />
          </button>
        </div>
      </div>
      <div
        ref={box}
        className="relative min-h-0 flex-1 cursor-grab touch-none overflow-hidden active:cursor-grabbing"
        onWheel={onWheel}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={() => (drag.current = null)}
      >
        <div style={{ transform: `translate(${t.x}px,${t.y}px) scale(${t.k})`, transformOrigin: "0 0" }} className="absolute top-0 left-0">
          <DiagramSvg layout={layout} sel={sel} onSelect={onSelect} idPrefix={`${prefix}fs`} />
        </div>
      </div>
      <div className="max-h-[30vh] shrink-0 overflow-y-auto border-t border-line bg-surface-2 p-4 md:px-8" aria-live="polite">
        <Details layout={layout} sel={sel} />
      </div>
    </div>,
    document.body,
  );
}

/* --------------------------------------------------------------- main -- */

export default function ArchitectureView({ title, layout, caption, dashedLegend }: { title?: string; layout: DiagramLayout; caption?: string; dashedLegend?: string }) {
  const td = useTranslations("diagram");
  const [wrapRef, width] = useWidth<HTMLDivElement>();
  const [sel, setSel] = useState<string | null>(null);
  const [full, setFull] = useState(false);
  const prefix = useId().replace(/:/g, "");
  const scale = width ? Math.min(1, width / layout.width) : 1;
  const stacked = width > 0 && scale < MIN_SCALE;
  const kinds = [...new Set(layout.nodes.map((n) => n.kind))];
  // Vertical flows sit beside their inspector when there is room.
  const side = layout.direction === "down" && width >= layout.width + 300;

  return (
    <figure className="w-full" data-diagram-width={layout.width} data-diagram-height={layout.height} data-diagram-mode={stacked ? "stacked" : "svg"}>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        {title && <figcaption className="text-[18px] font-semibold tracking-[-0.01em] text-ink">{title}</figcaption>}
        <button type="button" onClick={() => setFull(true)} className="inline-flex h-9 items-center gap-2 rounded-full border border-line px-3.5 font-mono text-[11px] text-ink hover:border-ink">
          <Expand size={14} /> {td("fullScreen")}
        </button>
      </div>

      <div ref={wrapRef} className="w-full">
        {stacked ? (
          <Stacked layout={layout} sel={sel} onSelect={setSel} />
        ) : side ? (
          <div className="grid items-start gap-8" style={{ gridTemplateColumns: `${layout.width}px minmax(0,1fr)` }}>
            <DiagramSvg layout={layout} sel={sel} onSelect={setSel} idPrefix={prefix} />
            <div className="sticky top-6 rounded-xl border border-line bg-surface-2 p-5" aria-live="polite">
              <Details layout={layout} sel={sel} stack />
            </div>
          </div>
        ) : (
          <div style={{ height: layout.height * scale }} className="relative w-full overflow-hidden">
            <div style={{ transform: `scale(${scale})`, transformOrigin: "0 0", width: layout.width }} className="absolute top-0 left-0">
              <DiagramSvg layout={layout} sel={sel} onSelect={setSel} idPrefix={prefix} />
            </div>
          </div>
        )}
      </div>

      <ul aria-label={td("legend")} className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5">
        {kinds.map((k) => (
          <li key={k} className="inline-flex items-center gap-1.5 font-mono text-[10.5px] tracking-[0.04em] text-muted uppercase">
            <span className="size-2 rounded-[2px]" style={{ background: KIND_STYLE[k].color }} />
            {td(`kinds.${k}`)}
          </li>
        ))}
        {layout.edges.some((e) => e.dashed) && (
          <li className="inline-flex items-center gap-1.5 font-mono text-[10.5px] tracking-[0.04em] text-muted uppercase">
            <span className="w-5 border-t border-dashed border-muted" /> {dashedLegend ?? td("scheduled")}
          </li>
        )}
      </ul>

      {!side && (
        <div className="mt-4 min-h-[5.5rem] rounded-xl border border-line bg-surface-2 p-4 md:p-5" aria-live="polite">
          <Details layout={layout} sel={sel} />
        </div>
      )}

      <ul className="sr-only">
        {layout.edges.map((e) => (
          <li key={e.id}>
            {td("flowsTo", { from: layout.nodes.find((n: LaidNode) => n.id === e.from)?.label ?? "", to: layout.nodes.find((n) => n.id === e.to)?.label ?? "" })}
            {e.label ? ` (${e.label.text})` : ""}
          </li>
        ))}
      </ul>
      {caption && <p className="mt-3 max-w-[680px] text-[13px] leading-relaxed text-muted">{rich(caption)}</p>}
      {full && <Fullscreen layout={layout} sel={sel} onSelect={setSel} onClose={() => setFull(false)} />}
    </figure>
  );
}
