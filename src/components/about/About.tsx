import Image from "next/image";
import { useTranslations } from "next-intl";
import { img } from "@content/assets";
import type { Site } from "@content/site";
import SectionLabel from "@/components/site/SectionLabel";

/**
 * Editorial "About" story: five chapters, a personal quote, photographs and
 * highlights with context. All text comes from the localised site content.
 */
export default function About({ site }: { site: Site }) {
  const t = useTranslations("about");
  const { about, education } = site;
  const chapters = about.chapters;
  const ph = about.photos;
  const hl = about.highlights;
  const portrait = img("/assets/about/portrait.webp", ph.portrait.alt);
  const campus = img("/assets/about/campus.webp", ph.campus.alt);
  const supporter = img("/assets/about/global-supporter.webp", ph.supporter.alt);
  const chibi = img("/assets/chibi/coffee.webp", ph.chibi.alt);
  return (
    <section id="about" aria-labelledby="about-title" className="relative bg-canvas py-24 md:py-36">
      <div className="mx-auto max-w-[1440px] px-5 md:px-8">
        <SectionLabel index="01" label={t("label")} />

        <div className="mt-8 grid gap-12 lg:grid-cols-12 lg:gap-8">
          {/* heading + quote */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <h2 id="about-title" className="text-[clamp(3rem,7vw,6.5rem)] leading-[0.92] font-semibold tracking-[-0.045em] text-ink">
                {t("titleA")} <span className="font-normal italic">{t("titleB")}</span> {t("titleC")}
              </h2>
              <figure className="mt-10 max-w-[440px] border-l-2 border-accent pl-5">
                <blockquote className="text-[19px] leading-relaxed text-ink">
                  “{about.quote}”
                </blockquote>
              </figure>
              <Image src={chibi.src} width={chibi.width} height={chibi.height} alt={chibi.alt} sizes="160px" className="mt-10 hidden w-[150px] lg:block" />
            </div>
          </div>

          {/* story */}
          <ol className="lg:col-span-6 lg:col-start-7">
            {chapters.map((c, i) => (
              <li key={c.id} className="grid grid-cols-[3.5rem_1fr] gap-x-4 border-t border-line py-8 first:border-t-0 first:pt-0 md:grid-cols-[9rem_1fr]">
                <div className="font-mono text-[11px] leading-5 tracking-[0.04em] text-muted uppercase">
                  <span className="tabular block text-accent">0{i + 1}</span>
                  <span className="hidden md:block">{c.when}</span>
                </div>
                <div>
                  <p className="font-mono text-[11px] tracking-[0.04em] text-muted uppercase md:hidden">{c.when}</p>
                  <h3 className="text-[24px] leading-tight font-semibold tracking-[-0.02em] text-ink md:text-[28px]">{c.title}</h3>
                  <p className="mt-1 font-mono text-[11px] tracking-[0.04em] text-muted uppercase">{c.where}</p>
                  <p className="mt-3 max-w-[560px] text-[17px] leading-relaxed text-ink/80">{c.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* photographs with annotations */}
        <div className="mt-20 grid grid-cols-2 gap-4 md:grid-cols-12 md:gap-6">
          <figure className="col-span-1 md:col-span-4">
            <div className="overflow-hidden rounded-2xl bg-surface-2">
              <Image src={portrait.src} width={portrait.width} height={portrait.height} alt={portrait.alt} sizes="(max-width: 767px) 50vw, 33vw" className="h-auto w-full" />
            </div>
            <figcaption className="mt-2 font-mono text-[11px] text-muted">↑ {ph.portrait.caption}</figcaption>
          </figure>
          <figure className="col-span-1 self-end md:col-span-3 md:col-start-6">
            <div className="overflow-hidden rounded-2xl bg-surface-2">
              <Image src={supporter.src} width={supporter.width} height={supporter.height} alt={supporter.alt} sizes="(max-width: 767px) 50vw, 25vw" className="h-auto w-full" />
            </div>
            <figcaption className="mt-2 font-mono text-[11px] text-muted">↑ {ph.supporter.caption}</figcaption>
          </figure>
          <figure className="col-span-2 self-center md:col-span-4 md:col-start-9">
            <div className="overflow-hidden rounded-2xl bg-surface-2">
              <Image src={campus.src} width={campus.width} height={campus.height} alt={campus.alt} sizes="(max-width: 767px) 100vw, 33vw" className="h-auto w-full" />
            </div>
            <figcaption className="mt-2 font-mono text-[11px] text-muted">↑ {ph.campus.caption}</figcaption>
          </figure>
        </div>

        {/* highlights, each with its context */}
        <dl className="mt-20 grid grid-cols-1 border-t border-line sm:grid-cols-2 lg:grid-cols-4">
          {[
            { k: hl.gpa.label, v: `${education.gpa.value}`, unit: ` / ${education.gpa.scale}`, ctx: hl.gpa.context },
            { k: hl.deans.label, v: `${education.deansList.length}`, unit: ` ${hl.deans.unit}`, ctx: (
                <ul className="space-y-0.5">
                  {education.deansList.map((s, i) => (
                    <li key={s}>
                      {s} <span className="text-[12px] whitespace-nowrap text-muted/80">· {education.deansListYear[i]}</span>
                    </li>
                  ))}
                </ul>
              ) },
            { k: hl.korean.label, v: "TOPIK 6", unit: "", ctx: hl.korean.context },
            { k: hl.english.label, v: "TOEIC 910", unit: "", ctx: hl.english.context },
          ].map((h) => (
            <div key={h.k} className="border-b border-line py-6 sm:pr-6 lg:border-b-0 lg:border-r lg:px-6 lg:first:pl-0 lg:last:border-r-0">
              <dt className="font-mono text-[11px] tracking-[0.06em] text-muted uppercase">{h.k}</dt>
              <dd className="mt-2">
                <span className="tabular font-display text-[40px] leading-none font-medium tracking-[-0.03em] text-ink">{h.v}</span>
                <span className="text-[15px] text-muted">{h.unit}</span>
                <div className="mt-2 text-[14px] text-muted">{h.ctx}</div>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
