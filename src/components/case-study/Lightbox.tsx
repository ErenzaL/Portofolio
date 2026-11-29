"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { Img } from "@content/types";
import { ChevronLeft, ChevronRight, Close } from "@/components/ui/icons";
import { rich } from "@/components/ui/Rich";

/** Full-screen image viewer: Escape closes, ←/→ navigate, swipe on touch. */
export default function Lightbox({
  images,
  index,
  onIndex,
  onClose,
}: {
  images: (Img & { caption?: string })[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const t = useTranslations("case");
  const closeRef = useRef<HTMLButtonElement>(null);
  const startX = useRef<number | null>(null);
  const im = images[index];
  const many = images.length > 1;
  const go = (d: number) => onIndex((index + d + images.length) % images.length);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") (e.stopPropagation(), onClose());
      if (many && e.key === "ArrowRight") go(1);
      if (many && e.key === "ArrowLeft") go(-1);
      if (e.key === "Tab") {
        e.preventDefault();
        closeRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      opener?.focus({ preventScroll: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("imageOf", { n: index + 1, total: images.length, alt: im.alt })}
      className="anim-overlay fixed inset-0 z-[70] flex flex-col bg-white"
      onPointerDown={(e) => (startX.current = e.clientX)}
      onPointerUp={(e) => {
        if (startX.current !== null && many && Math.abs(e.clientX - startX.current) > 50) go(e.clientX < startX.current ? 1 : -1);
        startX.current = null;
      }}
    >
      <div className="flex h-14 items-center justify-between border-b border-line px-4">
        <span className="tabular font-mono text-[12px] text-muted">{many ? `${index + 1} / ${images.length}` : t("fullScreen")}</span>
        <button ref={closeRef} type="button" onClick={onClose} aria-label={t("closeFull")} className="inline-flex size-10 items-center justify-center rounded-full hover:bg-surface-2">
          <Close size={20} />
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center p-4 md:p-10">
        <Image src={im.src} width={im.width} height={im.height} alt={im.alt} sizes="100vw" className="max-h-full w-auto max-w-full object-contain" />
        {many && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label={t("prevImage")} className="absolute top-1/2 left-3 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-white hover:border-ink">
              <ChevronLeft />
            </button>
            <button type="button" onClick={() => go(1)} aria-label={t("nextImage")} className="absolute top-1/2 right-3 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-white hover:border-ink">
              <ChevronRight />
            </button>
          </>
        )}
      </div>
      {im.caption && <p className="mx-auto max-w-[760px] px-5 pb-6 text-center text-[14px] text-muted">{rich(im.caption)}</p>}
    </div>,
    document.body,
  );
}
