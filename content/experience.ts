/** Verified content — see docs/AUTHORING.md before editing. */
export interface Experience {
  org: string;
  role: string;
  period: string;
  place?: string;
  context?: string;
  points: string[];
  kind: "work" | "leadership";
}

export const experience: Experience[] = [
  {
    org: "Suman Co., Ltd. (㈜수만)",
    role: "Automation Engineering Intern",
    period: "Jul 2026 – Aug 2026",
    context: "Cheonan City Youth Internship Program",
    kind: "work",
    points: [
      "Contributed to the early-stage design of a thermal-camera safety monitoring system, analysing test environments and manual monitoring workflows with field engineers.",
      "Designed a timestamped thermal-data pipeline and proposed ROI detection, normal-pattern anomaly detection, risk scoring, dashboard monitoring and alerts.",
      "Delivered an introductory seminar on data-to-AI modelling and industrial AI applications for employees.",
    ],
  },
  {
    org: "Soonchunhyang University, Office of International Affairs",
    role: "Global Supporter",
    period: "Nov 2025 – Nov 2026",
    kind: "work",
    points: [
      "Supported 100+ English-speaking and 20+ Indonesian students with academic, administrative and campus-life guidance, translation and interpretation.",
      "Coordinated with university departments to verify information and resolve student inquiries; identified recurring information-access barriers that informed the SCH Hub project.",
    ],
  },
  {
    org: "PT. Sinar Baru Medan",
    role: "Staff Accountant",
    period: "Nov 2020 – Dec 2022",
    place: "Medan, Indonesia",
    kind: "work",
    points: [
      "Worked with financial data and accounting records to support accurate internal reporting and routine administrative processes.",
      "Supported day-to-day accounting operations, financial record maintenance and the organisation of transaction documentation.",
    ],
  },
  {
    org: "PERPIKA (Indonesian Student Association in Korea), Region II",
    role: "Regional Secretary",
    period: "2026/2027",
    kind: "leadership",
    points: ["Coordinate regional administrative documentation, meeting records, work-programme materials and communications across the student network."],
  },
  {
    org: "Soonchunhyang University — New International Student Mentoring Program",
    role: "International Student Mentor",
    period: "",
    kind: "leadership",
    points: ["Mentored newly enrolled international students on campus resources, academic adjustment, daily life in Korea and cross-cultural integration."],
  },
];
