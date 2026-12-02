/**
 * Content model for the portfolio.
 *
 * Everything on the site that is *about Erenza* lives in /content as typed data.
 * Components only render it. See docs/AUTHORING.md for how to add or edit content.
 */
/* ------------------------------------------------------------------ images -- */

export interface Img {
  src: string;
  width: number;
  height: number;
  alt: string;
}

/* ---------------------------------------------------------------- projects -- */

export type Category = "ai-llm" | "computer-vision" | "data-science" | "full-stack" | "product-design";

/**
 * Restrained colour palette for folders, categories and the toolkit. Deep, muted
 * tones that sit well on white and keep white text readable — never pastel.
 */
export const TONES = {
  terracotta: "#b95337",
  brick: "#8c3b2c",
  bronze: "#7a5230",
  olive: "#5b6339",
  forest: "#3d5e4e",
  navy: "#2e4466",
  "charcoal-blue": "#33495c",
  slate: "#556575",
  "warm-gray": "#6e645b",
} as const;
export type Tone = keyof typeof TONES;

export const CATEGORY_TONES: Record<Category, Tone> = {
  "ai-llm": "terracotta",
  "computer-vision": "charcoal-blue",
  "data-science": "olive",
  "full-stack": "navy",
  "product-design": "brick",
};

export const CATEGORY_LABELS: Record<Category, string> = {
  "ai-llm": "AI & LLM",
  "computer-vision": "Computer Vision",
  "data-science": "Data Science",
  "full-stack": "Full Stack",
  "product-design": "Product & Design",
};

/**
 * What kind of thing this is, so readers never mistake a proposal for a shipped
 * product. Shown on every folder and case-study cover.
 */
export type ProjectStatus =
  | "live" //               deployed and publicly reachable
  | "in-development" //     actively being built; parts work
  | "academic" //           completed course / academic project
  | "competition" //        completed competition entry
  | "prototype" //          working prototype, not a product
  | "personal" //           self-directed project
  | "proposed-design"; //   designed / proposed, not implemented by me

export const STATUS_LABELS: Record<ProjectStatus, string> = {
  live: "Live",
  "in-development": "In development",
  academic: "Academic project",
  competition: "Competition",
  prototype: "Prototype",
  personal: "Personal project",
  "proposed-design": "Proposed design",
};

export type LinkKind = "live" | "github" | "demo" | "docs" | "report";

export interface ProjectLink {
  kind: LinkKind;
  label: string;
  href: string; // verified, real URL only — never "#"
}

export interface Metric {
  label: string; //   correct metric name, e.g. "ROC-AUC"
  value: string; //   formatted value incl. units, e.g. "0.8315" or "91.82%"
  context: string; // what it was measured on, e.g. "UCF-Crime test split"
  note?: string;
}

/* -------------------------------------------------------------- case study -- */

export type SectionId =
  | "overview"
  | "problem"
  | "role"
  | "system-design"
  | "implementation"
  | "features"
  | "experiments"
  | "results"
  | "challenges"
  | "future-work"
  | "reflection"
  | "motivation"
  | "data"
  | "design"
  | "exploration"
  | "insights"
  | "learned";

export const SECTION_TITLES: Record<SectionId, string> = {
  overview: "Overview",
  problem: "Problem",
  role: "My role",
  "system-design": "System design",
  implementation: "Implementation",
  features: "Features",
  experiments: "Experiments",
  results: "Results",
  challenges: "Challenges",
  "future-work": "Future work",
  reflection: "Reflection",
  motivation: "Motivation",
  data: "Data & methodology",
  design: "Dashboard design",
  exploration: "Visual exploration",
  insights: "Key insights",
  learned: "What I learned",
};

/** Paragraph text supports **bold**, *italic*, `code` and [links](https://…). */
export type Rich = string;

export interface Annotation {
  /** Box on the image, in percent of its width/height. */
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  body: Rich;
}

/** What a diagram component is — drives its colour and the legend. */
export type NodeKind = "user" | "frontend" | "backend" | "database" | "ai" | "automation" | "external" | "device" | "process";

export interface DiagramNode {
  id: string;
  label: string;
  detail?: string; // short sub-label under the node (tech, host, role)
  layer: string; //   id of the layer (column/group) it belongs to
  kind?: NodeKind;
  description?: Rich; // purpose and responsibilities, shown when the node is selected
}

export interface DiagramLayer {
  id: string;
  label: string;
}

export interface DiagramEdge {
  from: string;
  to: string;
  label?: string;
  dashed?: boolean;
}

