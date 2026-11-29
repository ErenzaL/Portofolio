"use client";

import { useTranslations } from "next-intl";
import { useId, useRef, useState } from "react";
import { rich } from "@/components/ui/Rich";

/** PipelineStepper — stages from raw input to output; selecting one reveals its explanation. */
export default function PipelineStepper({ steps, caption }: { steps: { title: string; detail?: string; body: string }[]; caption?: string }) {
  const t = useTranslations("case");
  const [i, setI] = useState(0);
  const id = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (d: number) => {
    const n = (i + d + steps.length) % steps.length;
    setI(n);
    tabs.current[n]?.focus();
  };
  return (
    <figure className="max-w-[920px]">
      <div role="tablist" aria-label={t("pipeline")} className="relative flex gap-0 overflow-x-auto pb-1" onKeyDown={(e) => {
        if (e.key === "ArrowRight") (e.preventDefault(), move(1));
        if (e.key === "ArrowLeft") (e.preventDefault(), move(-1));
      }}>
        {steps.map((s, k) => (
          <button
            key={k}
            ref={(el) => {
              tabs.current[k] = el;
            }}
            role="tab"
            id={`${id}-tab-${k}`}
            aria-selected={k === i}
            aria-controls={`${id}-panel`}
            tabIndex={k === i ? 0 : -1}
            onClick={() => setI(k)}
            className="group relative min-w-[8.5rem] flex-1 pt-6 pr-3 text-left"
          >
            <span aria-hidden className={`absolute top-[11px] right-0 left-0 h-px ${k <= i ? "bg-accent" : "bg-line"}`} />
            <span aria-hidden className={`absolute top-1 left-0 inline-flex size-[22px] items-center justify-center rounded-full border font-mono text-[10px] transition-colors ${k === i ? "border-accent bg-accent text-white" : k < i ? "border-accent bg-white text-accent" : "border-line bg-white text-muted group-hover:border-ink"}`}>
              {k + 1}
            </span>
            <span className={`mt-2 block text-[15px] leading-tight font-semibold ${k === i ? "text-ink" : "text-ink/60 group-hover:text-ink"}`}>{s.title}</span>
            {s.detail && <span className="mt-0.5 block font-mono text-[11px] text-muted">{s.detail}</span>}
          </button>
        ))}
      </div>
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${i}`} className="mt-5 rounded-xl border border-line bg-surface-2 p-5">
        <p className="font-mono text-[11px] text-accent">{t("stage", { n: String(i + 1).padStart(2, "0"), title: steps[i].title })}</p>
        <p className="mt-2 max-w-[680px] text-[16px] leading-relaxed text-ink/85">{rich(steps[i].body)}</p>
      </div>
      {caption && <figcaption className="mt-3 text-[13px] text-muted">{rich(caption)}</figcaption>}
    </figure>
  );
}
