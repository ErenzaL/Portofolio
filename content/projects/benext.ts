import { img } from "../assets";
import type { Project } from "../types";

export const benext: Project = {
  slug: "benext",
  index: "03",
  title: "BeNext",
  subtitle: "A skills-based hiring concept connecting international talent with Korean employers",
  summary: "Team-led design-thinking project that won first place among eight teams: hiring built on employer-defined competencies, simulated work tasks and evidence reports.",
  categories: ["product-design"],
  status: "competition",
  tone: "brick",
  highlight: { label: "Place, of 8 teams", value: "#1" },
  period: "Nov 2026",
  role: "Team leader",
  team: "Six members from six countries",
  type: "Daewoong Foundation Global Scholarship Program — Design Thinking",
  stack: ["Design thinking", "Persona analysis", "Requirements prioritisation", "Prototyping"],
  links: [{ kind: "demo", label: "Prototype", href: "https://benexthiringsystem.netlify.app" }],
  cover: img("/assets/projects/benext/desktop.webp", "BeNext prototype: step 1, choosing required competencies and creating a hiring task"),
  completeness: "draft",
  sections: [
    {
      id: "overview",
      blocks: [
        {
          type: "prose",
          lead: true,
          paragraphs: [
            "International students in Korea often have the skills employers need but struggle to prove them through a Korean-language CV and interview. BeNext is a recruitment concept that lets candidates show what they can do on realistic work tasks, and gives employers evidence instead of impressions.",
          ],
        },
        {
          type: "metrics",
          items: [
            { label: "Place", value: "#1", context: "Out of 8 teams in the Design Thinking programme" },
            { label: "Team", value: "6", context: "Members representing six countries" },
          ],
        },
      ],
    },
    {
      id: "role",
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "As team leader I coordinated the design-thinking process — persona analysis, requirements prioritisation and prototype refinement — and guided the team in designing an AI-assisted, evidence-based recruitment workflow.",
          ],
        },
      ],
    },
    {
      id: "system-design",
      blocks: [
        {
          type: "pipeline",
          caption: "The hiring workflow the prototype is designed around.",
          steps: [
            { title: "Criteria", body: "The employer defines the competencies the role actually needs." },
            { title: "Work task", body: "Candidates complete a simulated task based on real work for the role." },
            { title: "AI first pass", body: "An AI-assisted initial assessment reviews the submission against the employer's criteria." },
            { title: "Follow-up", body: "Follow-up questions probe the candidate's reasoning." },
            { title: "Evidence report", body: "The employer receives an evidence report — and **people make the hiring decision**." },
          ],
        },
        {
          type: "browser",
          url: "benexthiringsystem.netlify.app",
          image: img("/assets/projects/benext/desktop-2.webp", "BeNext prototype: weighting required competencies and Korean-language requirements"),
          caption: "Employers weight the competencies a role needs, including the level of Korean actually required.",
        },
        {
          type: "callout",
          tone: "note",
          body: "BeNext is a design-thinking prototype, not a production hiring system.",
        },
      ],
    },
  ],
};
