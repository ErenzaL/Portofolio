import { useTranslations } from "next-intl";
import type { Block, Metric } from "@content/types";
import { rich } from "@/components/ui/Rich";

/** MetricStrip — verified numbers, each with its own name, units and evaluation context. */
export function MetricStrip({ items, source }: { items: Metric[]; source?: string }) {
  return (
    <div>
      <dl className={`grid grid-cols-1 overflow-hidden rounded-2xl border border-line sm:grid-cols-2 ${items.length >= 4 ? "xl:grid-cols-4" : items.length === 3 ? "xl:grid-cols-3" : ""}`}>
        {items.map((m) => (
          <div key={m.label} className="border-b border-line p-5 last:border-b-0 sm:border-r sm:[&:nth-child(2n)]:border-r-0 xl:border-b-0 xl:[&:nth-child(2n)]:border-r xl:last:border-r-0">
            <dt className="font-mono text-[11px] tracking-[0.05em] text-muted uppercase">{m.label}</dt>
            <dd>
              <span className="tabular mt-2 block font-display text-[clamp(1.9rem,3.2vw,2.6rem)] leading-none font-medium tracking-[-0.03em] text-ink">{m.value}</span>
              <span className="mt-2 block text-[13px] leading-snug text-muted">{m.context}</span>
              {m.note && <span className="mt-1 block font-mono text-[11px] text-accent">{m.note}</span>}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function Prose({ paragraphs, lead }: { paragraphs: string[]; lead?: boolean }) {
  return (
    <div className={`max-w-[680px] space-y-5 ${lead ? "text-[20px] leading-relaxed text-ink md:text-[22px]" : "text-[17px] leading-[1.75] text-ink/85"}`}>
      {paragraphs.map((p, i) => (
        <p key={i}>{rich(p)}</p>
      ))}
    </div>
  );
}

export function List({ items, ordered, title }: { items: string[]; ordered?: boolean; title?: string }) {
  const Tag = ordered ? "ol" : "ul";
  return (
    <div className="max-w-[680px]">
      {title && <h4 className="mb-3 font-mono text-[11px] tracking-[0.05em] text-muted uppercase">{title}</h4>}
      <Tag className="divide-y divide-line border-y border-line">
        {items.map((it, i) => (
          <li key={i} className="flex gap-4 py-3 text-[16px] leading-relaxed text-ink/85">
            <span className="tabular w-6 shrink-0 font-mono text-[11px] leading-7 text-accent">{String(i + 1).padStart(2, "0")}</span>
            <span>{rich(it)}</span>
          </li>
        ))}
      </Tag>
    </div>
  );
}

export function Callout({ tone, title, body }: Extract<Block, { type: "callout" }>) {
  const t = useTranslations("case");
  const label = t(`callout.${tone}`);
  if (tone === "question")
    return (
      <aside className="max-w-[680px] border-l-2 border-accent py-1 pl-5">
        <p className="font-mono text-[11px] tracking-[0.05em] text-accent uppercase">{title ?? label}</p>
        <p className="mt-1.5 text-[20px] leading-snug font-medium tracking-[-0.01em] text-ink">{rich(body)}</p>
      </aside>
    );
  return (
    <aside className="max-w-[680px] rounded-xl border border-line bg-surface-2 p-5">
      <p className="font-mono text-[11px] tracking-[0.05em] text-accent uppercase">{title ?? label}</p>
      <p className="mt-2 text-[15px] leading-relaxed text-ink/85">{rich(body)}</p>
    </aside>
  );
}

/** ModelComparison — compact table + bar chart of verified summary values only. */
export function ModelComparison({ title, rowLabel, columns, rows, chartKey, caption }: Extract<Block, { type: "comparison" }>) {
  const t = useTranslations("case");
  const fmt = (v: number, f?: string) => (f === "pct" ? `${(v * 100).toFixed(2).replace(/\.?0+$/, "")}%` : f === "fixed2" ? v.toFixed(2) : f === "fixed3" ? v.toFixed(3) : v.toFixed(4));
  const chartCol = columns.find((c) => c.key === chartKey);
  const best = (key: string) => {
    const col = columns.find((c) => c.key === key)!;
    const vals = rows.map((r) => r.values[key]);
    return col.better === "higher" ? Math.max(...vals) : Math.min(...vals);
  };
  const max = chartCol ? (chartCol.format === "pct" && chartCol.better === "higher" ? 1 : chartCol.format === "fixed4" || chartCol.format === "fixed2" ? 1 : Math.ceil(Math.max(...rows.map((r) => r.values[chartCol.key])) * 20) / 20) : 1;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  return (
    <figure className="max-w-[820px]">
      <figcaption className="mb-4 text-[18px] font-semibold tracking-[-0.01em] text-ink">{title}</figcaption>
      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[480px] border-collapse text-left text-[14px]">
          <thead>
            <tr className="border-b border-line bg-surface-2 font-mono text-[11px] tracking-[0.05em] text-muted uppercase">
              <th scope="col" className="px-4 py-3 font-normal">{rowLabel ?? t("model")}</th>
              {columns.map((c) => (
                <th key={c.key} scope="col" className="px-4 py-3 text-right font-normal">
                  {c.label} <span className="normal-case">({c.better === "higher" ? t("higherBetter") : t("lowerBetter")})</span>
                </th>
              ))}
              <th scope="col" className="px-4 py-3 font-normal"><span className="sr-only">{t("noteColumn")}</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.model} className={`border-b border-line last:border-b-0 ${r.highlight ? "bg-accent-soft/60" : ""}`}>
                <th scope="row" className="px-4 py-3 font-medium text-ink">
                  {r.model}
                  {r.detail && <span className="block text-[12px] font-normal text-muted">{r.detail}</span>}
                </th>
                {columns.map((c) => (
                  <td key={c.key} className={`tabular px-4 py-3 text-right font-mono ${r.values[c.key] === best(c.key) ? "font-semibold text-ink" : "text-ink/70"}`}>
                    {fmt(r.values[c.key], c.format)}
                  </td>
                ))}
                <td className="px-4 py-3 font-mono text-[11px] text-accent">{r.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {chartCol && (
        <div className="mt-6" aria-hidden>
          <p className="mb-3 font-mono text-[11px] text-muted">
            {chartCol.label} · {chartCol.better === "higher" ? t("higherIsBetter") : t("lowerIsBetter")}
          </p>
          <div className="space-y-2.5">
            {rows.map((r) => {
              const v = r.values[chartCol.key];
              return (
                <div key={r.model} className="grid grid-cols-[minmax(0,9rem)_1fr] items-center gap-3 text-[13px]">
                  <span className="truncate text-ink/80">{r.model}</span>
                  <div className="relative h-6">
                    <div className={`h-full rounded-r ${r.highlight ? "bg-accent" : "bg-ink/15"}`} style={{ width: `${(v / max) * 100}%` }} />
                    <span className="tabular absolute top-1/2 -translate-y-1/2 pl-2 font-mono text-[12px] text-ink" style={{ left: `${(v / max) * 100}%` }}>
                      {fmt(v, chartCol.format)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-2 grid grid-cols-[minmax(0,9rem)_1fr] gap-3">
            <span />
            <div className="relative h-4 border-t border-line font-mono text-[10px] text-muted">
              {ticks.map((t, i) => (
                <span key={i} className="absolute top-1 -translate-x-1/2 first:translate-x-0" style={{ left: `${(i / 4) * 100}%` }}>
                  {fmt(t, chartCol.format)}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
      {caption && <p className="mt-4 max-w-[680px] text-[13px] leading-relaxed text-muted">{rich(caption)}</p>}
    </figure>
  );
}

/** ChallengeAndDecision — problem → constraints → alternatives → decision → result → improvement. */
export function ChallengeAndDecision(b: Extract<Block, { type: "decision" }>) {
  const t = useTranslations("case");
  const rows: [string, React.ReactNode][] = [[t("decision.problem"), rich(b.problem)]];
  if (b.constraints?.length) rows.push([t("decision.constraints"), <ul key="c" className="list-disc space-y-1 pl-4">{b.constraints.map((c, i) => <li key={i}>{rich(c)}</li>)}</ul>]);
  if (b.alternatives?.length) rows.push([t("decision.alternatives"), <ul key="a" className="list-disc space-y-1 pl-4">{b.alternatives.map((c, i) => <li key={i}>{rich(c)}</li>)}</ul>]);
  rows.push([t("decision.decision"), rich(b.decision)]);
  if (b.result) rows.push([t("decision.result"), rich(b.result)]);
  if (b.improve) rows.push([t("decision.improve"), rich(b.improve)]);
  return (
    <article className="max-w-[820px] overflow-hidden rounded-2xl border border-line">
      <h4 className="border-b border-line bg-surface-2 px-5 py-4 text-[18px] font-semibold tracking-[-0.01em] text-ink">{b.title}</h4>
      <dl>
        {rows.map(([k, v]) => (
          <div key={k} className={`grid gap-2 border-b border-line px-5 py-4 last:border-b-0 md:grid-cols-[11rem_1fr] md:gap-6 ${k === t("decision.decision") ? "bg-accent-soft/40" : ""}`}>
            <dt className={`font-mono text-[11px] tracking-[0.05em] uppercase ${k === t("decision.decision") ? "text-accent" : "text-muted"}`}>{k}</dt>
            <dd className="text-[15px] leading-relaxed text-ink/85">{v}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}

export function Reflection({ learned, next }: Extract<Block, { type: "reflection" }>) {
  const t = useTranslations("case");
  return (
    <div className="grid max-w-[820px] gap-6 md:grid-cols-[1.4fr_1fr]">
      <div>
        <h4 className="font-mono text-[11px] tracking-[0.05em] text-muted uppercase">{t("learned")}</h4>
        <ul className="mt-3 space-y-3">
          {learned.map((l, i) => (
            <li key={i} className="border-l-2 border-line pl-4 text-[17px] leading-relaxed text-ink/85">{rich(l)}</li>
          ))}
        </ul>
      </div>
      {next && (
        <div className="self-start rounded-2xl bg-dark p-6 text-white">
          <h4 className="font-mono text-[11px] tracking-[0.05em] text-white/60 uppercase">{t("ledTo")}</h4>
          <p className="mt-3 text-[16px] leading-relaxed">{rich(next)}</p>
        </div>
      )}
    </div>
  );
}
