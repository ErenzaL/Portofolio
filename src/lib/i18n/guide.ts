import type { Category, ProjectStatus } from "@content/types";
import type { Locale } from "@/i18n/routing";
import { getProjectCards, getSite } from "./content";

/**
 * Everything the portfolio guide may say, taken from the same verified,
 * localised content the pages render. The guide never generates text.
 */
export interface GuideProject {
  slug: string;
  index: string;
  title: string;
  subtitle: string;
  status: ProjectStatus;
  categories: Category[];
}

export interface GuideData {
  role: string;
  intro: string;
  school: string;
  program: string;
  years: string;
  origin: string;
  basedIn: string;
  languages: string[];
  gpa: string;
  deans: number;
  projects: GuideProject[];
  skills: { group: string; count: number }[];
  topTools: string[];
  experience: { role: string; org: string; period: string }[];
  cv: string | null;
  email: string;
  links: { github: string; linkedin: string; instagram: string | null };
}

export async function getGuideData(locale: Locale): Promise<GuideData> {
  const [site, cards] = await Promise.all([getSite(locale), getProjectCards(locale)]);
  const p = site.profile;
  const tools = site.skills.flatMap((g) => g.items);
  return {
    role: p.role,
    intro: p.intro,
    school: p.study.school,
    program: p.study.program,
    years: p.study.years,
    origin: p.origin,
    basedIn: p.basedIn,
    languages: [...p.languages],
    gpa: `${site.education.gpa.value} / ${site.education.gpa.scale}`,
    deans: site.education.deansList.length,
    projects: cards.map(({ slug, index, title, subtitle, status, categories }) => ({ slug, index, title, subtitle, status, categories })),
    skills: site.skills.map((g) => ({ group: g.group, count: g.items.length })),
    topTools: [...tools].sort((a, b) => b.projects.length - a.projects.length).slice(0, 6).map((s) => s.label),
    experience: site.experience.filter((e) => e.kind === "work").map((e) => ({ role: e.role, org: e.org, period: e.period })),
    cv: p.cv.url,
    email: p.links.email,
    links: { github: p.links.github, linkedin: p.links.linkedin, instagram: p.links.instagram },
  };
}
