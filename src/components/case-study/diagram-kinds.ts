import { TONES, type NodeKind } from "@content/types";

/** Colour per component kind (labels: messages diagram.kinds). Deep tones from the site palette, used as tints. */
export const KIND_STYLE: Record<NodeKind, { label: string; color: string; dashed?: boolean }> = {
  user: { label: "User", color: "#737373" },
  frontend: { label: "Frontend", color: TONES.navy },
  backend: { label: "Backend", color: TONES["charcoal-blue"] },
  database: { label: "Database", color: TONES.olive },
  ai: { label: "AI model", color: TONES.terracotta },
  automation: { label: "Automation", color: TONES.bronze },
  external: { label: "External", color: TONES.slate, dashed: true },
  device: { label: "Device", color: TONES.forest },
  process: { label: "Processing", color: TONES["warm-gray"] },
};

export const tint = (hex: string, pct: number) => `color-mix(in oklab, ${hex} ${pct}%, white)`;
