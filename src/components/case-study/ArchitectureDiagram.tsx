import type { Block } from "@content/types";
import { layoutDiagram } from "@/lib/diagram/layout";
import ArchitectureView from "./ArchitectureView";

/**
 * ArchitectureDiagram — laid out on the server with ELK (see lib/diagram/layout.ts)
 * and rendered by an interactive client view.
 */
export default async function ArchitectureDiagram(b: Extract<Block, { type: "architecture" }>) {
  const layout = await layoutDiagram(b.layers, b.nodes, b.edges, b.direction ?? "right");
  return <ArchitectureView title={b.title} layout={layout} caption={b.caption} dashedLegend={b.dashedLegend} />;
}
