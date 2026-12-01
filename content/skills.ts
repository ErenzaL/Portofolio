import type { Tone } from "./types";

/**
 * Toolkit groups.
 * `projects` links a tool to the case studies that actually use it (from each
 * project's sources); an empty list means coursework / training only.
 */
export interface Skill {
  label: string;
  projects: string[];
}

export interface SkillGroup {
  id: string;
  group: string;
  tone: Tone;
  blurb: string;
  items: Skill[];
}

const SCH = "sch-international-student-hub";
const MEO = "meogeobojo";
const UCF = "ucf-crime";
const REP = "reposture";
const ELEC = "electricity-forecasting";
const HAR = "human-activity-recognition";
const DUL = "dully";

export const skills: SkillGroup[] = [
  {
    id: "data",
    group: "Programming & Data",
    tone: "olive",
    blurb: "Cleaning, querying and visualising data — the base layer under every project.",
    items: [
      { label: "Python", projects: [SCH, DUL, UCF, REP, ELEC, HAR] },
      { label: "SQL", projects: [SCH, MEO, DUL] },
      { label: "R", projects: [] },
      { label: "pandas", projects: [UCF, ELEC, HAR] },
      { label: "NumPy", projects: [UCF] },
      { label: "Matplotlib", projects: [UCF] },
      { label: "Excel", projects: [] },
      { label: "Tableau", projects: ["tableau-visualization"] },
      { label: "Power BI", projects: [] },
      { label: "TypeScript", projects: [DUL] },
    ],
  },
  {
    id: "ml",
    group: "AI & Machine Learning",
    tone: "charcoal-blue",
    blurb: "Classical ML, deep learning and computer vision for classification, forecasting and anomaly detection.",
    items: [
      { label: "PyTorch", projects: [UCF] },
      { label: "TensorFlow / Keras", projects: [REP] },
      { label: "scikit-learn", projects: [UCF, ELEC, HAR] },
      { label: "XGBoost", projects: [ELEC, HAR] },
      { label: "LightGBM", projects: [ELEC, HAR] },
      { label: "OpenCV", projects: [UCF, REP] },
      { label: "MediaPipe", projects: [REP] },
      { label: "Time-series forecasting", projects: [ELEC] },
      { label: "Anomaly detection", projects: [UCF, "industrial-ai-monitoring"] },
    ],
  },
  {
    id: "llm",
    group: "LLM & Retrieval",
    tone: "terracotta",
    blurb: "Retrieval-augmented generation, tool-using assistants and long-term memory — grounded in verified data.",
    items: [
      { label: "RAG", projects: [SCH] },
      { label: "Multilingual embeddings", projects: [SCH] },
      { label: "Hybrid retrieval", projects: [SCH] },
      { label: "Cross-encoder reranking", projects: [SCH] },
      { label: "Prompt engineering", projects: [SCH, DUL] },
      { label: "Gemini API", projects: [SCH, MEO, DUL] },
      { label: "TranslateGemma 12B", projects: [SCH] },
      { label: "pgvector", projects: [SCH] },
      { label: "LLM tool calling", projects: [DUL] },
      { label: "Semantic memory (embeddings)", projects: [DUL] },
      { label: "Groq API", projects: [DUL] },
    ],
  },
  {
    id: "app",
    group: "Application Development",
    tone: "navy",
    blurb: "Turning models into things people can use — APIs, web, mobile and desktop apps, deployment.",
    items: [
      { label: "FastAPI", projects: [SCH, DUL] },
      { label: "Next.js", projects: [SCH] },
      { label: "Flutter", projects: [MEO] },
      { label: "React", projects: [MEO, DUL] },
      { label: "Supabase / PostgreSQL", projects: [SCH, MEO] },
      { label: "REST APIs", projects: [SCH, MEO, DUL] },
      { label: "Render", projects: [SCH, MEO] },
      { label: "Git", projects: [SCH, MEO, DUL, UCF, REP, ELEC, HAR] },
      { label: "GitHub", projects: [SCH, MEO, DUL, UCF, REP, ELEC, HAR] },
      { label: "Tauri / Rust", projects: [DUL] },
      { label: "SQLite", projects: [DUL] },
      { label: "Google OAuth", projects: [DUL] },
    ],
  },
];
