"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import { useState } from "react";
import type { Annotation, Img } from "@content/types";
import { rich } from "@/components/ui/Rich";

/**
 * ScreenshotZoom — the full screenshot with highlighted regions, and a magnified
 * crop of the selected region taken from the *same* original image.
 */
export default function ScreenshotZoom({ image, regions, caption }: { image: Img; regions: (Annotation & { zoom?: number })[]; caption?: string }) {
  const t = useTranslations("case");
  const [i, setI] = useState(0);
  const r = regions[i];
  // Background-size/position that shows exactly the region box.
  const bgSize = `${(100 / r.w) * 100}% ${(100 / r.h) * 100}%`;
  const bgPos = `${(r.x / (100 - r.w || 1)) * 100}% ${(r.y / (100 - r.h || 1)) * 100}%`;
  // Never magnify beyond ~2.5x the region's real pixels, and keep the box short
  // enough to read without scrolling — the crop must stay sharp.
  const aspect = (r.w * image.width) / (r.h * image.height);
  const zoomW = Math.min((r.w / 100) * image.width * (r.zoom ?? 2.5), 520, 360 * aspect);
  return (
    <figure className="max-w-[920px]">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.25fr_minmax(0,1fr)]">
        <div className="relative self-start overflow-hidden rounded-xl border border-line bg-white">
          <Image src={image.src} width={image.width} height={image.height} alt={image.alt} sizes="(max-width: 1023px) 100vw, 520px" className="h-auto w-full" />
          {regions.map((g, k) => (
            <button
              key={k}
              type="button"
              aria-pressed={k === i}
              aria-label={t("zoomInto", { n: k + 1, title: g.title })}
              onClick={() => setI(k)}
              className={`absolute rounded border-2 transition-colors ${k === i ? "border-accent bg-accent/10" : "border-ink/25 hover:border-accent/60"}`}
              style={{ left: `${g.x}%`, top: `${g.y}%`, width: `${g.w}%`, height: `${g.h}%` }}
            >
              <span
                style={{ left: g.x < 3 ? 2 : -10, top: g.y < 4 ? 2 : -10 }}
                className={`tabular absolute inline-flex size-5 items-center justify-center rounded-full font-mono text-[10px] text-white ${k === i ? "bg-accent" : "bg-ink"}`}
              >
                {k + 1}
              </span>
            </button>
          ))}
        </div>
        <div className="min-w-0">
          <div
            role="img"
            aria-label={t("magnified", { title: r.title })}
            className="max-w-full rounded-xl border-2 border-accent bg-white bg-no-repeat"
            style={{ width: zoomW, aspectRatio: `${aspect}`, backgroundImage: `url(${image.src})`, backgroundSize: bgSize, backgroundPosition: bgPos }}
          />
          <p className="mt-4 font-mono text-[11px] text-accent">{t("regionOf", { n: String(i + 1).padStart(2, "0"), total: String(regions.length).padStart(2, "0") })}</p>
          <p className="mt-1 text-[17px] font-semibold text-ink">{r.title}</p>
          <p className="mt-1 text-[15px] leading-relaxed text-ink/80">{rich(r.body)}</p>
          <div className="mt-4 flex gap-2">
            {regions.map((g, k) => (
              <button key={k} type="button" onClick={() => setI(k)} aria-label={t("regionN", { n: k + 1 })} className={`h-1.5 flex-1 rounded-full ${k === i ? "bg-accent" : "bg-line hover:bg-muted/40"}`} />
            ))}
          </div>
        </div>
      </div>
      {caption && <figcaption className="mt-3 text-[13px] leading-relaxed text-muted">{rich(caption)}</figcaption>}
    </figure>
  );
}
