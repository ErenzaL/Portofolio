import { img } from "../assets";
import type { Project } from "../types";

export const schHub: Project = {
  slug: "sch-international-student-hub",
  index: "01",
  title: "SCH International Student Hub",
  subtitle: "A multilingual, document-grounded support platform for international students",
  summary:
    "Verified university information in five languages, with a source link behind every AI answer and a person approving everything before students see it.",
  categories: ["ai-llm", "full-stack"],
  status: "live",
  tone: "navy",
  highlight: { label: "Recall@10", value: "94%" },
  featured: true,
  period: "Nov 2026 – present",
  role: "Developer — retrieval, translation workflow, web and API",
  type: "Independent student project (unofficial)",
  stack: [
    "Next.js 16",
    "FastAPI",
    "Supabase Postgres",
    "pgvector",
    "multilingual-e5-small",
    "Gemini API",
    "TranslateGemma 12B",
    "Render",
    "GitHub Actions",
  ],
  links: [
    { kind: "live", label: "Live site", href: "https://sch-international-students-hub.onrender.com" },
    { kind: "github", label: "GitHub", href: "https://github.com/ErenzaL/SCH_international_Students_hub" },
  ],
  cover: img("/assets/projects/sch-hub/home.webp", "SCH International Student Hub home page with a search box and knowledge categories"),
  completeness: "core",
  sections: [
    {
      id: "overview",
      blocks: [
        {
          type: "prose",
          lead: true,
          paragraphs: [
            "International students at Soonchunhyang University look for the same answers again and again — dormitory dates, visa extensions, exam rules — in notices that are mostly written in Korean and scattered across boards, government sites and group chats.",
            "The Hub collects the official material once, has a person check it, and makes it searchable and answerable in **Korean, English, Indonesian, Vietnamese and Chinese**, with a link to the original source behind every answer.",
          ],
        },
        {
          type: "metrics",
          items: [
            { label: "Indexed source documents", value: "26", context: "766 active chunks in pgvector" },
            { label: "Recall@10", value: "94%", context: "Right document in the top 10 · 100 held-out questions, 5 languages" },
            { label: "MRR@10", value: "0.736", context: "Same 100 held-out questions" },
            { label: "Translation fact check", value: "20 / 20", context: "Held-out drafts with no detectable fact error" },
          ],
        },
        {
          type: "callout",
          tone: "note",
          title: "Unofficial student project",
          body: "The Hub is not run by Soonchunhyang University. Nothing reaches students without a person's approval: documents, announcements and machine translations wait in a review queue first.",
        },
      ],
    },
    {
      id: "problem",
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "As a Global Supporter at the Office of International Affairs I helped 100+ English-speaking and 20+ Indonesian students. The questions repeated, and the answers disappeared into chat history. Students could not read the Korean originals, and supporters had to re-verify the same facts with university departments.",
            "So the problem was not only *answering* questions. It was keeping answers **traceable to an official source**, **readable in the student's language**, and **safe to publish** — an AI system that is confidently wrong about a visa rule does real harm.",
          ],
        },
      ],
    },
    {
      id: "system-design",
      blocks: [
        {
          type: "architecture",
          title: "System architecture",
          layers: [
            { id: "users", label: "Users" },
            { id: "web", label: "Frontend" },
            { id: "api", label: "Backend" },
            { id: "services", label: "Data, models & automation" },
          ],
          nodes: [
            { id: "student", label: "Student", detail: "5 interface languages", layer: "users", kind: "user", description: "Searches approved documents and asks the assistant in Korean, English, Indonesian, Vietnamese or Chinese." },
            { id: "staff", label: "Admin / reviewer", detail: "sign-in required", layer: "users", kind: "user", description: "Publishes sources, reviews machine translations and approves content before students can see it." },
            {
              id: "web",
              label: "Next.js web app",
              detail: "Render · Next.js 16",
              layer: "web",
              kind: "frontend",
              description: "Student pages, the AI Support Office and the admin area. Data goes through the API; the browser signs in with Supabase Auth and only ever holds the public key.",
            },
            {
              id: "api",
              label: "FastAPI API",
              detail: "Render · /api/v1",
              layer: "api",
              kind: "backend",
              description: "Query rewriting, hybrid retrieval, answer generation and citation checks, document ingestion, translation jobs and source monitoring.",
            },
            {
              id: "db",
              label: "Supabase Postgres",
              detail: "pgvector · full-text · RLS",
              layer: "services",
              kind: "database",
              description: "Documents, chunks and 384-dimensional e5 embeddings with full-text search. The assistant reads only a view of approved, current versions; row-level security protects everything else.",
            },
            {
              id: "gemini",
              label: "Gemini API",
              detail: "query rewrite · answers",
              layer: "services",
              kind: "ai",
              description: "Flash-Lite rewrites each question into search variants; Flash writes the answer from the retrieved evidence. Daily request limits and an emergency stop control cost.",
            },
            {
              id: "worker",
              label: "GPU translation worker",
              detail: "school RTX 4070 · TranslateGemma 12B",
              layer: "services",
              kind: "ai",
              description: "Runs TranslateGemma 12B through Ollama on a school computer that is never exposed to the internet. It polls the API for jobs and returns private drafts with fact checks.",
            },
            {
              id: "gha",
              label: "GitHub Actions",
              detail: "daily schedules",
              layer: "services",
              kind: "automation",
              description: "Calls internal API endpoints once a day to run due content syncs and source monitoring.",
            },
            {
              id: "sites",
              label: "Official websites",
              detail: "SCH · Korean government",
              layer: "services",
              kind: "external",
              description: "Fetched from an allowlist, respecting robots.txt. New or changed items wait in the review queue — monitoring never publishes anything by itself.",
            },
          ],
          edges: [
            { from: "student", to: "web" },
            { from: "staff", to: "web" },
            { from: "web", to: "api", label: "REST /api/v1" },
            { from: "web", to: "db", label: "sign-in (Auth)" },
            { from: "api", to: "db", label: "retrieval · storage" },
            { from: "api", to: "gemini", label: "rewrite · answer" },
            { from: "worker", to: "api", label: "polls for jobs", dashed: true },
            { from: "gha", to: "api", label: "scheduled calls", dashed: true },
            { from: "api", to: "sites", label: "allowlisted fetch" },
          ],
          caption: "Only the API talks to the AI models and to outside websites; the browser itself only signs in through Supabase Auth. The GPU worker and GitHub Actions make outbound calls *to* the API, so nothing ever connects into the school computer.",
        },
        {
          type: "pipeline",
          caption: "How a question is answered (retrieval-augmented generation).",
          steps: [
            { title: "Question", detail: "5 languages", body: "A student asks in Korean, English, Indonesian, Vietnamese or Chinese." },
            {
              title: "Rewrite",
              detail: "Gemini Flash-Lite",
              body: "The question is rewritten into a standalone question plus English and Korean search variants, so a question in one language can find a document in another.",
            },
            {
              title: "Hybrid search",
              detail: "e5 + full-text + glossary",
              body: "Each variant is searched with multilingual-e5-small vectors, Postgres full-text search and a glossary bridge between languages.",
            },
            {
              title: "Fusion",
              detail: "weighted",
              body: "Results are combined with weighted fusion — vector 1.0, keyword 0.35, glossary bridge 0.75 — and the best evidence passages are selected.",
            },
            {
              title: "Write",
              detail: "Gemini Flash",
              body: "Gemini writes the answer from the evidence only. Source text is tagged as untrusted so instructions inside a document cannot steer the model.",
            },
            {
              title: "Validate",
              detail: "citations",
              body: "Every citation, link and figure in the answer must appear in the evidence. The answer is returned with its source links. With no model key configured, the approved passages are shown instead.",
            },
          ],
        },
      ],
    },
    {
      id: "features",
      blocks: [
        {
          type: "annotated",
          frame: "browser",
          url: "sch-international-students-hub.onrender.com",
          image: img("/assets/projects/sch-hub/chat-answer.webp", "The SCH Assistant answering an English question about the dormitory move-out period, with two Korean sources listed"),
          caption: "A real answer from the live site (29 November 2026). The question was asked in English; both sources are Korean originals.",
          annotations: [
            { x: 1, y: 2, w: 22, h: 7, title: "Scoped by design", body: "The assistant states up front that it answers only from approved official sources." },
            { x: 41, y: 12, w: 35, h: 7, title: "Question in English", body: "The student writes in their own language; the query is rewritten into Korean and English search variants." },
            { x: 24, y: 20, w: 44, h: 64, title: "Grounded answer", body: "Dates, times and steps come from the retrieved notices. A validation step rejects figures that do not appear in the evidence." },
            { x: 24, y: 87, w: 44, h: 11, title: "Korean sources", body: "Each answer lists the original Korean documents it used, so students and supporters can check them." },
          ],
        },
        {
          type: "features",
          items: [
            {
              title: "Knowledge Center",
              body: "Every document shows its source authority, category and the date it was last verified. Pending or private material is never displayed.",
              image: img("/assets/projects/sch-hub/knowledge-center.webp", "Knowledge Center with categories, search filters and source badges"),
            },
            {
              title: "Reviewed translations",
              body: "Korean announcements get English and Indonesian drafts from TranslateGemma 12B. A reviewer approves them, and students see a **Verified translation** badge with a link to the original.",
              image: img("/assets/projects/sch-hub/announcement-translated.webp", "An announcement shown in English with a Verified translation badge"),
            },
            {
              title: "AI Support Office",
              body: "Fourteen desks, each with one job and its own limits. The visa desk quotes procedures from approved guides and never judges eligibility.",
              image: img("/assets/projects/sch-hub/ai-office-visa-desk.webp", "The AI Support Office with the visa desk panel open"),
            },
          ],
        },
        {
          type: "zoom",
          image: img("/assets/projects/sch-hub/translation-review.webp", "Admin translation review screen: machine translation status above, Korean original and Indonesian draft side by side"),
          caption: "Translation review in the admin area (local test environment with a synthetic notice and the real TranslateGemma 12B model).",
          regions: [
            {
              x: 22,
              y: 30,
              w: 74,
              h: 22,
              title: "The draft stays private",
              body: "The job record shows the model, the GPU worker and the attempt count. The draft is marked *needs review* and is not public.",
            },
            {
              x: 22,
              y: 57,
              w: 74,
              h: 43,
              title: "Side-by-side review",
              body: "The reviewer compares the Korean original with the Indonesian draft — dates, amounts, links and names are checked automatically first.",
            },
            { x: 4, y: 9, w: 17, h: 30, title: "Role-based admin", body: "Reviewers see the translation queue and language teams; the admin area requires sign-in." },
          ],
        },
        {
          type: "device",
          images: [img("/assets/projects/sch-hub/mobile.webp", "The Hub home page on a phone")],
          caption: "The student site on a phone: search first, with the assistant one tap away.",
        },
      ],
    },
    {
      id: "experiments",
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Retrieval was evaluated on **100 held-out questions in five languages** that were never used for tuning. Two comparisons matter:",
          ],
        },
        {
          type: "metrics",
          items: [
            { label: "MRR gain: hybrid vs. vector-only", value: "+0.104", context: "Weighted hybrid ranking over vector search alone", note: "p = 0.0004" },
            { label: "MRR gain from reranking (percentage points)", value: "+7.5", context: "mMiniLM cross-encoder reranker, same 100 questions", note: "95% CI: +2.4 to +12.2 percentage points" },
            { label: "Top-1 document", value: "63%", context: "Right document in first place" },
          ],
        },
        {
          type: "callout",
          tone: "status",
          title: "What these numbers do not show",
          body: "The questions and relevance labels were drafted with an AI assistant and have not yet been reviewed by people, so these are retrieval scores — not answer accuracy.",
        },
        {
          type: "prose",
          paragraphs: [
            "For translation, TranslateGemma 12B (prompting only, no fine-tuning) produced **50 of 52** development drafts and **20 of 20** held-out drafts with no detectable fact error in dates, times, amounts, links, names or glossary terms. Fluency has not yet been rated by native speakers.",
          ],
        },
      ],
    },
    {
      id: "challenges",
      blocks: [
        {
          type: "decision",
          title: "Using the school GPU without exposing it",
          problem: "Translating announcements needs a 12B model. The university's RTX 4070 computer can run it, but it must not become a server on the internet.",
          constraints: [
            "The school computer cannot accept inbound connections.",
            "Translation must never silently fall back to a paid model.",
            "Drafts must stay private until a person approves them.",
          ],
          decision:
            "The GPU worker only makes **outbound** calls: it polls the API for jobs, drafts the translation with TranslateGemma 12B via Ollama, runs fact checks, and sends back a private draft. A paid fallback exists but is off unless the owner turns it on.",
          result: "Announcement translation is live; drafts are produced while the school worker is running, and every published translation has passed a reviewer.",
          improve: "Ask native speakers to rate fluency and meaning, so translation quality is measured — not just fact consistency.",
        },
        {
          type: "decision",
          title: "Shipping without the reranker",
          problem: "A multilingual cross-encoder (mMiniLM) reranker improved MRR by 7.5 percentage points in evaluation — but the API runs on a 512 MB instance.",
          constraints: [
            "The reranker needs roughly 120 MB more memory than the instance has.",
            "Answers must stay grounded even without it.",
          ],
          decision: "Production uses weighted hybrid retrieval (vector 1.0, keyword 0.35, glossary bridge 0.75) with citation validation. The reranker stays implemented and can be enabled with one configuration setting when memory allows.",
          result: "Hybrid ranking beats vector-only search by +0.104 MRR on the held-out set, within the free-tier memory budget.",
          improve: "Run the reranker as a separate small service, or distil it, so its gain reaches students without the memory cost.",
        },
      ],
    },
    {
      id: "future-work",
      blocks: [
        {
          type: "list",
          title: "Known limitations",
          items: [
            "Questions in one language about a *short* notice in another language are found less often.",
            "Visa rules buried inside long documents can be missed — a new chunker and an evidence gate are built but not yet enabled.",
            "Indonesian answers that write times as “09.30” can lose a date line; a fix is prepared but not deployed.",
            "Gemini answer quality has not been measured yet; a capped evaluation run is prepared.",
          ],
        },
      ],
    },
  ],
};
