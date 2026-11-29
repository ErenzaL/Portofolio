import { useTranslations } from "next-intl";
import type { Block, Project } from "@content/types";
import AnnotatedScreenshot from "./AnnotatedScreenshot";
import ArchitectureDiagram from "./ArchitectureDiagram";
import { Callout, ChallengeAndDecision, List, MetricStrip, ModelComparison, Prose, Reflection } from "./blocks";
import CodeSnippet from "./CodeSnippet";
import FeatureShowcase from "./FeatureShowcase";
import { BrowserFrame, DeviceFrame, Figure, Figures } from "./frames";
import PipelineStepper from "./PipelineStepper";
import { ProjectCover, ProjectLinks, ProjectMetadata } from "./ProjectHeader";
import Roadmap from "./Roadmap";
import ScreenshotGallery from "./ScreenshotGallery";
import ScreenshotZoom from "./ScreenshotZoom";
import TableOfContents from "./TableOfContents";

function RenderBlock({ block }: { block: Block }) {
  switch (block.type) {
    case "prose":
      return <Prose paragraphs={block.paragraphs} lead={block.lead} />;
    case "list":
      return <List items={block.items} ordered={block.ordered} title={block.title} />;
    case "metrics":
      return <MetricStrip items={block.items} source={block.source} />;
    case "callout":
      return <Callout {...block} />;
    case "browser":
      return <BrowserFrame image={block.image} url={block.url} caption={block.caption} />;
    case "device":
      return <DeviceFrame images={block.images} caption={block.caption} />;
    case "annotated":
      return <AnnotatedScreenshot image={block.image} annotations={block.annotations} caption={block.caption} frame={block.frame} url={block.url} />;
    case "zoom":
      return <ScreenshotZoom image={block.image} regions={block.regions} caption={block.caption} />;
    case "gallery":
      return <ScreenshotGallery images={block.images} />;
    case "figure":
      return <Figure image={block.image} caption={block.caption} size={block.size} />;
    case "figures":
      return <Figures images={block.images} columns={block.columns} />;
    case "architecture":
      return <ArchitectureDiagram {...block} />;
    case "pipeline":
      return <PipelineStepper steps={block.steps} caption={block.caption} />;
    case "comparison":
      return <ModelComparison {...block} />;
    case "code":
      return <CodeSnippet {...block} />;
    case "features":
      return <FeatureShowcase items={block.items} />;
    case "decision":
      return <ChallengeAndDecision {...block} />;
    case "reflection":
      return <Reflection {...block} />;
    case "roadmap":
      return <Roadmap {...block} />;
  }
}

/**
 * The complete case study. Used both inside the project window (modal route)
 * and on the standalone /projects/[slug] page, so both always show the same content.
 */
export default function CaseStudy({ project, variant }: { project: Project; variant: "window" | "page" }) {
  const ts = useTranslations("sections");
  const toc = project.sections.map((s) => ({ id: `cs-${s.id}`, title: s.title ?? ts(s.id) }));
  const scrollId = variant === "window" ? "project-window-scroll" : undefined;

  const article = (
    <article className="mx-auto w-full max-w-[1080px] px-5 pt-8 pb-28 md:px-10 md:pt-14">
      <ProjectCover project={project} />
      <ProjectMetadata project={project} />
      <ProjectLinks project={project} />
      <div className={`sticky z-10 -mx-5 mt-8 border-b border-line bg-white/95 px-5 py-2.5 lg:hidden ${variant === "page" ? "top-[var(--header-h)]" : "top-0"}`}>
        <TableOfContents items={toc} rootId={scrollId} variant="bar" />
      </div>
      {project.sections.map((s, i) => (
        <section key={s.id} id={`cs-${s.id}`} tabIndex={-1} aria-labelledby={`cs-${s.id}-h`} className="scroll-mt-16 pt-16 outline-none md:pt-24 lg:scroll-mt-6">
          <h2 id={`cs-${s.id}-h`} className="mb-8 flex items-baseline gap-4 text-[clamp(1.75rem,3.2vw,2.5rem)] leading-none font-semibold tracking-[-0.03em] text-ink">
            <span className="tabular font-mono text-[13px] font-normal tracking-normal text-accent">{String(i + 1).padStart(2, "0")}</span>
            {s.title ?? ts(s.id)}
          </h2>
          <div className="space-y-10">
            {s.blocks.map((b, k) => (
              <RenderBlock key={k} block={b} />
            ))}
          </div>
        </section>
      ))}
    </article>
  );

  if (variant === "window")
    return (
      <div className="grid h-full min-h-0 grid-cols-1 lg:grid-cols-[230px_minmax(0,1fr)]">
        <aside className="hidden border-r border-line p-6 lg:block">
          <TableOfContents items={toc} rootId={scrollId} />
        </aside>
        <div id={scrollId} className="scroll-quiet min-h-0 overflow-y-auto overscroll-contain">
          {article}
        </div>
      </div>
    );

  return (
    <div className="mx-auto grid max-w-[1320px] grid-cols-1 lg:grid-cols-[230px_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <div className="sticky top-[calc(var(--header-h)+2rem)] p-6">
          <TableOfContents items={toc} />
        </div>
      </aside>
      {article}
    </div>
  );
}
