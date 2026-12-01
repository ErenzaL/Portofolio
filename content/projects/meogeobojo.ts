import { img } from "../assets";
import type { Project } from "../types";

export const meogeobojo: Project = {
  slug: "meogeobojo",
  index: "02",
  title: "Meogeobojo (먹어보조)",
  subtitle: "A campus food guide that recommends places by budget, distance and opening hours",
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
            "Students around campus ask the same question every day: *what should I eat today?* Meogeobojo answers it with what actually matters to a student — budget, distance, opening hours and the kind of food they feel like — and shows today's campus cafeteria menu next to nearby restaurants and cafés.",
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
            { id: "app", label: "Flutter app", detail: "web · iOS · Android · Riverpod", layer: "clients", kind: "frontend", description: "Recommendations, map, search, restaurant pages, cafeteria menus, AI chat, favourites, reviews and missions. The ranking of places runs here, in Dart." },
            { id: "admin", label: "React admin", detail: "role-based access", layer: "clients", kind: "frontend", description: "Manages restaurants, menus, photos, universities, cafeteria menus, missions and app content through drafts, scheduled publishing and version history, and moderates reviews, reports and student photos." },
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
        {
          type: "prose",
          paragraphs: [
            "**How places are ranked.** Home, the map, search and the AI chat share one fixed formula from the team's experiments — not a trained model — so the same request always gives the same, explainable list.",
          ],
        },
        {
          type: "pipeline",
          caption: "From the student's conditions to an ordered list with a reason for each place.",
          steps: [
            { title: "Filter", detail: "hard conditions", body: "Drop places outside the distance, without a dish in the budget, closed on arrival (when required) or missing a chosen facility. Places that cannot be confirmed are set aside." },
            { title: "Score", detail: "V1", body: "**C** = 1 for a chosen cuisine, otherwise 0; **D** = 1 − distance / allowed distance. V1 = 0.5·C + 0.5·D." },
            { title: "Reviews", detail: "V3", body: "V3 = V1 + 0.2·R, where **R** is a star-rating signal: reviews lose half their weight every 90 days, and places with few reviews are pulled toward the average." },
            { title: "Order", detail: "deterministic", body: "Highest V3 first, then the nearer place, then the place id — or by distance, price or rating when chosen." },
            { title: "Explain", detail: "reason line", body: "Each card gets the first confirmed fact that applies: a meal within the budget, a chosen cuisine, the nearest place, or the walking time." },
          ],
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
          type: "prose",
          paragraphs: [
            "Every screen serves one daily decision. The web, iOS and Android apps share one Flutter code base, so the flow is the same everywhere: choose a starting point, narrow the options, get a short list with reasons. Screenshots are from the live web app unless noted.",
          ],
        },
        {
          type: "features",
          items: [
            {
              kicker: "01 — Conditions",
              title: "Conditions are rules, not hints",
              image: img("/assets/projects/meogeobojo/filters.webp", "The Filters panel with budget, distance, hours and facilities, and sort options; Korean food, up to ₩10,000, 10 min walk and Nearest are selected"),
              body: "Budget, distance, opening hours and facilities are hard rules: a place that breaks one is removed, not just ranked lower. Distance is measured from a starting point the student picks — a campus gate, a dormitory, a building or their own pin.",
              points: [
                "Budget is checked against real menu prices, counting dishes rather than drinks or sides",
                "If no place has data for a condition yet, the app says so instead of quietly emptying the list",
              ],
            },
            {
              kicker: "02 — Recommendation",
              title: "A short list, with a reason for each place",
              image: img("/assets/projects/meogeobojo/recommendation.webp", "Recommendation result: Top 3 picks, the first pick marked #1 of 15 with the reason ‘Has a meal up to ₩10,000’, arrival time, last order, and two alternatives under ‘Not feeling it?’"),
              body: "**Recommend by my conditions** returns a Top 3 and a card for the first pick showing its rank (*#1 of 15*), why it was chosen and whether the student can arrive before last order.",
              points: [
                "Reasons use only confirmed facts, such as *Has a meal up to ₩10,000*; missing data shows as *No info*, never a guess",
                "**Not feeling it?** compares the next two places: closer, cheaper, better rated or open later",
              ],
            },
            {
              kicker: "03 — Map",
              title: "The same results on a map",
              image: img("/assets/projects/meogeobojo/map.webp", "Map tab: a Kakao map around Soonchunhyang University with restaurant pins, filter chips, and a list of 15 matching places sorted by recommendation"),
              body: "The map tab shows exactly the places Home would recommend, in the same order, as pins next to a ranked list. Walking times are straight-line estimates, and the screen says so.",
            },
            {
              kicker: "04 — Restaurant page",
              title: "Everything needed to decide, nothing invented",
              image: img("/assets/projects/meogeobojo/detail.webp", "Restaurant page: photo, 4.3 rating from 222 reviews with a star distribution, location, walking estimate from the main gate, phone, ‘Nothing confirmed yet’ for amenities, and the menu with prices"),
              body: "Published photos and menu prices, the rating distribution, reviews labelled by source and Kakao Map directions. Unconfirmed details read *Nothing confirmed yet*. Signed-in students can write reviews, save favourites and send photos, which appear only after moderation.",
            },
            {
              kicker: "05 — AI chat",
              title: "Ask in your own words",
              image: img("/assets/projects/meogeobojo/chat-ios.webp", "먹어보조 AI in the iOS app: the question ‘만원 이하로 먹을 수 있는 한식 추천해줘’ answered with two restaurant cards showing walking time, distance and menu price"),
              body: "**먹어보조 AI** takes requests like *a Korean meal under 10,000 won* and answers with real places, prices and walking times — no sign-in needed. (Screenshot: iOS app, in Korean.)",
              points: [
                "Gemini only extracts the conditions and writes the wording; the app ranks places with the same code as Home",
                "Sentences with numbers that are not in the database are dropped, and if Gemini is unavailable the app answers on its own",
              ],
            },
            {
              kicker: "06 — Still can't decide?",
              title: "Let a game choose",
              image: img("/assets/projects/meogeobojo/game.webp", "‘Choose with a game’ sheet: four candidate restaurants, more to add, and the roulette, ladder and card-draw games"),
              body: "**Choose with a game** puts 2 to 6 candidates into a roulette, a ladder game or a card draw — random, inside the app, with no AI involved.",
            },
            {
              kicker: "07 — Missions",
              title: "A monthly campaign that rewards exploring",
              body: "Missions launched with the November 2026 campaign *가을엔, 맛집 탐험하기*. Signed-in students earn points and a limited badge by actually using the app: checking recommendations, saving places, reviewing, sharing menu photos and trying new categories.",
              points: [
                "Examples: *오늘 뭐 먹지?* — check recommendations on 3 different days (15 P); *가성비 헌터* — save 3 places with a confirmed price up to ₩10,000 (20 P); *메뉴 사진 수집가* — 3 approved menu photos (30 P)",
                "Completing 5 of the 7 missions earns the *11월 미션 마스터* badge",
                "Progress is recalculated on the server from real records, so points cannot be changed on the device, and each reward is paid only once",
              ],
            },
          ],
        },
        {
          type: "zoom",
          image: img("/assets/projects/meogeobojo/missions.webp", "Missions tab on the web app: the 11월 미션 campaign banner, a summary with 2 of 7 missions completed and 85P earned, mission-type tabs and eight mission cards with progress bars"),
          caption: "The Missions tab in the live web app, from a signed-in account after the November campaign ended.",
          regions: [
            { x: 2, y: 12, w: 57, h: 19, title: "Monthly campaign", body: "*11월 미션 — 가을엔, 맛집 탐험하기* ran from 1 to 30 November 2026, with its own banner and mascot. Tabs below switch to daily, weekly and achievement missions." },
            { x: 59, y: 12, w: 39, h: 29, title: "Progress at a glance", body: "Missions completed (2 / 7), points earned this month (85P) and the month's badge, which unlocks after 5 completed missions." },
            { x: 2, y: 50, w: 31, h: 13, title: "Counted from real activity", body: "*오늘 뭐 먹지?* is complete at 3/3: recommendations were checked on three different days, and the server did the counting." },
            { x: 34, y: 83, w: 32, h: 16, title: "Master badge", body: "*11월 미션 마스터* tracks how many missions are done (2/5). Once the campaign is over, unfinished missions show *기간 종료* (period ended)." },
          ],
        },
        {
          type: "device",
          images: [
            img("/assets/projects/meogeobojo/mobile.webp", "Meogeobojo on a phone: search, categories and ‘Recommend by my conditions’"),
            img("/assets/projects/meogeobojo/conditions-ios.webp", "The conditions sheet in the iOS app: up to ₩10,000 and a 10 min walk selected, with a ‘15곳 보기’ button"),
          ],
          caption: "The same Flutter code base on a phone. The conditions sheet counts matching places live before they are applied.",
        },
        {
          type: "list",
          title: "Also in the app",
          items: [
            "**Campus cafeteria:** today's and this week's menus, entered by administrators from permitted sources; a missing menu shows as *not added yet*, never *closed*",
            "Email and Kakao login; browsing, recommendations and the AI chat work without an account",
            "Korean, English and Chinese, with light and dark themes",
          ],
        },
        {
          type: "callout",
          tone: "status",
          title: "Still in progress",
          body: "**밥수다:** a community tab for finding people to eat with and talking about food around campus; for now it shows a *coming soon* screen. The cafeteria price comparison and push notifications are also still to come.",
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
            "Gemini only **interprets** the message into structured preferences and **explains** results in one line. The ranking happens in the app: budget, distance and opening hours are hard filters, and a transparent score combines cuisine fit and distance with a small review signal. Explanations are built only from stored facts, and unsupported numbers are removed.",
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