export type Block =
  | { type: "prose"; paragraphs: Rich[]; lead?: boolean }
  | { type: "list"; items: Rich[]; ordered?: boolean; title?: string }
  | { type: "metrics"; items: Metric[]; source?: string }
  | { type: "callout"; tone: "note" | "status" | "privacy" | "question"; title?: string; body: Rich }
  | { type: "browser"; image: Img; url?: string; caption?: Rich }
  | { type: "device"; images: Img[]; caption?: Rich }
  | { type: "annotated"; image: Img; annotations: Annotation[]; caption?: Rich; frame?: "browser" | "none"; url?: string }
  | { type: "zoom"; image: Img; regions: (Annotation & { zoom?: number })[]; caption?: Rich }
  | { type: "gallery"; images: (Img & { caption?: Rich })[] }
  | { type: "figure"; image: Img; caption?: Rich; size?: "full" | "wide" | "narrow" }
  | { type: "figures"; images: (Img & { caption?: Rich })[]; columns?: 2 | 3 }
  | {
      type: "architecture";
      title?: string;
      /** "right" (default): layers as columns. "down": layers as rows — better for long chains. */
      direction?: "right" | "down";
      layers: DiagramLayer[];
      nodes: DiagramNode[];
      /** Edges in their real data-flow direction (from → to). */
      edges: DiagramEdge[];
      /** Legend text for dashed edges (default: "Scheduled / polling"). */
      dashedLegend?: string;
      caption?: Rich;
    }
  | { type: "pipeline"; steps: { title: string; detail?: string; body: Rich }[]; caption?: Rich }
  | {
      type: "comparison";
      title: string;
      /** Header of the first column (default: "Model"). */
      rowLabel?: string;
      /** Each column is one verified metric; rows are models. */
      columns: { key: string; label: string; better: "higher" | "lower"; unit?: string; format?: "pct" | "fixed2" | "fixed3" | "fixed4" }[];
      rows: { model: string; detail?: string; values: Record<string, number>; highlight?: boolean; note?: string }[];
      chartKey?: string; // column to draw as bars
      caption?: Rich;
    }
  | { type: "code"; filename: string; language: string; code: string; caption?: Rich; source?: string }
  | {
      type: "features";
      items: {
        title: string;
        kicker?: string; // small label above the title, e.g. "01 — Nationality ranking"
        body: Rich;
        image?: Img;
        question?: Rich; // the analytical question this view answers
        points?: Rich[];
      }[];
    }
  | {
      type: "roadmap";
      /** Proposed work only — rendered with a "proposed" label. No dates or percentages. */
      stages: {
        title: string;
        focus: string[]; // short tags for the stage
        priorities: { number: string; title: string; why: Rich; items: Rich[]; flow?: string[] }[];
      }[];
      caption?: Rich;
    }
  | {
      type: "decision";
      title: string;
      problem: Rich;
      constraints?: Rich[];
      alternatives?: Rich[];
      decision: Rich;
      result?: Rich;
      improve?: Rich;
    }
  | { type: "reflection"; learned: Rich[]; next?: Rich };

export interface CaseSection {
  id: SectionId;
  /** Optional override of the default section title. */
  title?: string;
  blocks: Block[];
}

/** What a project folder needs — the homepage sends only this to the browser. */
export type ProjectCard = Pick<
  Project,
  "slug" | "index" | "title" | "subtitle" | "categories" | "status" | "featured" | "tone" | "highlight" | "type" | "cover" | "preview" | "mascot"
>;

export interface Project {
  slug: string;
  index: string; // "01", "02", …
  title: string;
  subtitle: string;
  summary: Rich; // one or two sentences for folders and metadata
  categories: Category[];
  status: ProjectStatus;
  featured?: boolean;
  /** Folder colour (see TONES). */
  tone: Tone;
  /** One verified number shown on the folder, e.g. { label: "ROC-AUC", value: "0.8315" }. */
  highlight?: { label: string; value: string };
  period?: string;
  role: string;
  team?: string;
  type: string; // e.g. "Capstone project", "Course project"
  stack: string[];
  links: ProjectLink[];
  cover: Img;
  /** Small image that peeks out of the folder. Defaults to the cover. */
  preview?: Img;
  /** Optional transparent character that lives inside the folder (idle motion, pops up on hover). */
  mascot?: Img;
  /** Content completeness — drives the handoff checklist, never shown publicly. */
  completeness: "draft" | "core" | "complete";
  sections: CaseSection[];
}
