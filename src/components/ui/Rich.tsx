import { Fragment, type ReactNode } from "react";

/**
 * Renders content strings with a tiny, safe subset of Markdown:
 * **bold**, *italic*, `code` and [label](https://url). No HTML is ever injected.
 */
const TOKEN = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;

export function rich(text: string): ReactNode {
  const parts = text.split(TOKEN).filter(Boolean);
  return parts.map((p, i) => {
    if (p.startsWith("**")) return <strong key={i} className="font-semibold text-ink">{p.slice(2, -2)}</strong>;
    if (p.startsWith("`")) return <code key={i} className="rounded bg-surface-2 px-1 py-0.5 font-mono text-[0.88em]">{p.slice(1, -1)}</code>;
    if (p.startsWith("[")) {
      const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(p);
      if (m) {
        const external = /^https?:/.test(m[2]);
        return (
          <a key={i} href={m[2]} className="text-accent underline decoration-1 underline-offset-4 hover:decoration-2" {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
            {m[1]}
          </a>
        );
      }
    }
    if (p.startsWith("*") && p.endsWith("*") && p.length > 2) return <em key={i}>{p.slice(1, -1)}</em>;
    return <Fragment key={i}>{p}</Fragment>;
  });
}

export function Rich({ children }: { children: string }) {
  return <>{rich(children)}</>;
}
