import Image from "next/image";
import { useTranslations } from "next-intl";
import { achievements as baseAchievements } from "@content/achievements";
import type { Site } from "@content/site";
import { TONES } from "@content/types";
import { rich } from "@/components/ui/Rich";

// Position of the book-review award in the (shared) achievements list.
const AWARD = baseAchievements.findIndex((a) => a.title.startsWith("Excellence"));
import SectionLabel from "@/components/site/SectionLabel";

/** Part 1 baseline of "Beyond the Code": leadership and community from the CV. */
export default function BeyondCode({ site }: { site: Site }) {
  const t = useTranslations("beyond");
  const leadership = site.experience.filter((e) => e.kind === "leadership");
  const award = site.achievements[AWARD];
  const tt = site.talktrail;
  return (
    <section id="beyond" aria-labelledby="beyond-title" className="bg-canvas py-24 md:py-36">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-5 md:px-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionLabel index="05" label={t("label")} />
          <h2 id="beyond-title" className="mt-8 text-[clamp(2.5rem,5vw,4.5rem)] leading-[0.95] font-semibold tracking-[-0.04em] text-ink">
            {t("titleA")} <span className="font-normal italic">{t("titleB")}</span> {t("titleC")}
          </h2>
          <Image src="/assets/chibi/traveling.webp" width={560} height={560} alt="" aria-hidden sizes="140px" className="mt-8 hidden w-[120px] lg:block" />
        </div>
        <ul className="divide-y divide-line border-y border-line lg:col-span-6 lg:col-start-7">
          {leadership.map((l) => (
            <li key={l.org} className="py-6">
              <p className="font-mono text-[11px] text-muted uppercase">{l.period || t("mentoring")}</p>
              <p className="mt-1 text-[22px] leading-tight font-semibold tracking-[-0.02em] text-ink">{l.role}</p>
              <p className="text-[14px] text-muted">{l.org}</p>
              <p className="mt-2 text-[16px] leading-relaxed text-ink/80">{l.points[0]}</p>
            </li>
          ))}
          {award && (
            <li className="py-6">
              <p className="font-mono text-[11px] text-muted uppercase">{award.date}</p>
              <p className="mt-1 text-[22px] leading-tight font-semibold tracking-[-0.02em] text-ink">{award.title}</p>
              <p className="text-[14px] text-muted">{award.event}</p>
            </li>
          )}
        </ul>
      </div>

      {/* Competition entry with its explainer video (not a project folder, not a Journey milestone). */}
      <div className="mx-auto mt-16 max-w-[1440px] px-5 md:mt-24 md:px-8">
        <article id="talktrail" aria-labelledby="talktrail-title" className="grid gap-8 rounded-[24px] border border-line bg-white p-5 md:p-8 lg:grid-cols-12 lg:gap-12 lg:p-10">
          <div className="lg:col-span-5">
            <p className="flex flex-wrap items-center gap-3 font-mono text-[11px] tracking-[0.04em] text-muted uppercase">
              <span>{tt.kicker}</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-0.5 text-ink normal-case">
                <span className="size-1.5 animate-pulse rounded-full motion-reduce:animate-none" style={{ background: TONES.terracotta }} />
                {tt.badge}
              </span>
            </p>
            <h3 id="talktrail-title" className="mt-5 text-[clamp(2.2rem,4vw,3.25rem)] leading-none font-semibold tracking-[-0.035em] text-ink">
              {tt.title}
            </h3>
            <p className="mt-3 text-[18px] leading-snug text-ink/80">{tt.subtitle}</p>
            <dl className="mt-6 space-y-1.5 border-y border-line py-4 text-[14px]">
              <div className="text-ink">{tt.event}</div>
              <div className="text-muted">{tt.organiser}</div>
              <div className="font-mono text-[12px] text-muted">
                {tt.role} · {tt.date}
              </div>
            </dl>
            <p className="mt-6 text-[16px] leading-relaxed text-ink/80">{rich(tt.body)}</p>
          </div>
          <div className="lg:col-span-7">
            <div className="relative aspect-video overflow-hidden rounded-[16px] border border-line bg-[#e9efe4]">
              <iframe
                src={`https://drive.google.com/file/d/${tt.video.id}/preview`}
                title={t("videoTitle", { title: tt.title })}
                loading="lazy"
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 size-full"
              />
            </div>
            <p className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[13px] text-muted">
              <span>{tt.video.caption}</span>
              <a href={tt.video.href} target="_blank" rel="noopener noreferrer" className="font-mono text-[12px] text-ink underline-offset-4 hover:underline">
                {t("openDrive")} ↗
              </a>
            </p>
            <ul className="mt-8 space-y-4">
              {tt.points.map((p, i) => (
                <li key={i} className="flex gap-4 text-[15px] leading-relaxed text-ink/80">
                  <span className="tabular mt-0.5 font-mono text-[11px] text-muted">{String(i + 1).padStart(2, "0")}</span>
                  <span>{rich(p)}</span>
                </li>
              ))}
            </ul>
          </div>
        </article>
      </div>
    </section>
  );
}
