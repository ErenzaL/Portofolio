import type { Category, Project, ProjectCard } from "../types";
import { benext } from "./benext";
import { dully } from "./dully";
import { electricity } from "./electricity-forecasting";
import { har } from "./human-activity-recognition";
import { industrialAi } from "./industrial-ai-monitoring";
import { meogeobojo } from "./meogeobojo";
import { reposture } from "./reposture";
import { schHub } from "./sch-international-student-hub";
import { tableau } from "./tableau-visualization";
import { ucfCrime } from "./ucf-crime";

/** Display order on the homepage. To add a project, create its file and add it here. */
export const projects: Project[] = [schHub, meogeobojo, benext, dully, ucfCrime, reposture, electricity, har, tableau, industrialAi];

export const projectCards: ProjectCard[] = projects.map(({ slug, index, title, subtitle, categories, status, featured, tone, highlight, type, cover, preview, mascot }) => ({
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

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function projectsIn(category: Category | "all"): Project[] {
  return category === "all" ? projects : projects.filter((p) => p.categories.includes(category));
}
