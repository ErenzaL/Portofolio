/** Verified content — see docs/AUTHORING.md before editing. */
export const education = {
  school: "Soonchunhyang University",
  location: "Asan, South Korea",
  degree: "Bachelor's candidate, AI & Big Data",
  period: "2024–2028 (expected)",
  gpa: { value: "4.37", scale: "4.50" },
  deansList: ["Fall 2024", "Spring 2025", "Fall 2025", "Spring 2026"],
  /** Year of study for each Dean’s List semester, in the same order as deansList. */
  deansListYear: ["Year 1, 2nd semester", "Year 2, 1st semester", "Year 2, 2nd semester", "Year 3, 1st semester"],
};

export const languages = [
  { label: "Indonesian", level: "Native" },
  { label: "Korean", level: "TOPIK Level 6", note: "Highest level of the Test of Proficiency in Korean" },
  { label: "English", level: "TOEIC 910" },
];

export const scholarships = [
  {
    title: "Global Korea Scholarship (GKS-UIC)",
    org: "NIIED, Government of the Republic of Korea",
    year: "2023",
    detail: "Full tuition for one year of Korean language study and four undergraduate years, plus living expenses.",
  },
  {
    title: "Korean Language Excellence Scholarship",
    org: "Soonchunhyang University",
    year: "2024",
    detail: "Awarded for achieving TOPIK Level 6 before undergraduate admission.",
  },
];

export const training = [
  "DataCamp — Python, SQL",
  "ICT Innovation — Data Analytics",
  "Coursera — IBM Data Science, Microsoft Power BI, Tableau Business Intelligence",
];
