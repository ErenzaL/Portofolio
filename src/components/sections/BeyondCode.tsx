import Image from "next/image";
import { useTranslations } from "next-intl";
import { achievements as baseAchievements } from "@content/achievements";
import type { Site } from "@content/site";

// Position of the book-review award in the (shared) achievements list.
const AWARD = baseAchievements.findIndex((a) => a.title.startsWith("Excellence"));
import SectionLabel from "@/components/site/SectionLabel";

/** Part 1 baseline of "Beyond the Code": leadership and community from the CV. */
export default function BeyondCode({ site }: { site: Site }) {
  const t = useTranslations("beyond");
  const leadership = site.experience.filter((e) => e.kind === "leadership");
  const award = site.achievements[AWARD];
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
    </section>
  );
}
