import { useTranslations } from "next-intl";
import type { Block } from "@content/types";
import { rich } from "@/components/ui/Rich";

/**
 * Roadmap — proposed future work as connected stages with numbered priorities
 * and small flow diagrams. Deliberately no dates or completion percentages.
 */
export default function Roadmap({ stages, caption }: Extract<Block, { type: "roadmap" }>) {
  const t = useTranslations("case");
  return (
    <figure className="w-full">
      <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-dashed border-accent px-3 py-1 font-mono text-[11px] tracking-[0.04em] text-accent uppercase">
        {t("roadmapBadge")}
      </p>
      <ol className="relative grid gap-6 lg:grid-cols-3 lg:gap-5">
        {/* connector line */}
        <span aria-hidden className="absolute top-[22px] right-[16%] left-[16%] hidden h-px bg-line lg:block" />
        {stages.map((st, si) => (
          <li key={st.title} className="relative flex flex-col">
            <div className="flex items-center gap-3">
              <span className={`relative z-10 inline-flex size-11 shrink-0 items-center justify-center rounded-full border-2 font-mono text-[13px] ${si === 0 ? "border-accent bg-accent text-white" : "border-line bg-white text-ink"}`}>
                {si + 1}
              </span>
              <div>
                <p className="font-mono text-[10.5px] tracking-[0.05em] text-muted uppercase">{t("roadmapStage", { n: si + 1 })}{si === 0 ? ` · ${t("highestPriority")}` : ""}</p>
                <p className="text-[19px] leading-tight font-semibold tracking-[-0.02em] text-ink">{st.title}</p>
              </div>
            </div>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {st.focus.map((f) => (
                <li key={f} className="rounded-full bg-surface-2 px-2.5 py-1 font-mono text-[11px] text-ink/75">{f}</li>
              ))}
            </ul>
            <div className="mt-4 flex flex-1 flex-col gap-4">
              {st.priorities.map((p) => (
                <article key={p.number} className={`rounded-2xl border p-5 ${si === 0 && p.number === "01" ? "border-accent/60 bg-accent-soft/40" : "border-line bg-white"}`}>
                  <p className="tabular font-mono text-[11px] tracking-[0.05em] text-accent uppercase">{t("priority", { n: p.number })}</p>
                  <h4 className="mt-1 text-[17px] leading-snug font-semibold tracking-[-0.01em] text-ink">{p.title}</h4>
                  <p className="mt-2 text-[14px] leading-relaxed text-ink/75">{rich(p.why)}</p>
                  {p.flow && (
                    <div aria-label={t("flow", { steps: p.flow.join(" → ") })} className="mt-3 flex flex-wrap items-center gap-1 font-mono text-[10.5px] text-ink/80">
                      {p.flow.map((f, k) => (
                        <span key={f} className="inline-flex items-center gap-1">
                          <span className="rounded-md border border-line bg-surface-2 px-1.5 py-0.5">{f}</span>
                          {k < p.flow!.length - 1 && <span aria-hidden className="text-muted">→</span>}
                        </span>
                      ))}
                    </div>
                  )}
                  <ul className="mt-3 space-y-1.5 border-t border-line pt-3">
                    {p.items.map((it, k) => (
                      <li key={k} className="flex gap-2 text-[13.5px] leading-snug text-ink/80">
                        <span aria-hidden className="mt-[6px] size-1 shrink-0 rounded-full bg-ink/40" />
                        <span>{rich(it)}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </li>
        ))}
      </ol>
      {caption && <figcaption className="mt-4 max-w-[680px] text-[13px] leading-relaxed text-muted">{rich(caption)}</figcaption>}
    </figure>
  );
}
