import { useTranslations } from "next-intl";
import Image from "next/image";
import type { Img } from "@content/types";
import { rich } from "@/components/ui/Rich";

/**
 * FeatureShowcase — real screenshots (or real crops of them) paired with an
 * explanation, the analytical question the view answers, and key points.
 */
export default function FeatureShowcase({
  items,
}: {
  items: { title: string; kicker?: string; body: string; image?: Img; question?: string; points?: string[] }[];
}) {
  const t = useTranslations("case");
  return (
    <div className="space-y-16">
      {items.map((f, i) => (
        <div key={f.title} className="grid items-start gap-6 md:grid-cols-[1.3fr_1fr] md:gap-10">
          {f.image && (
            <div
              className={`overflow-hidden rounded-xl border border-line bg-white p-2 ${i % 2 ? "md:order-2" : ""} ${
                // portrait phone screenshots stay phone-sized instead of filling the column
                f.image.height > f.image.width ? "w-full max-w-[280px] justify-self-center" : ""
              }`}
            >
              <Image src={f.image.src} width={f.image.width} height={f.image.height} alt={f.image.alt} sizes="(max-width: 767px) 100vw, 560px" className="h-auto w-full rounded-md" />
            </div>
          )}
          <div className={!f.image ? "md:col-span-2 md:max-w-[70ch]" : i % 2 ? "md:order-1" : ""}>
            <p className="tabular font-mono text-[11px] tracking-[0.04em] text-accent uppercase">{f.kicker ?? `F${String(i + 1).padStart(2, "0")}`}</p>
            <h4 className="mt-1 text-[22px] leading-tight font-semibold tracking-[-0.02em] text-ink">{f.title}</h4>
            {f.question && (
              <p className="mt-3 border-l-2 border-accent pl-3 text-[15px] leading-snug font-medium text-ink">
                <span className="sr-only">{t("questionSr")}</span>
                {rich(f.question)}
              </p>
            )}
            <p className="mt-3 text-[16px] leading-relaxed text-ink/80">{rich(f.body)}</p>
            {f.points && (
              <ul className="mt-3 space-y-1.5">
                {f.points.map((p, k) => (
                  <li key={k} className="flex gap-2 text-[14.5px] leading-snug text-ink/75">
                    <span aria-hidden className="mt-[7px] size-1 shrink-0 rounded-full bg-accent" />
                    <span>{rich(p)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
