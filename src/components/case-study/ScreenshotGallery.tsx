"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import { useRef, useState } from "react";
import type { Img } from "@content/types";
import { ChevronLeft, ChevronRight, Expand } from "@/components/ui/icons";
import { rich } from "@/components/ui/Rich";
import Lightbox from "./Lightbox";

/** ScreenshotGallery — main image, prev/next, thumbnails, keyboard + swipe, full-screen lightbox. */
export default function ScreenshotGallery({ images }: { images: (Img & { caption?: string })[] }) {
  const tc = useTranslations("case");
  const [i, setI] = useState(0);
  const [full, setFull] = useState(false);
  const startX = useRef<number | null>(null);
  const go = (d: number) => setI((v) => (v + d + images.length) % images.length);
  const im = images[i];
  return (
    <figure
      className="max-w-[920px]"
      aria-roledescription={tc("carousel")}
      aria-label={tc("gallery")}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") (e.preventDefault(), go(1));
        if (e.key === "ArrowLeft") (e.preventDefault(), go(-1));
      }}
    >
      <div
        className="relative overflow-hidden rounded-xl border border-line bg-surface-2"
        onPointerDown={(e) => (startX.current = e.clientX)}
        onPointerUp={(e) => {
          if (startX.current !== null && Math.abs(e.clientX - startX.current) > 50) go(e.clientX < startX.current ? 1 : -1);
          startX.current = null;
        }}
      >
        <Image key={im.src} src={im.src} width={im.width} height={im.height} alt={im.alt} sizes="(max-width: 1023px) 100vw, 920px" className="anim-fade h-auto w-full" />
        <div className="absolute right-2 bottom-2 flex gap-1.5">
          <button type="button" onClick={() => go(-1)} aria-label={tc("prevShot")} className="inline-flex size-9 items-center justify-center rounded-full border border-line bg-white/95 hover:border-ink"><ChevronLeft size={17} /></button>
          <button type="button" onClick={() => go(1)} aria-label={tc("nextShot")} className="inline-flex size-9 items-center justify-center rounded-full border border-line bg-white/95 hover:border-ink"><ChevronRight size={17} /></button>
          <button type="button" onClick={() => setFull(true)} aria-label={tc("viewFull")} className="inline-flex size-9 items-center justify-center rounded-full border border-line bg-white/95 hover:border-ink"><Expand size={15} /></button>
        </div>
      </div>
      <div className="mt-3 flex items-start justify-between gap-4">
        <figcaption className="text-[13px] leading-relaxed text-muted" aria-live="polite">
          <span className="tabular mr-2 font-mono text-ink">{i + 1}/{images.length}</span>
          {im.caption && rich(im.caption)}
        </figcaption>
      </div>
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {images.map((t, k) => (
          <button key={t.src + k} type="button" onClick={() => setI(k)} aria-label={tc("showShot", { n: k + 1 })} aria-current={k === i ? "true" : undefined} className={`relative h-14 w-24 shrink-0 overflow-hidden rounded-md border-2 ${k === i ? "border-accent" : "border-transparent opacity-60 hover:opacity-100"}`}>
            <Image src={t.src} alt="" fill sizes="96px" className="object-cover object-top" />
          </button>
        ))}
      </div>
      {full && <Lightbox images={images} index={i} onIndex={setI} onClose={() => setFull(false)} />}
    </figure>
  );
}
