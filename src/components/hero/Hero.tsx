import { useTranslations } from "next-intl";
import { profile as baseProfile } from "@content/profile";
import type { Site } from "@content/site";
import { ArrowDown, Doc, GitHub, Instagram, LinkedIn } from "@/components/ui/icons";
import HeroCharacter from "./HeroCharacter";

const DEV = process.env.NODE_ENV === "development";

/** Giant name; letters rise in one by one. Decorative — the real heading is the intro h1. Same in every language. */
function Wordmark({ className = "" }: { className?: string }) {
  return (
    <p aria-hidden className={`pointer-events-none select-none ${className}`}>
      <span className="block overflow-hidden pb-[0.02em] leading-[0.8]">
        {baseProfile.wordmark.split("").map((ch, i) => (
          <span key={i} className="anim-letter" style={{ ["--d" as string]: `${260 + i * 70}ms` }}>
            {ch}
          </span>
        ))}
      </span>
    </p>
  );
}

type P = Site["profile"];

function Actions({ profile }: { profile: P }) {
  const t = useTranslations("hero");
  const { links, cv } = profile;
  const social = "inline-flex size-12 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white";
  return (
    <div className="anim-rise flex flex-wrap items-center gap-2.5" style={{ ["--d" as string]: "620ms" }}>
      <a href="#projects" className="inline-flex h-12 items-center gap-2 rounded-full bg-ink pr-5 pl-6 text-[15px] font-medium text-white transition-colors hover:bg-accent">
        {t("explore")} <ArrowDown size={17} />
      </a>
      {cv.url ? (
        <a href={cv.url} target="_blank" rel="noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full border border-ink px-5 text-[15px] font-medium text-ink transition-colors hover:bg-ink hover:text-white">
          <Doc size={17} /> {t("viewCv")}
        </a>
      ) : (
        DEV && (
          <span title="Set profile.cv.url in content/profile.ts" className="inline-flex h-12 items-center rounded-full border border-dashed border-accent px-4 font-mono text-[11px] text-accent">
            {t("cvPending")}
          </span>
        )
      )}
      <a href={links.github} target="_blank" rel="noreferrer" aria-label={t("github")} className={social}>
        <GitHub />
      </a>
      <a href={links.linkedin} target="_blank" rel="noreferrer" aria-label={t("linkedin")} className={social}>
        <LinkedIn />
      </a>
      {links.instagram && (
        <a href={links.instagram} target="_blank" rel="noreferrer" aria-label={t("instagram")} className={social}>
          <Instagram />
        </a>
      )}
    </div>
  );
}

/** "Hi, I am / Erenza. / title" — the name is the page's real heading. */
function Intro({ profile }: { profile: P }) {
  const name = profile.name.split("");
  return (
    <div className="max-w-[460px]">
      <h1 id="hero-title">
        <span className="anim-rise block font-mono text-[13px] font-normal tracking-[0.06em] text-muted uppercase" style={{ ["--d" as string]: "120ms" }}>
          {profile.greeting}
        </span>
        <span className="mt-3 block overflow-hidden pt-[0.06em] pb-[0.12em] text-[clamp(3.75rem,17vw,6rem)] leading-[0.86] whitespace-nowrap lg:text-[clamp(4.5rem,7.2vw,6.75rem)] font-semibold tracking-[-0.055em] text-ink">
          <span className="sr-only">{profile.name}</span>
          <span aria-hidden>
            {name.map((ch, i) => (
              <span key={i} className="anim-letter" style={{ ["--d" as string]: `${180 + i * 55}ms` }}>
                {ch}
              </span>
            ))}
            <span className="anim-letter text-accent" style={{ ["--d" as string]: `${180 + name.length * 55 + 80}ms` }}>
              .
            </span>
          </span>
        </span>
      </h1>
      <p className="anim-rise mt-4 text-[22px] leading-[1.15] font-medium tracking-[-0.02em] text-ink/85 xl:text-[26px]" style={{ ["--d" as string]: "460ms" }}>
        {profile.role}
      </p>
      <p className="anim-rise mt-4 max-w-[400px] text-[16px] leading-relaxed text-muted xl:text-[17px]" style={{ ["--d" as string]: "540ms" }}>
        {profile.intro}
      </p>
    </div>
  );
}

function Details({ profile }: { profile: P }) {
  const t = useTranslations("hero");
  const row = "border-t border-line py-3";
  const label = "font-mono text-[11px] tracking-[0.06em] text-muted uppercase";
  return (
    <dl className="anim-rise w-[250px] text-[14px] leading-snug text-ink xl:w-[270px]" style={{ ["--d" as string]: "460ms" }}>
      <div className={row}>
        <dt className={label}>{t("exploring")}</dt>
        <dd className="mt-2">
          <ul className="space-y-1">
            {profile.exploring.map((x, i) => (
              <li key={x} className="flex gap-2">
                <span className="tabular font-mono text-[11px] leading-5 text-accent">0{i + 1}</span>
                {x}
              </li>
            ))}
          </ul>
        </dd>
      </div>
      <div className={row}>
        <dt className={label}>{t("basedIn")}</dt>
        <dd className="mt-1">
          {profile.basedIn} <span className="text-muted">· {t("from", { place: profile.origin })}</span>
        </dd>
      </div>
      <div className={row}>
        <dt className={label}>{t("studying")}</dt>
        <dd className="mt-1">
          {profile.study.school}
          <span className="block text-muted">
            {profile.study.program}, {profile.study.years}
          </span>
        </dd>
      </div>
      <div className={`${row} border-b`}>
        <dt className={label}>{t("speaks")}</dt>
        <dd className="mt-1">{profile.languages.join(" · ")}</dd>
      </div>
    </dl>
  );
}

const WORDMARK_TYPE = "font-sans font-bold tracking-[-0.055em] text-[var(--wordmark,#171717)] text-center whitespace-nowrap";

export default function Hero({ site }: { site: Site }) {
  const profile = site.profile;
  const t = useTranslations("hero");
  return (
    <section id="home" aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-canvas pt-[var(--header-h)]">

      {/* One character instance; the grid moves it between the stacked (mobile)
          and three-column (desktop) layouts. */}
      <div className="hero-grid relative mx-auto max-w-[1440px]">
        <div className="z-20 [grid-area:intro]">
          <Intro profile={profile} />
        </div>
        <div className="z-20 [grid-area:actions]">
          <Actions profile={profile} />
        </div>
        <div className="relative z-10 self-end [grid-area:char]">
          <div className="anim-fade hero-character relative z-10 mx-auto w-[min(82vw,440px)] lg:w-full" style={{ ["--d" as string]: "150ms" }}>
            <HeroCharacter alt={t("characterAlt")} />
          </div>
          {/* mobile / tablet: the decorative name sits behind the character's lower half */}
          <Wordmark className={`absolute inset-x-[-1.25rem] bottom-[19%] z-0 text-[clamp(4.5rem,24vw,11rem)] sm:inset-x-[-2rem] lg:hidden ${WORDMARK_TYPE}`} />
        </div>
        <div className="z-20 hidden self-start [grid-area:details] sm:block lg:justify-self-end">
          <Details profile={profile} />
        </div>
        {/* desktop: signature name across the hero, lifted off the viewport edge */}
        <Wordmark className={`absolute inset-x-0 bottom-[clamp(0.75rem,2.6vh,2rem)] z-0 hidden text-[clamp(7rem,16.5vw,17.5rem)] lg:block ${WORDMARK_TYPE}`} />
      </div>
    </section>
  );
}
