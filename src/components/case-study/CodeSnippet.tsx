import { codeToHtml } from "shiki";
import { rich } from "@/components/ui/Rich";
import CopyButton from "./CopyButton";

/** CodeSnippet — highlighted on the server (no client JS except the copy button). */
export default async function CodeSnippet({ filename, language, code, caption, source }: { filename: string; language: string; code: string; caption?: string; source?: string }) {
  const html = await codeToHtml(code, { lang: language, theme: "github-light" });
  return (
    <figure className="max-w-[820px]">
      <div className="overflow-hidden rounded-xl border border-line">
        <div className="flex items-center justify-between border-b border-line bg-surface-2 px-4 py-2">
          <span className="font-mono text-[12px] text-ink">{filename}</span>
          <CopyButton text={code} />
        </div>
        <div className="overflow-x-auto bg-white p-4 font-mono text-[13px] leading-relaxed [&_pre]:!bg-transparent" dangerouslySetInnerHTML={{ __html: html }} />
      </div>
      {(caption || source) && (
        <figcaption className="mt-3 text-[13px] leading-relaxed text-muted">
          {caption && rich(caption)}
        </figcaption>
      )}
    </figure>
  );
}
