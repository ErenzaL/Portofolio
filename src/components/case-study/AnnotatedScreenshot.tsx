"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import { useId, useState } from "react";
import type { Annotation, Img } from "@content/types";
import { Expand, Lock } from "@/components/ui/icons";
import { rich } from "@/components/ui/Rich";
import Lightbox from "./Lightbox";

/**
 * AnnotatedScreenshot — numbered hotspots over a real screenshot. Selecting a
 * hotspot (click, hover or keyboard) highlights its box, draws a leader line to
 * the note and syncs with the list below.
 */
export default function AnnotatedScreenshot({
  image,
  annotations,
  caption,
  frame = "none",
  url,
}: {
  image: Img;
  annotations: Annotation[];
  caption?: string;
  frame?: "browser" | "none";
  url?: string;
}) {
  const t = useTranslations("case");
  const [active, setActive] = useState(0);
  const [full, setFull] = useState(false);
  const id = useId();
  const a = annotations[active];
  const noteOnLeft = a.x + a.w / 2 > 55;

  return (
    <figure className="max-w-[920px]">
      <div className={`overflow-hidden rounded-xl border border-line bg-white ${frame === "browser" ? "shadow-[0_24px_48px_-32px_rgb(17_17_17/0.25)]" : ""}`}>
        {frame === "browser" && (
          <div className="flex h-9 items-center gap-3 border-b border-line bg-surface-2 px-3">
            <span aria-hidden className="flex gap-1.5">{[0, 1, 2].map((i) => <span key={i} className="size-2.5 rounded-full border border-[#d4d4d4]" />)}</span>
            {url && (
              <span className="mx-auto flex h-6 items-center gap-1.5 rounded-md bg-white px-3 font-mono text-[11px] text-muted"><Lock size={11} />{url}</span>
            )}
          </div>
        )}
        <div className="relative">
          <Image src={image.src} width={image.width} height={image.height} alt={image.alt} sizes="(max-width: 1023px) 100vw, 920px" className="h-auto w-full" />
          {/* dim everything except the active box */}
          <div
            aria-hidden
            className="pointer-events-none absolute rounded-md transition-all duration-300"
            style={{ left: `${a.x}%`, top: `${a.y}%`, width: `${a.w}%`, height: `${a.h}%`, boxShadow: "0 0 0 2000px rgb(255 255 255 / 0.5)" }}
          />
          {annotations.map((n, i) => (
            <button
              key={i}
              type="button"
              aria-describedby={`${id}-note`}
              aria-pressed={i === active}
              aria-label={t("annotation", { n: i + 1, title: n.title })}
              onClick={() => setActive(i)}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              className={`absolute rounded-md border-2 transition-colors ${i === active ? "border-accent" : "border-accent/0 hover:border-accent/50"}`}
              style={{ left: `${n.x}%`, top: `${n.y}%`, width: `${n.w}%`, height: `${n.h}%` }}
            >
              <span
                style={{ left: n.x < 3 ? 2 : -12, top: n.y < 4 ? 2 : -12 }}
                className={`tabular absolute inline-flex size-6 items-center justify-center rounded-full font-mono text-[11px] font-medium shadow ${i === active ? "bg-accent text-white" : "bg-ink text-white"}`}
              >
                {i + 1}
              </span>
            </button>
          ))}
          {/* floating note with a leader line (desktop) */}
          <div
            id={`${id}-note`}
            role="status"
            className="pointer-events-none absolute hidden w-[min(260px,34%)] rounded-lg border border-line bg-white p-3 shadow-lg md:block"
            style={{
              top: `clamp(0%, ${a.y}%, 70%)`,
              ...(noteOnLeft ? { right: `calc(${100 - a.x}% + 28px)` } : { left: `calc(${a.x + a.w}% + 28px)` }),
            }}
          >
            <span aria-hidden className={`absolute top-4 h-px w-7 bg-accent ${noteOnLeft ? "-right-7" : "-left-7"}`} />
            <p className="font-mono text-[11px] text-accent">{String(active + 1).padStart(2, "0")}</p>
            <p className="mt-0.5 text-[14px] font-semibold text-ink">{a.title}</p>
            <p className="mt-1 text-[13px] leading-snug text-ink/75">{rich(a.body)}</p>
          </div>
          <button type="button" onClick={() => setFull(true)} aria-label={t("fullScreenShot")} className="absolute right-2 bottom-2 inline-flex size-9 items-center justify-center rounded-full border border-line bg-white/95 text-ink hover:border-ink">
            <Expand size={16} />
          </button>
        </div>
      </div>

      <ol className="mt-4 grid gap-x-6 sm:grid-cols-2">
        {annotations.map((n, i) => (
          <li key={i}>
            <button
              type="button"
              onClick={() => setActive(i)}
              aria-current={i === active ? "true" : undefined}
              className={`flex w-full gap-3 border-t py-3 text-left transition-colors ${i === active ? "border-accent" : "border-line"}`}
            >
              <span className={`tabular font-mono text-[11px] leading-6 ${i === active ? "text-accent" : "text-muted"}`}>{String(i + 1).padStart(2, "0")}</span>
              <span>
                <span className="block text-[15px] font-medium text-ink">{n.title}</span>
                <span className="block text-[14px] leading-snug text-muted">{rich(n.body)}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
      {caption && <figcaption className="mt-2 text-[13px] leading-relaxed text-muted">{rich(caption)}</figcaption>}
      {full && <Lightbox images={[image]} index={0} onIndex={() => {}} onClose={() => setFull(false)} />}
    </figure>
  );
}
