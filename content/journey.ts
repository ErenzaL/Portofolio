import type { Tone } from "./types";

/**
 * Life / education / work timeline. Verified content — see docs/AUTHORING.md before editing.
 * Education, Scholarships, Leadership). Projects are intentionally not milestones here.
 */
export type MilestoneKind = "work" | "scholarship" | "language" | "education" | "leadership" | "internship" | "now";

/** Colour per milestone type; labels are UI strings (messages: journey.kinds). */
export const MILESTONE_KINDS: Record<MilestoneKind, { label: string; tone: Tone }> = {
  work: { label: "Work", tone: "navy" },
  scholarship: { label: "Scholarship", tone: "terracotta" },
  language: { label: "Language", tone: "forest" },
  education: { label: "Education", tone: "olive" },
  leadership: { label: "Leadership", tone: "brick" },
  internship: { label: "Internship", tone: "charcoal-blue" },
  now: { label: "Now", tone: "warm-gray" },
};

export interface Milestone {
  when: string;
  kind: MilestoneKind;
  title: string;
  where: string;
  body: string;
}

export const journey: Milestone[] = [
  {
    when: "2020 – 2022",
    kind: "work",
    title: "Staff Accountant",
    where: "PT. Sinar Baru Medan · Medan, Indonesia",
    body: "Financial records, internal reporting and day-to-day accounting operations — my first years of working with data, and of learning why accuracy matters.",
  },
  {
    when: "2023",
    kind: "scholarship",
    title: "Global Korea Scholarship (GKS-UIC)",
    where: "NIIED, Government of the Republic of Korea",
    body: "A full scholarship covering one year of Korean language study and four undergraduate years, plus living expenses.",
  },
  {
    when: "2023 – 2024",
    kind: "language",
    title: "A year of Korean — to TOPIK Level 6",
    where: "Korean language programme, South Korea",
    body: "Reached the highest level of the Test of Proficiency in Korean before university, and received the Korean Language Excellence Scholarship (2024).",
  },
  {
    when: "2024 – 2028",
    kind: "education",
    title: "AI & Big Data, Soonchunhyang University",
    where: "Asan, South Korea · expected 2028",
    body: "GPA 4.37 / 4.50 and the Dean’s List in four semesters — Fall 2024, Spring 2025, Fall 2025 and Spring 2026.",
  },
  {
    when: "During university",
    kind: "leadership",
    title: "International Student Mentor",
    where: "New International Student Mentoring Program",
    body: "Helped newly arrived students find their way around campus resources, academic life and daily life in Korea.",
  },
  {
    when: "Nov 2025 – Nov 2026",
    kind: "work",
    title: "Global Supporter",
    where: "Office of International Affairs, Soonchunhyang University",
    body: "Guidance, translation and interpretation for 100+ English-speaking and 20+ Indonesian students, working with university departments to give accurate answers.",
  },
  {
    when: "Jul – Aug 2026",
    kind: "internship",
    title: "Automation Engineering Intern",
    where: "Suman Co., Ltd. · Cheonan City Youth Internship Program",
    body: "Worked with field engineers on the early design of a thermal-camera safety monitoring system, and gave employees an introductory seminar on industrial AI.",
  },
  {
    when: "2026 / 2027",
    kind: "leadership",
    title: "Regional Secretary, PERPIKA Region II",
    where: "Indonesian Student Association in Korea",
    body: "Coordinating documentation, meeting records and communication across the regional student network.",
  },
  {
    when: "Now",
    kind: "now",
    title: "Still learning",
    where: "Next chapter",
    body: "Growing into multilingual AI systems, industrial AI and data-driven decision support — one course, one internship and one conversation at a time.",
  },
];
