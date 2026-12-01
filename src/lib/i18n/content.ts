import { cache } from "react";
import { projects as baseProjects } from "@content/projects";
import { localize, type Dict } from "@content/localize";
import { site as baseSite, type Site } from "@content/site";
import type { Project, ProjectCard } from "@content/types";
import type { Locale } from "@/i18n/routing";

/**
 * Localised content. English is the structure; other locales overlay their
 * reviewed translations from content/i18n/<locale>/<file>.json. Numbers, links,
 * images and diagram wiring always come from the shared English source.
 * Completeness is enforced by `npm run i18n:check` (also run before every build).
 */
const load = cache(async (locale: Locale, file: string): Promise<Dict | undefined> => {
  if (locale === "en") return undefined;
  try {
    return (await import(`../../../content/i18n/${locale}/${file}.json`)).default as Dict;
  } catch {
    return undefined;
  }
});

export const getSite = cache(async (locale: Locale): Promise<Site> => localize(baseSite, await load(locale, "site")));

export const getProjects = cache(async (locale: Locale): Promise<Project[]> =>
  Promise.all(baseProjects.map(async (p) => localize(p, await load(locale, p.slug)))),
);

export async function getProject(locale: Locale, slug: string): Promise<Project | undefined> {
  return (await getProjects(locale)).find((p) => p.slug === slug);
}

export async function getProjectCards(locale: Locale): Promise<ProjectCard[]> {
  return (await getProjects(locale)).map(({ slug, index, title, subtitle, categories, status, featured, tone, highlight, type, cover, preview, mascot }) => ({
    slug,
    index,
    title,
    subtitle,
    categories,
    status,
    featured,
    tone,
    highlight,
    type,
    cover,
    preview,
    mascot,
  }));
}
