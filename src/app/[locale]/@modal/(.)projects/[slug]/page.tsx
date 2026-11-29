import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { projects } from "@content/projects";
import CaseStudy from "@/components/case-study/CaseStudy";
import ProjectWindow from "@/components/projects/ProjectWindow";
import { LOCALES, type Locale } from "@/i18n/routing";
import { getProject } from "@/lib/i18n/content";

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => projects.map((p) => ({ locale, slug: p.slug })));
}

/** Intercepted route: opening a folder shows the case study in a window over the homepage. */
export default async function ProjectModal({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  setRequestLocale(locale);
  const project = await getProject(locale, slug);
  if (!project) notFound();
  return (
    <ProjectWindow slug={project.slug} index={project.index} title={project.title}>
      <CaseStudy project={project} variant="window" />
    </ProjectWindow>
  );
}
