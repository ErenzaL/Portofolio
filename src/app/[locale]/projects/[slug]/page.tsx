import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { projects as baseProjects } from "@content/projects";
import CaseStudy from "@/components/case-study/CaseStudy";
import LocaleStateRestore from "@/components/site/LocaleStateRestore";
import { ArrowLeft } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";
import { LOCALES, type Locale } from "@/i18n/routing";
import { getProject, getProjects } from "@/lib/i18n/content";
import { localeAlternates, ogLocale } from "@/lib/i18n/seo";

type Params = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => baseProjects.map((p) => ({ locale, slug: p.slug })));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  const p = await getProject(locale, slug);
  if (!p) return {};
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    title: t("projectTitle", { title: p.title }),
    description: p.subtitle,
    alternates: localeAlternates(locale, `/projects/${slug}`),
    openGraph: {
      title: p.title,
      description: p.subtitle,
      url: `/${locale}/projects/${slug}`,
      images: [{ url: p.cover.src, width: p.cover.width, height: p.cover.height, alt: p.cover.alt }],
      ...ogLocale(locale),
    },
  };
}

/** Direct URL / refresh: the same case study as a standalone page. */
export default async function ProjectPage({ params }: Params) {
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  setRequestLocale(locale);
  const all = await getProjects(locale);
  const project = all.find((p) => p.slug === slug);
  if (!project) notFound();
  const t = await getTranslations({ locale, namespace: "case" });
  const next = all[(all.indexOf(project) + 1) % all.length];
  return (
    <main id="main" className="pt-[var(--header-h)]">
      <div className="mx-auto max-w-[1320px] px-5 pt-6 md:px-8">
        <Link href="/#projects" className="inline-flex items-center gap-2 font-mono text-[12px] text-muted hover:text-ink">
          <ArrowLeft size={15} /> {t("allProjects")}
        </Link>
      </div>
      <CaseStudy project={project} variant="page" />
      <div className="border-t border-line">
        <Link href={`/projects/${next.slug}`} className="group mx-auto flex max-w-[1320px] items-baseline justify-between gap-6 px-5 py-14 md:px-8">
          <span className="font-mono text-[12px] text-muted uppercase">{t("nextProject")}</span>
          <span className="text-right text-[clamp(1.75rem,4vw,3.5rem)] leading-none font-semibold tracking-[-0.04em] text-ink group-hover:text-accent">
            {next.title} →
          </span>
        </Link>
      </div>
      <LocaleStateRestore />
    </main>
  );
}
