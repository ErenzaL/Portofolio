/**
 * Content localisation.
 *
 * English content in /content is the single source of structure, numbers, links,
 * image paths and diagram wiring. Every human-readable string in it has a stable
 * *path*; Indonesian and Korean files map those paths to translated strings.
 *
 *   collectText(project)  -> { "sections/overview/blocks/0/paragraphs/0": "…", … }
 *   localize(project, dict) -> the same object with translated strings
 *
 * Paths use ids where the data has them (sections, diagram nodes and layers,
 * edges as "from>to"), so reordering blocks inside a section is the only edit
 * that needs a translation update.
 */

/** Keys whose string values are data, never prose. */
const DATA_KEYS = new Set([
  "slug", "index", "src", "href", "id", "from", "to", "layer", "kind", "tone", "status",
  "categories", "value", "values", "code", "language", "stack", "chartKey", "key", "format", "better",
  "direction", "number", "url", "completeness", "email", "github", "linkedin",
  "instagram", "cv", "name", "wordmark", "projects", "scale", "project", "frame", "size",
]);

/** `type` is prose on a project ("Capstone project") but a discriminator on blocks. */
const BLOCK_TYPES = new Set([
  "prose", "list", "metrics", "callout", "browser", "device", "annotated", "zoom", "gallery", "figure",
  "figures", "architecture", "pipeline", "comparison", "code", "features", "decision", "reflection", "roadmap",
]);

const hasLetters = (s: string) => /\p{L}/u.test(s);

type Json = unknown;

function segment(el: Json, i: number): string {
  if (el && typeof el === "object" && !Array.isArray(el)) {
    const o = el as Record<string, unknown>;
    if (typeof o.id === "string") return o.id;
    if (typeof o.slug === "string") return o.slug;
    if (typeof o.from === "string" && typeof o.to === "string") return `${o.from}>${o.to}`;
  }
  return String(i);
}

function isProseKey(key: string, value: string) {
  if (DATA_KEYS.has(key)) return false;
  if (key === "type" && BLOCK_TYPES.has(value)) return false;
  return hasLetters(value);
}

function walk(node: Json, path: string, key: string, visit: (path: string, value: string) => string | undefined, src?: (path: string) => string | undefined): Json {
  if (typeof node === "string") {
    // Image paths are data, but a locale may point to a real localised screenshot.
    if (key === "src") return src?.(path) ?? node;
    if (!isProseKey(key, node)) return node;
    return visit(path, node) ?? node;
  }
  if (Array.isArray(node)) {
    if (DATA_KEYS.has(key)) return node;
    return node.map((el, i) => walk(el, `${path}/${segment(el, i)}`, key, visit, src));
  }
  if (node && typeof node === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(node))
      out[k] = DATA_KEYS.has(k) && !(k === "src" && src) ? v : walk(v, path ? `${path}/${k}` : k, k, visit, src);
    return out;
  }
  return node;
}

export type Dict = Record<string, string>;

/** All translatable strings of `obj`, keyed by path. */
export function collectText(obj: Json): Dict {
  const out: Dict = {};
  walk(obj, "", "", (p, v) => {
    out[p] = v;
    return undefined;
  });
  return out;
}

/** A copy of `obj` with every translatable string replaced from `dict` (English kept where missing). */
export function localize<T>(obj: T, dict: Dict | undefined): T {
  if (!dict) return obj;
  return walk(obj, "", "", (p) => dict[p], (p) => dict[p]) as T;
}
