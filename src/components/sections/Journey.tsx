import Image from "next/image";
import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { MILESTONE_KINDS } from "@content/journey";
import type { Site } from "@content/site";
import { TONES } from "@content/types";
import SectionLabel from "@/components/site/SectionLabel";

/**
 * "A journey in progress" — life path, education, scholarships, work, internship
 * and leadership as a vertical timeline. Projects live in their own section.
 */
export default function Journey({ site }: { site: Site }) {
  const t = useTranslations("journey");
  const { journey, achievements, education, training } = site;
  const kinds = [...new Set(journey.map((m) => m.kind))];
  return (
    <section id="journey" aria-labelledby="journey-title" className="bg-canvas py-24 md:py-36">
      <div className="mx-auto max-w-[1440px] px-5 md:px-8">
        <SectionLabel index="03" label={t("label")} />

        <div className="mt-8 grid gap-14 lg:grid-cols-12 lg:gap-8">
          {/* heading column */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <h2 id="journey-title" className="text-[clamp(3rem,7vw,6.5rem)] leading-[0.92] font-semibold tracking-[-0.045em] text-ink">
                {t("titleA")} <span className="font-normal italic">{t("titleB")}</span> {t("titleC")}
              </h2>
              <p className="mt-6 max-w-[440px] text-[18px] leading-relaxed text-muted">
                {t("intro")}
              </p>
              <ul aria-label={t("types")} className="mt-8 flex max-w-[440px] flex-wrap gap-x-4 gap-y-2">
                {kinds.map((k) => (
                  <li key={k} className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.04em] text-muted uppercase">
                    <span className="size-2 rounded-full" style={{ background: TONES[MILESTONE_KINDS[k].tone] }} />
                    {t(`kinds.${k}`)}
                  </li>
                ))}
              </ul>
              <Image src="/assets/chibi/running.webp" width={560} height={560} alt="" aria-hidden sizes="140px" className="mt-10 hidden w-[130px] lg:block" />
            </div>
          </div>

          {/* timeline */}
          <ol className="relative lg:col-span-7">
            <span aria-hidden className="absolute top-2 bottom-8 left-[7px] w-px bg-line" />
            {journey.map((m, i) => {
              const kind = MILESTONE_KINDS[m.kind];
              const last = i === journey.length - 1;
              return (
                <li key={`${m.kind}-${m.when}`} className="relative pb-10 pl-10 last:pb-0" style={{ "--tone": TONES[kind.tone] } as CSSProperties}>
                  <span
                    aria-hidden
                    className={`absolute top-1.5 left-0 size-[15px] rounded-full border-2 bg-white ${last ? "border-dashed" : ""}`}
                    style={{ borderColor: "var(--tone)" }}
                  >
                    {!last && <span className="absolute inset-[3px] rounded-full" style={{ background: "var(--tone)" }} />}
                  </span>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="tabular font-mono text-[12px] text-ink">{m.when}</span>
                    <span
                      className="rounded-full px-2 py-0.5 font-mono text-[10.5px] tracking-[0.03em] uppercase"
                      style={{ color: "var(--tone)", background: "color-mix(in oklab, var(--tone) 10%, white)" }}
                    >
                      {t(`kinds.${m.kind}`)}
                    </span>
                  </div>
                  <h3 className={`mt-2 text-[24px] leading-tight font-semibold tracking-[-0.02em] md:text-[28px] ${last ? "text-ink/70" : "text-ink"}`}>{m.title}</h3>
                  <p className="mt-1 text-[14px] text-muted">{m.where}</p>
                  <p className="mt-3 max-w-[600px] text-[16px] leading-relaxed text-ink/80">{m.body}</p>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Achievements and education */}
        <div id="achievements" className="mt-28 grid gap-10 border-t border-line pt-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h3 className="text-[32px] leading-tight font-semibold tracking-[-0.03em] text-ink">{t("achievementsTitle")}</h3>
            <Image src="/assets/chibi/celebrating.webp" width={560} height={560} alt="" aria-hidden sizes="140px" className="mt-6 hidden w-[120px] lg:block" />
          </div>
          <div className="grid gap-10 md:grid-cols-2 lg:col-span-8">
            <div>
              <h4 className="font-mono text-[11px] tracking-[0.05em] text-muted uppercase">{t("honors")}</h4>
              <ul className="mt-3 divide-y divide-line border-y border-line">
                {achievements.map((a) => (
                  <li key={a.title} className="py-4">
                    <p className="text-[17px] font-semibold text-ink">{a.title}</p>
                    <p className="text-[14px] text-muted">{a.event}</p>
                    <p className="mt-1 font-mono text-[11px] text-accent">{a.date}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-mono text-[11px] tracking-[0.05em] text-muted uppercase">{t("education")}</h4>
              <div className="mt-3 border-y border-line py-4">
                <p className="text-[17px] font-semibold text-ink">{education.school}</p>
                <p className="text-[14px] text-muted">{education.degree} · {education.period}</p>
                <p className="mt-3 text-[14px] text-ink/80">
                  {t("gpa")} <span className="tabular font-semibold">{education.gpa.value}</span> / {education.gpa.scale} · {t("deansList")}: {education.deansList.join(", ")}
                </p>
              </div>
              <h4 className="mt-8 font-mono text-[11px] tracking-[0.05em] text-muted uppercase">{t("training")}</h4>
              <ul className="mt-3 divide-y divide-line border-y border-line">
                {training.map((t) => (
                  <li key={t} className="py-3 text-[15px] text-ink/85">{t}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
