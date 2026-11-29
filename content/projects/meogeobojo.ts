import { img } from "../assets";
import type { Project } from "../types";

export const meogeobojo: Project = {
  slug: "meogeobojo",
  index: "02",
  title: "Meogeobojo (먹어보조)",
  subtitle: "A campus food guide that recommends places by budget, distance and dining context",
  summary: "A Flutter app and React admin on Supabase and the Kakao Local API, with preference-based ranking and a Gemini chat that interprets requests and explains its suggestions.",
  categories: ["full-stack", "ai-llm"],
  status: "in-development",
  tone: "terracotta",
  highlight: { label: "Place records", value: "1,292" },
  featured: true,
  period: "Sep 2026 – present",
  role: "Developer",
  type: "Capstone project",
  stack: ["Flutter", "Riverpod", "React (admin)", "Supabase", "PostgreSQL + RLS", "Edge Functions", "Kakao Local API", "Gemini API", "Render"],
  links: [
    { kind: "live", label: "Live web app", href: "https://meogeobojo.onrender.com" },
    { kind: "github", label: "GitHub", href: "https://github.com/ErenzaL/Meogeobojo" },
  ],
  cover: img("/assets/projects/meogeobojo/desktop.webp", "Meogeobojo web app: ‘What should I eat today?’ with food categories, filters and a recommendation button"),
  completeness: "core",
  sections: [
    {
      id: "overview",
      blocks: [
        {
          type: "prose",
          lead: true,
          paragraphs: [
            "Students around campus ask the same question every day: *what should I eat today?* Meogeobojo answers it with what actually matters to a student — budget, distance, opening hours and who they are eating with — and shows today's campus cafeteria menu next to nearby restaurants and cafés.",
          ],
        },
        {
          type: "metrics",
          items: [
            { label: "Raw place records", value: "1,292", context: "Collected for the initial dataset" },
            { label: "Interface languages", value: "3", context: "Korean, English and Chinese" },
            { label: "Deployed apps", value: "2", context: "Student web app and admin site on Render" },
          ],
        },
        {
          type: "callout",
          tone: "status",
          title: "Work in progress",
          body: "The web and admin applications are deployed. The recommendation model and data quality are still under development.",
        },
      ],
    },
    {
      id: "system-design",
      blocks: [
        {
          type: "architecture",
          title: "Architecture",
          layers: [
            { id: "clients", label: "Clients" },
            { id: "backend", label: "Supabase" },
            { id: "ext", label: "External APIs" },
          ],
          nodes: [
            { id: "app", label: "Flutter app", detail: "web · iOS · Android · Riverpod", layer: "clients", kind: "frontend", description: "Search, map, cafeteria menus, recommendations, favourites, meal records and reviews. The ranking of places runs here, in Dart." },
            { id: "admin", label: "React admin", detail: "role-based access", layer: "clients", kind: "frontend", description: "Manages universities, restaurants, menus, cafeteria data, announcements and banners, and moderates reviews and photos." },
            { id: "auth", label: "Supabase Auth", detail: "email · Kakao login", layer: "backend", kind: "backend", description: "Accounts and sessions for students and administrators." },
            { id: "db", label: "Postgres", detail: "RLS · RPCs · 31 migrations", layer: "backend", kind: "database", description: "Places, menus, preferences, favourites, meal records and reviews, protected by row-level security." },
            { id: "search", label: "search_restaurants", detail: "Edge Function", layer: "backend", kind: "backend", description: "Proxies Kakao Local search and holds the Kakao REST key as a server-side secret." },
            { id: "chat", label: "ai-restaurant-chat", detail: "Edge Function · rate-limited", layer: "backend", kind: "backend", description: "Turns a chat message into structured preferences and writes one-line explanations from facts stored in the database. Limited to 12 requests a minute and 200 a day per user." },
            { id: "kakao", label: "Kakao Local API", detail: "place search", layer: "ext", kind: "external", description: "Restaurant and café search around the selected campus." },
            { id: "gemini", label: "Gemini API", detail: "interpret · explain", layer: "ext", kind: "ai", description: "Interprets requests and phrases explanations. It never names a restaurant — choosing places is the app's job." },
          ],
          edges: [
            { from: "app", to: "auth" },
            { from: "app", to: "db", label: "places · records" },
            { from: "admin", to: "db" },
            { from: "app", to: "search", label: "search" },
            { from: "app", to: "chat", label: "chat" },
            { from: "search", to: "kakao", label: "server-side key" },
            { from: "chat", to: "gemini" },
            { from: "chat", to: "db", label: "facts" },
          ],
          caption: "Both API keys stay server-side in Edge Functions; the app only carries client-safe keys. Gemini sits behind its own function with rate limits.",
        },
      ],
    },
    {
      id: "features",
      blocks: [
        {
          type: "browser",
          url: "meogeobojo.onrender.com",
          image: img("/assets/projects/meogeobojo/desktop.webp", "Meogeobojo home: category chips, filters for distance, budget and hours, and today's cafeteria"),
          caption: "Home screen: categories, filters for distance, budget and opening hours, and today's campus cafeteria.",
        },
        {
          type: "device",
          images: [img("/assets/projects/meogeobojo/mobile.webp", "Meogeobojo on a phone: search, categories and ‘Recommend by my conditions’")],
          caption: "The same Flutter code base on a phone.",
        },
        {
          type: "list",
          title: "What the app does",
          items: [
            "Keyword and category search for restaurants and cafés around the selected campus, backed by Kakao Local data",
            "Daily campus cafeteria (학식) menus per cafeteria and meal type",
            "Onboarding that collects budget, food preferences and dining companions to filter recommendations",
            "Favourites, “먹었어요” meal records and student reviews",
            "Email and Kakao login, multi-university support and in-app language switching",
          ],
        },
      ],
    },
    {
      id: "challenges",
      blocks: [
        {
          type: "decision",
          title: "Letting the language model talk, not choose",
          problem: "A conversational recommender is easy to build on top of an LLM — and just as easy to get wrong: it can invent restaurants, prices or opening hours that do not exist.",
          constraints: ["Every suggestion must be a real place from the database.", "The AI feature must stay within a free-tier budget."],
          decision:
            "Gemini only **interprets** the message into structured preferences and **explains** results in one line. The ranking is a transparent score in the app that combines preference fit, distance and budget with a review signal. Explanations are built only from stored facts, and unsupported numbers are removed.",
          result: "The chat never recommends a place that is not in the data, and each recommendation can be explained by the score that produced it. Rate limits cap the cost.",
          improve: "Evaluate the ranking with real students once enough meal records and reviews exist — the recommendation model and data quality are still being developed.",
        },
        {
          type: "decision",
          title: "Keeping the Kakao REST key out of the app",
          problem: "The Flutter app bundles its `.env` file as an asset, so anything in it is readable by users. The Kakao REST key must never ship to clients.",
          decision: "Search goes through a Supabase Edge Function (`search_restaurants`) that holds the REST key as a server-side secret. The app only carries client-safe keys.",
          result: "Clients never see the REST key. Kakao results are not stored permanently — favourites keep only the Kakao place id.",
        },
      ],
    },
    {
      id: "future-work",
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Meogeobojo works today as a capstone prototype: the web and admin apps are deployed, preference filters and the scoring formula rank real places, and the Gemini chat interprets requests and explains results. Turning it into something students can rely on every day needs a different order of work than adding features — **data first, then smarter recommendations, then everything a real launch requires.**",
          ],
        },
        {
          type: "callout",
          tone: "status",
          title: "Today vs. proposed",
          body: "The current recommendations come from preference filters and a transparent scoring formula, with Gemini interpreting and explaining. That is **not** a trained and evaluated personalised recommendation model — building and evaluating one is part of the proposed work below. The 1,292 place records collected so far are raw data, not yet a verified restaurant dataset.",
        },
        {
          type: "roadmap",
          stages: [
            {
              title: "Reliable foundation",
              focus: ["Data collection", "Data validation", "Dataset quality", "Platform stability"],
              priorities: [
                {
                  number: "01",
                  title: "Data quality & dataset expansion",
                  why: "Every recommendation is only as good as the record behind it, so this comes before any launch.",
                  flow: ["Collect", "Validate", "De-duplicate", "Update"],
                  items: [
                    "Expand and verify restaurant information, menus and prices",
                    "Improve opening-hour and location accuracy",
                    "Check dining-context labels such as solo and group dining",
                    "Detect duplicate or outdated records",
                    "Handle missing values explicitly — never fill them with guessed labels",
                    "Consistent validation rules and a periodic update workflow",
                  ],
                },
                {
                  number: "04",
                  title: "User experience & platform reliability",
                  why: "Students will only keep using it if it works smoothly on their own phones.",
                  items: [
                    "Stronger Android and iOS reliability and mobile compatibility",
                    "Faster map rendering and location-based discovery",
                    "Clearer handling of sign-in and network errors",
                    "Faster recommendation responses",
                    "Monitoring of performance and operational errors",
                  ],
                },
              ],
            },
            {
              title: "Intelligent recommendations",
              focus: ["Recommendation model", "Personalisation", "Chatbot improvements", "Evaluation"],
              priorities: [
                {
                  number: "02",
                  title: "Recommendation model development",
                  why: "Move from a hand-designed score to a recommender that is measured against what students actually choose.",
                  flow: ["Baseline", "Content-based", "Hybrid", "Evaluate"],
                  items: [
                    "Establish a preference-based baseline to beat",
                    "Content-based ranking on budget, distance, opening hours, cuisine and dining context",
                    "Preference learning from consented interaction data",
                    "Hybrid approaches once enough data exists, and a cold-start strategy for new users",
                    "Evaluate relevance, diversity and coverage",
                  ],
                },
                {
                  number: "03",
                  title: "AI chatbot improvements",
                  why: "Keep the chat helpful while making sure it never says more than the data supports.",
                  items: [
                    "Stronger grounding in verified restaurant records",
                    "Fewer unsupported suggestions; reliable handling of missing or outdated information",
                    "Better multilingual recommendations",
                    "Transparent reasons for every recommendation",
                    "Evaluate whether adding retrieval would improve the current design",
                  ],
                },
              ],
            },
            {
              title: "Production readiness",
              focus: ["User testing", "Legal & privacy review", "Infrastructure", "Sustainable operation"],
              priorities: [
                {
                  number: "05",
                  title: "Production readiness & sustainability",
                  why: "A public launch needs more than working code — it needs trust, permission and someone to keep it running.",
                  items: [
                    "Usability testing with university students",
                    "Personal-information protection, privacy policy and terms of service",
                    "Compliance with third-party API terms and data licensing",
                    "Database and server scalability, and a cloud cost assessment",
                    "Whether to stay on Supabase or move, based on real operational needs",
                    "Clear long-term maintenance and data-update responsibilities",
                  ],
                },
              ],
            },
          ],
          caption: "Data quality comes first: better models cannot fix missing or wrong restaurant information.",
        },
        {
          type: "architecture",
          title: "Proposed recommendation architecture",
          direction: "down",
          layers: [
            { id: "in", label: "Input" },
            { id: "cand", label: "Candidates" },
            { id: "rank", label: "Ranking" },
            { id: "out", label: "Output & feedback" },
          ],
          nodes: [
            { id: "prefs", label: "User preferences", detail: "budget · taste · dining context", layer: "in", kind: "user", description: "What the student told the app during onboarding or in the chat — budget, food preferences and who they eat with." },
            { id: "filter", label: "Candidate filtering", detail: "proposed", layer: "cand", kind: "process", description: "Removes places that are closed, too far or over budget, so ranking only sees realistic options." },
            { id: "features", label: "Feature representation", detail: "proposed", layer: "cand", kind: "process", description: "Describes each remaining place and the user's preferences in a comparable form: cuisine, price, distance, opening hours, dining context and reviews." },
            { id: "ranker", label: "Recommendation ranking", detail: "proposed model", layer: "rank", kind: "ai", description: "Scores candidates for this user — starting from the current formula as a baseline, then content-based and, with enough data, hybrid models." },
            { id: "topn", label: "Top-N restaurants", detail: "with reasons", layer: "out", kind: "frontend", description: "A short list with a transparent reason for each place." },
            { id: "feedback", label: "User feedback", detail: "consented · proposed", layer: "out", kind: "database", description: "Clicks, favourites, “먹었어요” records and reviews — collected with consent — used to evaluate and improve the ranking." },
          ],
          edges: [
            { from: "prefs", to: "filter" },
            { from: "filter", to: "features" },
            { from: "features", to: "ranker" },
            { from: "ranker", to: "topn" },
            { from: "topn", to: "feedback" },
            { from: "feedback", to: "prefs", label: "improves preferences", dashed: true },
          ],
          dashedLegend: "Feedback loop",
          caption: "Proposed, not implemented. Feedback closes the loop: it is what turns a fixed formula into a recommender that can be evaluated and improved.",
        },
      ],
    },
  ],
};
