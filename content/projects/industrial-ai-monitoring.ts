import { img } from "../assets";
import type { Project } from "../types";

export const industrialAi: Project = {
  slug: "industrial-ai-monitoring",
  index: "10",
  title: "Thermal Safety Monitoring",
  subtitle: "Early-stage design of an AI-assisted thermal-camera monitoring system",
  summary: "Internship planning work: a timestamped thermal-data pipeline with proposed ROI detection, normal-pattern anomaly detection, risk scoring and alerts.",
  categories: ["computer-vision", "data-science"],
  status: "proposed-design",
  tone: "bronze",
  period: "Jul – Aug 2026",
  role: "Automation Engineering Intern",
  type: "Internship — Suman Co., Ltd. (Cheonan City Youth Internship Program)",
  stack: ["Thermal imaging data", "Anomaly detection (proposed)", "System design"],
  links: [],
  cover: img("/assets/projects/industrial-ai/flow-original.webp", "Planning flow diagram from data collection to monitoring and alerts"),
  completeness: "draft",
  sections: [
    {
      id: "overview",
      blocks: [
        {
          type: "prose",
          lead: true,
          paragraphs: [
            "*“Can we find danger first, without someone watching the screen all the time?”* That question started my part of the internship: the early design of an automatic safety monitoring system using thermal cameras.",
          ],
        },
        {
          type: "callout",
          tone: "privacy",
          title: "Confidentiality",
          body: "This summary is reconstructed from the planning I was responsible for. Company-internal specifications and sensitive information are excluded. The components below were **proposed**, not implemented by me.",
        },
      ],
    },
    {
      id: "role",
      blocks: [
        {
          type: "list",
          items: [
            "Analysed the test environment and the existing manual monitoring workflow",
            "Reviewed how thermal data could be collected and used",
            "Designed the flow from abnormal-temperature detection to monitoring and alerts",
            "Adjusted the prototype direction with field engineers for real-world feasibility",
            "Delivered an introductory seminar for employees on data-to-AI modelling and industrial AI",
          ],
        },
      ],
    },
    {
      id: "system-design",
      blocks: [
        {
          type: "architecture",
          title: "Proposed monitoring system",
          direction: "down",
          layers: [
            { id: "capture", label: "Capture" },
            { id: "data", label: "Data" },
            { id: "analysis", label: "Analysis (proposed)" },
            { id: "action", label: "Monitoring (proposed)" },
          ],
          nodes: [
            { id: "cam", label: "Thermal camera", detail: "test environment", layer: "capture", kind: "device", description: "Records the test object during a test run." },
            { id: "store", label: "Thermal data store", detail: "frames + timestamps", layer: "data", kind: "database", description: "Thermal data organised around timestamps, so every reading can be traced back to a moment in the test." },
            { id: "prep", label: "Preprocessing", detail: "frame split · temperature extraction", layer: "data", kind: "process", description: "Splits recordings into frames and extracts temperature values in a form a model can use." },
            { id: "roi", label: "ROI detection", detail: "proposed", layer: "analysis", kind: "ai", description: "Locates the test object automatically, instead of drawing the region of interest by hand for every run." },
            { id: "anom", label: "Anomaly detection", detail: "normal-pattern model · proposed", layer: "analysis", kind: "ai", description: "Learns what normal temperature behaviour looks like, because examples of real failures are scarce." },
            { id: "risk", label: "Risk assessment", detail: "normal · caution · abnormal", layer: "analysis", kind: "process", description: "Turns the anomaly score into three states that people can act on." },
            { id: "dash", label: "Dashboard", detail: "proposed", layer: "action", kind: "frontend", description: "Live view of every monitored test, so engineers do not have to watch each screen." },
            { id: "alert", label: "Alerts", detail: "proposed", layer: "action", kind: "external", description: "Notifies engineers when a test moves into the caution or abnormal state." },
          ],
          edges: [
            { from: "cam", to: "store" },
            { from: "store", to: "prep" },
            { from: "prep", to: "roi" },
            { from: "roi", to: "anom", label: "object temperatures" },
            { from: "anom", to: "risk", label: "anomaly score" },
            { from: "risk", to: "dash" },
            { from: "risk", to: "alert" },
          ],
          caption: "The goal: engineers find out about a dangerous temperature trend from an alert, not by watching a screen.",
        },
      ],
    },
  ],
};
