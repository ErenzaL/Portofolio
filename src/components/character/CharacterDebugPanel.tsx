"use client";

import { useEffect, useRef, useState } from "react";
import type { CharacterDebugInfo } from "./InteractiveCharacter";
import type { CharacterManifest } from "@/lib/character/manifest";

/** Development-only overlay: pose map, current/goal frame and loading stats. */
export default function CharacterDebugPanel({ info }: { info: CharacterDebugInfo }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [m, setM] = useState<CharacterManifest | null>(null);
  useEffect(() => {
    fetch("/character/manifest.json").then((r) => r.json()).then(setM);
  }, []);
  useEffect(() => {
    const c = ref.current;
    if (!c || !m) return;
    const g = c.getContext("2d")!;
    const S = c.width;
    const p = (y: number, q: number) => [S / 2 + y * S * 0.42, S / 2 + q * S * 0.42] as const;
    g.clearRect(0, 0, S, S);
    g.strokeStyle = "#8884";
    g.beginPath();
    m.poses.forEach(([y, q], i) => (i ? g.lineTo(...p(y, q)) : g.moveTo(...p(y, q))));
    g.stroke();
    const dot = (y: number, q: number, col: string, r = 4) => {
      g.fillStyle = col;
      g.beginPath();
      g.arc(...p(y, q), r, 0, 7);
      g.fill();
    };
    dot(...m.poses[info.goal], "#22c55e", 5);
    dot(...m.poses[info.frame], "#3b82f6", 5);
    if (info.target) dot(info.target.yaw, info.target.pitch, "#ef4444", 3);
  }, [info, m]);
  return (
    <aside className="fixed right-3 bottom-3 z-50 w-56 rounded-xl border border-line bg-white/95 p-3 font-mono text-[11px] text-ink shadow-lg">
      <p className="mb-2 text-[10px] text-muted uppercase">Character debug · dev only</p>
      <canvas ref={ref} width={200} height={200} className="mb-2 h-[200px] w-[200px]" aria-label="pose map" />
      <div className="grid grid-cols-2 gap-x-2">
        <span>frame</span><span>{info.frame} → {info.goal}</span>
        <span>blend</span><span>{info.blend.toFixed(2)}</span>
        <span>target</span><span>{info.target ? `${info.target.yaw.toFixed(2)}, ${info.target.pitch.toFixed(2)}` : "rest"}</span>
        <span>tier</span><span>{info.tier}</span>
        <span>loaded</span><span>{info.loaded}/{info.total}</span>
        <span>decoded</span><span>{info.decoded}</span>
        <span>fps</span><span>{info.sleeping ? "idle" : info.fps}</span>
        <span>mode</span><span>{info.mode}</span>
      </div>
    </aside>
  );
}
