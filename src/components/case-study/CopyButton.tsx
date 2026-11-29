"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Check, Copy } from "@/components/ui/icons";

export default function CopyButton({ text }: { text: string }) {
  const t = useTranslations("case");
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1600);
        } catch {
          /* clipboard unavailable */
        }
      }}
      className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[11px] text-muted hover:bg-white hover:text-ink"
    >
      {done ? <Check size={13} /> : <Copy size={13} />}
      {done ? t("copied") : t("copy")}
      <span className="sr-only" aria-live="polite">{done ? t("copiedSr") : ""}</span>
    </button>
  );
}
