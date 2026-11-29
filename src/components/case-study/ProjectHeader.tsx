import { useTranslations } from "next-intl";
import { type LinkKind, type Project } from "@content/types";
import { ArrowUpRight, Doc, GitHub, Globe, Play } from "@/components/ui/icons";
import { rich } from "@/components/ui/Rich";
import { BrowserFrame, Figure } from "./frames";

const LINK_ICON: Record<LinkKind, typeof Globe> = { live: Globe, github: GitHub, demo: Play, docs: Doc, report: Doc };

/** ProjectCover — title, subtitle, index, status, categories and the cover image. */
export function ProjectCover({ project }: { project: Project }) {
  const t = useTranslations();
  const webUrl = project.links.find((l) => l.kind === "live" || l.kind === "demo")?.href;
  return (
    <header className="pb-10">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[11px] tracking-[0.05em] text-muted uppercase">
        <span className="tabular text-accent">{t("case.project", { index: project.index })}</span>
        <span aria-hidden>·</span>
        <span className="inline-flex items-center gap-1.5">
          <span className={`size-1.5 rounded-full ${project.status === "live" || project.status === "in-development" ? "bg-accent" : "bg-muted/50"}`} />
          {t(`status.${project.status}`)}
        </span>
        <span aria-hidden>·</span>
        <span>{project.categories.map((c) => t(`categories.${c}`)).join(" / ")}</span>
      </div>
      <h1 className="mt-5 max-w-[15ch] text-[clamp(2.5rem,6vw,5rem)] leading-[0.95] font-semibold tracking-[-0.045em] text-ink">{project.title}</h1>
      <p className="mt-5 max-w-[640px] text-[20px] leading-snug text-ink/80 md:text-[22px]">{project.subtitle}</p>
      <div className="mt-10">
        {/* Browser chrome only for real web apps; native apps and graphics keep their own framing. */}
        {webUrl ? <BrowserFrame image={project.cover} url={webUrl} priority /> : <Figure image={project.cover} size="full" priority />}
      </div>
    </header>
  );
}

/** ProjectMetadata — role, team, period, type, stack, status. Only rows that exist are shown. */
export function ProjectMetadata({ project }: { project: Project }) {
  const t = useTranslations();
  const rows: [string, React.ReactNode][] = [
    [t("case.role"), project.role],
    ...(project.team ? [[t("case.team"), project.team] as [string, string]] : []),
    ...(project.period ? [[t("case.duration"), project.period] as [string, string]] : []),
    [t("case.type"), project.type],
    [t("case.status"), t(`status.${project.status}`)],
  ];
  return (
    <section aria-label={t("case.details")} className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-[1fr_1.4fr]">
      <dl className="grid grid-cols-1 gap-px bg-line sm:grid-cols-2">
        {rows.map(([k, v]) => (
          <div key={k} className="bg-white p-5">
            <dt className="font-mono text-[11px] tracking-[0.05em] text-muted uppercase">{k}</dt>
            <dd className="mt-1.5 text-[15px] leading-snug text-ink">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="bg-white p-5">
        <p className="font-mono text-[11px] tracking-[0.05em] text-muted uppercase">{t("case.stack")}</p>
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {project.stack.map((s) => (
            <li key={s} className="rounded-full border border-line px-2.5 py-1 font-mono text-[12px] text-ink">
              {s}
            </li>
          ))}
        </ul>
        <p className="mt-5 text-[15px] leading-relaxed text-muted">{rich(project.summary)}</p>
      </div>
    </section>
  );
}

/** ProjectLinks — only verified destinations; renders nothing when there are none. */
export function ProjectLinks({ project }: { project: Project }) {
  if (!project.links.length) return null;
  return (
    <ul className="mt-6 flex flex-wrap gap-2">
      {project.links.map((l) => {
        const Icon = LINK_ICON[l.kind];
        return (
          <li key={l.href}>
            <a
              href={l.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-ink px-4 text-[14px] font-medium text-ink transition-colors hover:bg-ink hover:text-white"
            >
              <Icon size={16} /> {l.label} <ArrowUpRight size={15} />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
