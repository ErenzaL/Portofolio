/**
 * Identity, hero copy and public links. Anything not verified is left null and is
 * simply not rendered — never replaced with a placeholder link.
 */
export const profile = {
  name: "Erenza",
  wordmark: "ERENZA",
  greeting: "Hi, I am",
  role: "AI & Big Data Engineering Undergraduate",
  intro: "Learning to build intelligent systems that turn complex data into meaningful, real-world solutions.",
  exploring: ["Multilingual AI systems", "Computer vision", "Industrial AI", "Data-driven decision support", "Large language models (LLMs)", "On-device AI"],
  basedIn: "South Korea",
  origin: "Indonesia",
  study: { school: "Soonchunhyang University", program: "AI & Big Data", years: "2024–2028" },
  languages: ["Indonesian", "Korean", "English"],

  links: {
    github: "https://github.com/ErenzaL",
    linkedin: "https://www.linkedin.com/in/erenza/",
    instagram: "https://www.instagram.com/linrenza/" as string | null,
    email: "erenza1106@gmail.com",
  },

  /**
   * CV button. Set `url` to the Google Drive share link when it is ready.
   * While it is null the button is not shown in production (a dev-only hint is shown instead).
   * `localFallback` must stay null unless Erenza approves publishing the PDF.
   */
  cv: {
    // NEXT_PUBLIC_CV_URL overrides the link without a code change (e.g. in Vercel settings).
    url: (process.env.NEXT_PUBLIC_CV_URL || "https://drive.google.com/drive/folders/1SkqI5gcxWDxuTFfCPOxMMeLW97RBop14?usp=sharing") as string | null,
    localFallback: null as string | null,
  },
} as const;

export type Profile = typeof profile;
