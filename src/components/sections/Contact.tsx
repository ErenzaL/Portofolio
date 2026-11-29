import Image from "next/image";
import { useTranslations } from "next-intl";
import type { Site } from "@content/site";
import { ArrowUpRight, Doc, GitHub, Instagram, LinkedIn, Mail } from "@/components/ui/icons";

/** Part 1 baseline of the contact section (dark contrast surface). */
export default function Contact({ site }: { site: Site }) {
  const t = useTranslations("contact");
  const profile = site.profile;
  const btn = "inline-flex h-14 items-center gap-3 rounded-full border border-white/20 px-6 text-[16px] transition-colors hover:border-white hover:bg-white hover:text-ink";
  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden bg-dark py-24 text-white md:py-36">
      <div className="mx-auto max-w-[1440px] px-5 md:px-8">
        <p className="font-mono text-[12px] tracking-[0.06em] text-white/60 uppercase">
          <span className="text-accent">06</span> {t("label")}
        </p>
        <h2 id="contact-title" className="mt-8 text-[clamp(3.5rem,11vw,11rem)] leading-[0.86] font-semibold tracking-[-0.055em]">
          {t("titleA")}
          <br />
          {t("titleB")}
          <span className="text-accent">.</span>
        </h2>
        <div className="mt-12 flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="max-w-[520px] text-[18px] leading-relaxed text-white/70">
              {t("body")}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={`mailto:${profile.links.email}`} className={btn}>
                <Mail size={18} /> {profile.links.email}
              </a>
              <a href={profile.links.github} target="_blank" rel="noreferrer" className={btn}>
                <GitHub /> GitHub <ArrowUpRight size={16} />
              </a>
              <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className={btn}>
                <LinkedIn /> LinkedIn <ArrowUpRight size={16} />
              </a>
              {profile.links.instagram && (
                <a href={profile.links.instagram} target="_blank" rel="noreferrer" className={btn}>
                  <Instagram /> @linrenza <ArrowUpRight size={16} />
                </a>
              )}
              {profile.cv.url && (
                <a href={profile.cv.url} target="_blank" rel="noreferrer" className={btn}>
                  <Doc size={18} /> {t("cv")} <ArrowUpRight size={16} />
                </a>
              )}
            </div>
          </div>
          <Image src="/assets/chibi/waving.webp" width={560} height={560} alt={t("chibiAlt")} sizes="200px" className="w-[160px] self-end md:w-[200px]" />
        </div>
      </div>
    </section>
  );
}
