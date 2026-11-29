import Image from "next/image";
import type { Img } from "@content/types";
import { Lock } from "@/components/ui/icons";
import { rich } from "@/components/ui/Rich";

export function Caption({ children }: { children?: string }) {
  if (!children) return null;
  return <figcaption className="mt-3 max-w-[680px] text-[13px] leading-relaxed text-muted">{rich(children)}</figcaption>;
}

const CONTENT_SIZES = "(max-width: 1023px) 100vw, 920px";

/** BrowserFrame — a real screenshot in a quiet browser window. The address bar shows only real URLs. */
export function BrowserFrame({ image, url, caption, priority = false }: { image: Img; url?: string; caption?: string; priority?: boolean }) {
  const host = url?.replace(/^https?:\/\//, "").replace(/\/$/, "");
  return (
    <figure>
      <div className="overflow-hidden rounded-xl border border-line bg-white shadow-[0_24px_48px_-32px_rgb(17_17_17/0.25)]">
        <div className="flex h-9 items-center gap-3 border-b border-line bg-surface-2 px-3">
          <span aria-hidden className="flex gap-1.5">
            {[0, 1, 2].map((i) => (
              <span key={i} className="size-2.5 rounded-full border border-[#d4d4d4]" />
            ))}
          </span>
          {host && (
            <span className="mx-auto flex h-6 max-w-[70%] min-w-0 items-center gap-1.5 rounded-md bg-white px-3 font-mono text-[11px] text-muted">
              <Lock size={11} />
              <span className="truncate">{host}</span>
            </span>
          )}
        </div>
        <Image src={image.src} width={image.width} height={image.height} alt={image.alt} sizes={CONTENT_SIZES} priority={priority} className="h-auto w-full" />
      </div>
      <Caption>{caption}</Caption>
    </figure>
  );
}

/** DeviceFrame — phone screenshots at their true aspect ratio. */
export function DeviceFrame({ images, caption }: { images: Img[]; caption?: string }) {
  return (
    <figure>
      <div className="flex flex-wrap justify-center gap-6 rounded-2xl bg-surface-2 px-6 py-10">
        {images.map((im) => (
          <div key={im.src} className="w-[min(70vw,260px)] rounded-[38px] border border-[#d4d4d4] bg-white p-2.5 shadow-[0_24px_40px_-28px_rgb(17_17_17/0.35)]">
            <div className="overflow-hidden rounded-[30px] border border-line">
              <Image src={im.src} width={im.width} height={im.height} alt={im.alt} sizes="260px" className="h-auto w-full" />
            </div>
          </div>
        ))}
      </div>
      <Caption>{caption}</Caption>
    </figure>
  );
}

export function Figure({ image, caption, size = "wide", priority = false }: { image: Img; caption?: string; size?: "full" | "wide" | "narrow"; priority?: boolean }) {
  const w = size === "narrow" ? "max-w-[560px]" : size === "wide" ? "max-w-[820px]" : "";
  return (
    <figure className={w}>
      <div className="overflow-hidden rounded-xl border border-line bg-white">
        <Image src={image.src} width={image.width} height={image.height} alt={image.alt} sizes={CONTENT_SIZES} priority={priority} className="h-auto w-full" />
      </div>
      <Caption>{caption}</Caption>
    </figure>
  );
}

export function Figures({ images, columns = 2 }: { images: (Img & { caption?: string })[]; columns?: 2 | 3 }) {
  return (
    <div className={`grid gap-5 ${columns === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
      {images.map((im) => (
        <figure key={im.src}>
          <div className="overflow-hidden rounded-xl border border-line bg-white">
            <Image src={im.src} width={im.width} height={im.height} alt={im.alt} sizes="(max-width: 639px) 100vw, 440px" className="h-auto w-full" />
          </div>
          <Caption>{im.caption}</Caption>
        </figure>
      ))}
    </div>
  );
}
