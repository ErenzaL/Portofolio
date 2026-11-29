/**
 * Server-side diagram layout with ELK (layered algorithm, orthogonal routing).
 * Runs at build/render time on the server, so the browser receives plain
 * coordinates and no layout library.
 *
 * - Layers become ELK partitions, so columns (or rows) follow the content's
 *   architectural grouping.
 * - Edge labels are laid out as part of the graph (CENTER placement), which
 *   reserves dedicated space for them: labels cannot overlap nodes or each other.
 * - An edge that flows "backwards" across layers (e.g. a worker polling the API)
 *   is laid out forwards and drawn with its arrowhead at the start, so the
 *   arrow still points in the real data-flow direction.
 */
import ELK from "elkjs/lib/elk.bundled.js";
import type { DiagramEdge, DiagramLayer, DiagramNode, NodeKind } from "@content/types";

export interface LaidNode {
  id: string;
  label: string;
  detail?: string;
  kind: NodeKind;
  layer: string;
  description?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  labelLines: string[];
  detailLines: string[];
}
export interface LaidEdge {
  id: string;
  from: string; // real direction
  to: string;
  d: string; // SVG path
  reversed: boolean; // arrowhead at path start
  dashed: boolean;
  label?: { text: string; x: number; y: number; w: number; h: number };
}
export interface LaidBand {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface DiagramLayout {
  direction: "right" | "down";
  width: number;
  height: number;
  nodes: LaidNode[];
  edges: LaidEdge[];
  bands: LaidBand[];
}

const NODE_W = 164;
const LABEL_CHAR = 7.2; //  ~13.5px semibold sans
const DETAIL_CHAR = 6.35; // ~10.5px mono
const PAD = 12;
const BAND_PAD = 14;
const BAND_HEAD = 22;
const MIN_DOWN_WIDTH = 420;

/** CJK / Hangul glyphs are roughly full-width; Latin is measured per character. */
const WIDE = /[\u1100-\u11ff\u3000-\u9fff\uac00-\ud7a3\uff00-\uffef]/;

/** Approximate rendered width in px. `latin` is the per-character width of Latin text. */
export function textWidth(text: string, latin: number, fontSize: number): number {
  let w = 0;
  for (const ch of text) w += WIDE.test(ch) ? fontSize * 1.0 : latin;
  return w;
}

function wrap(text: string, maxWidth: number, latin: number, fontSize: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  const fits = (s: string) => textWidth(s, latin, fontSize) <= maxWidth;
  for (const w of words) {
    if (!cur) cur = w;
    else if (fits(cur + " " + w)) cur += " " + w;
    else (lines.push(cur), (cur = w));
    // A single word longer than the box (e.g. long Korean compounds) is split by characters.
    while (!fits(cur) && cur.length > 1) {
      let i = cur.length - 1;
      while (i > 1 && !fits(cur.slice(0, i))) i--;
      lines.push(cur.slice(0, i));
      cur = cur.slice(i);
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

export async function layoutDiagram(
  layers: DiagramLayer[],
  nodes: DiagramNode[],
  edges: DiagramEdge[],
  direction: "right" | "down" = "right",
): Promise<DiagramLayout> {
  const elk = new ELK();
  const part = new Map(nodes.map((n) => [n.id, Math.max(0, layers.findIndex((l) => l.id === n.layer))]));
  const inner = NODE_W - PAD * 2;

  const sized = nodes.map((n) => {
    const labelLines = wrap(n.label, inner, LABEL_CHAR, 13.5);
    const detailLines = n.detail ? wrap(n.detail, inner, DETAIL_CHAR, 10.5) : [];
    const h = PAD + 12 + 6 + labelLines.length * 17 + (detailLines.length ? 4 + detailLines.length * 14 : 0) + PAD;
    return { n, labelLines, detailLines, h };
  });

  const graph = {
    id: "root",
    layoutOptions: {
      "elk.algorithm": "layered",
      "elk.direction": direction === "right" ? "RIGHT" : "DOWN",
      "elk.edgeRouting": "ORTHOGONAL",
      "elk.partitioning.activate": "true",
      "elk.spacing.nodeNode": direction === "right" ? "22" : "36",
      "elk.layered.spacing.nodeNodeBetweenLayers": direction === "right" ? "36" : "56",
      "elk.layered.spacing.edgeNodeBetweenLayers": "20",
      "elk.spacing.edgeEdge": "14",
      "elk.layered.spacing.edgeEdgeBetweenLayers": "12",
      "elk.spacing.edgeLabel": "6",
      "elk.edgeLabels.placement": "CENTER",
      "elk.layered.nodePlacement.strategy": "NETWORK_SIMPLEX",
      "elk.layered.crossingMinimization.semiInteractive": "false",
      "elk.padding": `[top=${BAND_PAD + BAND_HEAD + 4},left=${BAND_PAD + 4},bottom=${BAND_PAD + 4},right=${BAND_PAD + 4}]`,
    },
    children: sized.map(({ n, h }) => ({
      id: n.id,
      width: NODE_W,
      height: h,
      layoutOptions: { "elk.partitioning.partition": String(part.get(n.id)) },
    })),
    edges: edges.map((e, i) => {
      const reversed = (part.get(e.from) ?? 0) > (part.get(e.to) ?? 0);
      return {
        id: `e${i}`,
        sources: [reversed ? e.to : e.from],
        targets: [reversed ? e.from : e.to],
        labels: e.label ? [{ text: e.label, width: Math.ceil(textWidth(e.label, 6.35, 10.5)) + 14, height: 18 }] : [],
      };
    }),
  };

  type ElkPoint = { x: number; y: number };
  type ElkOut = {
    width: number;
    height: number;
    children: { id: string; x: number; y: number; width: number; height: number }[];
    edges: {
      id: string;
      sections: { startPoint: ElkPoint; endPoint: ElkPoint; bendPoints?: ElkPoint[] }[];
      labels?: { x: number; y: number; width: number; height: number; text: string }[];
    }[];
  };
  const r = (await elk.layout(graph)) as unknown as ElkOut;
  const pos = new Map(r.children.map((c) => [c.id, c]));

  const laidNodes: LaidNode[] = sized.map(({ n, labelLines, detailLines }) => {
    const c = pos.get(n.id)!;
    return {
      id: n.id,
      label: n.label,
      detail: n.detail,
      kind: n.kind ?? "process",
      layer: n.layer,
      description: n.description,
      x: c.x,
      y: c.y,
      w: c.width,
      h: c.height,
      labelLines,
      detailLines,
    };
  });

  const laidEdges: LaidEdge[] = r.edges.map((e, i) => {
    const src = edges[i];
    const sec = e.sections[0];
    const pts = [sec.startPoint, ...(sec.bendPoints ?? []), sec.endPoint];
    // Rounded orthogonal corners.
    let d = `M${pts[0].x},${pts[0].y}`;
    for (let k = 1; k < pts.length - 1; k++) {
      const p = pts[k - 1], q = pts[k], s = pts[k + 1];
      const r1 = Math.min(8, Math.hypot(q.x - p.x, q.y - p.y) / 2, Math.hypot(s.x - q.x, s.y - q.y) / 2);
      const ax = q.x - Math.sign(q.x - p.x) * r1, ay = q.y - Math.sign(q.y - p.y) * r1;
      const bx = q.x + Math.sign(s.x - q.x) * r1, by = q.y + Math.sign(s.y - q.y) * r1;
      d += ` L${ax},${ay} Q${q.x},${q.y} ${bx},${by}`;
    }
    d += ` L${pts[pts.length - 1].x},${pts[pts.length - 1].y}`;
    const lab = e.labels?.[0];
    return {
      id: e.id,
      from: src.from,
      to: src.to,
      d,
      reversed: (part.get(src.from) ?? 0) > (part.get(src.to) ?? 0),
      dashed: !!src.dashed,
      label: lab && src.label ? { text: src.label, x: lab.x, y: lab.y, w: lab.width, h: lab.height } : undefined,
    };
  });

  // "down" diagrams are drawn as full-width horizontal lanes: centre the graph in
  // a minimum width so the lanes use the whole content column.
  let width = Math.ceil(r.width);
  if (direction === "down" && width < MIN_DOWN_WIDTH) {
    const dx = (MIN_DOWN_WIDTH - width) / 2;
    width = MIN_DOWN_WIDTH;
    for (const n of laidNodes) n.x += dx;
    for (const e of laidEdges) {
      e.d = e.d.replace(/([ML]|Q|\s)(-?[\d.]+),(-?[\d.]+)/g, (_m, c, x, y) => `${c}${(+x + dx).toFixed(1)},${y}`);
      if (e.label) e.label.x += dx;
    }
  }

  // Layer bands: the bounding box of each layer's nodes (full-width lanes when "down").
  const bands: LaidBand[] = layers
    .map((L) => {
      const ns = laidNodes.filter((n) => n.layer === L.id);
      if (!ns.length) return null;
      const x0 = Math.min(...ns.map((n) => n.x)) - BAND_PAD;
      const y0 = Math.min(...ns.map((n) => n.y)) - BAND_PAD - BAND_HEAD;
      const x1 = Math.max(...ns.map((n) => n.x + n.w)) + BAND_PAD;
      const y1 = Math.max(...ns.map((n) => n.y + n.h)) + BAND_PAD;
      if (direction === "down") return { id: L.id, label: L.label, x: BAND_PAD, y: y0, w: width - BAND_PAD * 2, h: y1 - y0 };
      return { id: L.id, label: L.label, x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    })
    .filter(Boolean) as LaidBand[];

  return { direction, width, height: Math.ceil(r.height), nodes: laidNodes, edges: laidEdges, bands };
}
