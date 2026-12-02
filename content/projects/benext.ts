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
  stack: ["Design thinking", "Persona analysis", "Empathy mapping", "Requirements prioritisation", "Prototyping"],
  links: [{ kind: "demo", label: "Prototype", href: "https://benexthiringsystem.netlify.app/en.html" }],
  cover: img("/assets/projects/benext/desktop.webp", "BeNext prototype: step 1, choosing required competencies and creating a hiring task"),
  completeness: "core",
  sections: [
    {
      id: "overview",
      blocks: [
        {
          type: "prose",
          lead: true,
          paragraphs: [
            "International students in Korea often have the skills employers need but cannot prove them with a CV and a TOPIK score — and employers have no basis to judge them, so they fall back on proxies like language level and university name.",
            "BeNext is a hiring concept that lets each company **set its own criteria**, has candidates **show their work on a realistic task and a game-style workday simulation**, and gives the hiring manager an **evidence report**. The AI only collects evidence; **a person makes every decision**.",
          ],
        },
        {
          type: "metrics",
          items: [
            { label: "Place", value: "#1", context: "Out of 8 teams in the Design Thinking programme" },
            { label: "Team", value: "6", context: "Members from Indonesia, Kazakhstan, Ethiopia, Myanmar, Japan and Russia" },
            { label: "First-round steps", value: "7", context: "From the company's criteria to the final evidence report" },
            { label: "Candidate time (minutes)", value: "~85", context: "60-minute task, 10-minute follow-up, 15-minute simulation" },
          ],
        },
        {
          type: "callout",
          tone: "note",
          body: "BeNext is a design-thinking prototype, not a production hiring system. The company PlanMate, the candidates and all data in the prototype are fictional examples.",
        },
      ],
    },
    {
      id: "problem",
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "The problem is not a lack of talent. It is that **companies and international candidates have no way to recognise each other**.",
          ],
        },
        {
          type: "metrics",
          items: [
            { label: "SMEs struggling to find talent", value: "75.9%", context: "Of small firms willing to hire foreigners name access to hiring information and finding suitable talent as their biggest difficulty", note: "KOSME survey, Apr 2026" },
            { label: "Graduate employment rate", value: "34.3%", context: "International graduates, vs. 69.5% for Korean graduates — counted by visa, so compare with care", note: "Ministry of Justice, Sep 2026" },
            { label: "E-7 visa seen as hard", value: "66.7%", context: "Of international students say the E-7 work visa is hard to get", note: "KBIZ survey of 805 students, Mar 2025" },
          ],
        },
        {
          type: "list",
          title: "Employers have no basis to judge",
          items: [
            "A CV alone does not show job skills or whether someone will adapt to the team.",
            "So they rely on proxies such as the TOPIK score and the university's name.",
            "Unfamiliar visa and administrative steps make them hesitate to hire at all.",
          ],
        },
        {
          type: "list",
          title: "Candidates have no way to show their skills",
          items: [
            "Job posts open to foreigners, and their visa conditions, are hard to find.",
            "Overseas experience and multilingual ability are not recognised as skills.",
            "Few company contacts means few chances to be noticed.",
          ],
        },
        {
          type: "callout",
          tone: "question",
          title: "Problem definition",
          body: "There is an information and evaluation gap between companies and international candidates. Companies have no evidence to judge with, candidates have no channel to show their skills — so the right people and the right companies never meet.",
        },
      ],
    },
    {
      id: "role",
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "As **team leader** I turned scattered ideas into one direction, coordinated roles and the schedule through to the final presentation, and applied the team's feedback — including **cutting features** (such as translation) so only the core remained.",
          ],
        },
        {
          type: "list",
          title: "How the team of six split the work",
          items: [
            "**Team lead (me)** — refined the project, managed the team's flow and folded feedback into the concept.",
            "**Prototype & system (three members)** — built the PlanMate scenario as clickable screens and designed the criteria → AI first pass → evaluation and decision structure.",
            "**Ideas & story (two members)** — organised the Empathy Map and Priority Map results and connected the problem definition to the final concept.",
          ],
        },
      ],
    },
    {
      id: "exploration",
      title: "Design-thinking process",
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "We first asked what companies actually look for. They hire international talent for **overseas expansion**, **local market understanding** and **team diversity** — and worry about visas (E-7 eligibility), long-term retention, the Korean used at work and administrative load.",
          ],
        },
        {
          type: "list",
          title: "Five core skills companies need",
          ordered: true,
          items: [
            "**Job expertise** — applying what you studied to real work.",
            "**Organisational fit** — adapting to how Korean teams work.",
            "**Working Korean** — reports, meetings and customer replies.",
            "**Problem solving** — asking and solving in unfamiliar situations.",
            "**Global connection** — linking Korea with overseas markets.",
          ],
        },
        {
          type: "callout",
          tone: "note",
          title: "Our definition",
          body: "Top talent is not “the person with the best specs” — it is someone with real job skills who will adapt to *our* organisation and contribute for a long time.",
        },
        {
          type: "prose",
          paragraphs: [
            "Our persona, **Ayana** (fictional), is a 24-year-old fourth-year student from Kazakhstan with TOPIK level 6, IELTS 8 and a double major in technology management and economics. *“I want to work at a Korean company in a role that connects technology and business.”* She has the specs, but gets rejected at the document stage for lacking Korean internship experience — and never hears why.",
          ],
        },
        {
          type: "list",
          title: "Empathy map: what candidates say, think, do and feel",
          items: [
            "**Say** — “I did projects, but I don't know how to show them.” · “Even with TOPIK 6, many people can't find a job.”",
            "**Think** — “With the same conditions, a Korean company will pick a Korean.” · “Will they count experience abroad that is hard to prove on paper?”",
            "**Do** — keep applying to many companies; look up which certificates and TOPIK prep they need; build Korean work experience through internships and part-time jobs.",
            "**Feel** — afraid the visa will run out before finding a job; frustrated that there is nowhere to use their major; worn out by applications with no result.",
          ],
        },
        {
          type: "decision",
          title: "Reframing the challenge: from automation to evidence",
          problem: "Our first “How might we” was: *How might AI automatically find the global talent a company wants and connect them all the way to hiring?*",
          alternatives: ["**HMW ① — AI automatic hiring** (put on hold): fast, but it asks companies to trust a black box with the decision."],
          decision: "**HMW ② — evidence-based skill checks**: *How might a company check an international candidate's real skills with a work task built on its own job criteria, and hire with confidence based on that evidence?*",
          constraints: [
            "**Trust over automation** — hiring managers do not struggle to *find* people; they lack evidence they can trust.",
            "**Different criteria per company** — the same candidate should score differently depending on each job's skills and weights.",
            "**People decide** — the AI produces evidence; the hiring manager makes the final call.",
          ],
          result: "Every later step of BeNext follows from HMW ②: company-set criteria, realistic tasks, evidence quoted from the candidate's own work, and a human decision.",
        },
        {
          type: "pipeline",
          caption: "From the Priority Map to BeNext: each selected idea became one step of the first-round assessment.",
          steps: [
            { title: "Skills & task setup", detail: "Company", body: "From *AI skill-based matching · AI-generated work tasks*: the company picks five skills and their weights, and AI drafts the task." },
            { title: "Work task", detail: "Candidate", body: "From *job simulation tasks like real work*: a 60-minute task plus a short Korean message to the team lead." },
            { title: "Follow-up question", detail: "Candidate", body: "From *re-checking project experience with AI*: one question generated from the candidate's own submission checks that they understand it." },
            { title: "Game-style simulation", detail: "Candidate", body: "From *AI-use test · reading the room · Korean teamwork simulation*: catch errors in an AI draft, report in Korean, handle an urgent client." },
            { title: "Endorsement", detail: "Recommender", body: "From *3-step verification · multilingual reference check*: a professor or mentor endorses one skill they saw directly, verified by email." },
            { title: "Blind weighted score", detail: "Company", body: "From *Candidate A vs B — same TOPIK 6, different skills*: name and nationality hidden, scored with the company's own weights." },
            { title: "Report & Work Passport", detail: "Company", body: "From *a verified skill passport*: evidence per skill for the company, the decision stays with the manager, confirmed badges go to the candidate." },
          ],
        },
      ],
    },
    {
      id: "system-design",
      blocks: [
        {
          type: "architecture",
          title: "Hiring flow in three stages",
          direction: "down",
          layers: [
            { id: "input", label: "Who acts" },
            { id: "ai", label: "BeNext AI" },
            { id: "output", label: "What it produces" },
          ],
          nodes: [
            { id: "company", label: "Company", detail: "1 · before hiring", layer: "input", kind: "user", description: "Enters the job, a real problem the team faced, five skills with weights and the Korean level the role needs (A, B or C)." },
            { id: "candidate", label: "Candidate & recommender", detail: "2 · application", layer: "input", kind: "user", description: "The candidate completes the work task, the follow-up question and the game-style simulation. A recommender endorses one skill they saw directly." },
            { id: "manager", label: "Hiring manager", detail: "3 · decision", layer: "input", kind: "user", description: "Reads the evidence report and decides whether to invite the candidate to an interview." },
            { id: "gen", label: "Task & criteria generation", detail: "draft → approve → lock", layer: "ai", kind: "ai", description: "Turns the real problem into a task, a simulation and evaluation criteria. The manager approves the draft, and then it is locked." },
            { id: "eval", label: "Simulation & follow-up", detail: "level per skill", layer: "ai", kind: "ai", description: "Checks whether the candidate catches the mistakes in AI drafts and rates each skill. If three runs of the AI judge disagree, the skill is marked **Uncertain**." },
            { id: "report", label: "Evidence report & score", detail: "quotes · weights", layer: "ai", kind: "ai", description: "Quotes the candidate's answers for each skill, calculates the score with the company's weights and suggests interview questions." },
            { id: "same", label: "Same task, same criteria", detail: "for every candidate", layer: "output", kind: "process", description: "Every candidate is assessed on the same locked task and criteria." },
            { id: "feedback", label: "Feedback draft", detail: "for every candidate", layer: "output", kind: "process", description: "Each candidate gets feedback — sent only after the hiring manager reviews it." },
            { id: "blind", label: "Blind evidence report", detail: "decision · audit log", layer: "output", kind: "process", description: "Name, nationality, photo and university stay hidden. The manager's decision and the AI's output are both recorded in an audit log." },
          ],
          edges: [
            { from: "company", to: "gen" },
            { from: "gen", to: "same" },
            { from: "candidate", to: "eval" },
            { from: "eval", to: "feedback" },
            { from: "manager", to: "report" },
            { from: "report", to: "blind" },
          ],
          caption: "Built into every stage: a visa employability check, blind evaluation, and the rule that **the AI provides evidence only — people decide**.",
        },
        {
          type: "list",
          title: "How BeNext differs from usual hiring",
          items: [
            "**Criteria differ by company** — usually one shared system standard. Here the company sets the skills, the weights and the Korean level it really needs, so the same candidate can score differently at different companies.",
            "**Evidence, not sentences** — usually CV text is analysed. Here the work task, follow-up question and workplace simulation show actual behaviour.",
            "**Checking the AI is a skill** — usually AI use is ignored. Here AI is allowed, and catching and fixing mistakes in an AI draft is part of the evaluation.",
            "**Evidence and feedback, not just a score** — usually it ends with a score or pass/fail. Here every skill is backed by a quoted answer, and every candidate receives feedback the manager has reviewed.",
          ],
        },
      ],
    },
    {
      id: "features",
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "The prototype follows a fictional company, **PlanMate**, hiring a **Junior Service Planner**, and one candidate — **Candidate 07** — through all seven steps. It runs in the browser in English and Korean.",
          ],
        },
        {
          type: "zoom",
          image: img("/assets/projects/benext/setup.webp", "BeNext step 1: the company enters the role and a real problem, weights five skills, picks Korean level B, and the AI drafts the task"),
          caption: "Step 1 · Company setup, after pressing “Draft the task and simulation with AI”.",
          regions: [
            { x: 2, y: 8.8, w: 47.2, h: 24.5, title: "A real problem, not a test bank", body: "The company describes a problem its team actually faced. Confidential numbers are left out — the AI replaces them with fictional data." },
            { x: 2, y: 35.2, w: 47.2, h: 44.1, title: "Skills and weights per company", body: "Pick the skills the role needs and set how much each counts (here 25 / 20 / 15 / 20 / 20, total 100%). Each skill shows how it is measured: task, simulation or AI-use log." },
            { x: 2, y: 80.6, w: 47.2, h: 18.6, title: "Korean the role really needs", body: "Not a TOPIK level, but what the person has to do in Korean: **A** follows and responds, **B** explains own work, **C** leads communication." },
            { x: 50.9, y: 9.8, w: 47.1, h: 17.9, title: "AI turns it into a task", body: "The draft scenario and sample data come from the team's problem. It stays marked *Draft · not approved*." },
            { x: 50.9, y: 34.5, w: 47.1, h: 28.2, title: "Criteria and missions from the chosen skills", body: "Each skill gets a “strong” description, and the three simulation missions are mapped to the skills they measure." },
            { x: 50.9, y: 63.1, w: 47.1, h: 5.1, title: "Approve, then lock", body: "Once the manager approves, the task is locked: every candidate gets the same task and criteria." },
          ],
        },
        {
          type: "zoom",
          image: img("/assets/projects/benext/task.webp", "BeNext step 2: a 60-minute work task with sample data, user comments, evaluation criteria and three deliverables"),
          caption: "Step 2 · Work task — which onboarding problem should PlanMate fix first? (sample answers filled in)",
          regions: [
            { x: 2, y: 14.5, w: 47.2, h: 50.7, title: "A first-week problem with data", body: "Engineering can fix only one of two onboarding problems. Fictional weekly numbers and real-sounding user comments in Korean and English are the evidence to work from." },
            { x: 2, y: 67.3, w: 47.2, h: 29.7, title: "Criteria are shown up front", body: "Candidates see exactly how they will be judged (weak · solid · strong), plus a small glossary of Korean work terms." },
            { x: 50.9, y: 16.3, w: 47.1, h: 18.6, title: "Recommendation in English or Korean", body: "The thinking can be written in either language, so language level does not hide reasoning." },
            { x: 50.9, y: 36, w: 47.1, h: 17, title: "A short Korean message", body: "3–5 sentences to the team lead. What counts is a clear purpose, a polite register and a concrete request — native-like Korean is not required." },
            { x: 50.9, y: 54.8, w: 47.1, h: 29.9, title: "AI-use log", body: "Using AI is allowed. Candidates note what they asked, what they kept, changed or rejected, and how they checked it." },
          ],
        },
        {
          type: "features",
          items: [
            {
              kicker: "Step 3 · about 10 minutes",
              title: "A follow-up question about your own work",
              body: "The AI writes one question from the candidate's submission — here: *which assumption, if wrong, would make you switch to option A?* It checks that the candidate owns the reasoning. Every candidate gets one question in the same format and time limit.",
              image: img("/assets/projects/benext/followup.webp", "BeNext step 3: a follow-up question generated from the candidate's submission"),
            },
            {
              kicker: "Step 4 · Mission 1 — summary",
              title: "Catch the AI's mistakes",
              body: "A game-style first workday with an inbox, a timer and an AI assistant. The team lead asks for a three-line summary of user comments; the AI's summary contains a made-up “80%” and a false claim. The candidate taps the sentences they don't trust.",
              image: img("/assets/projects/benext/sim-m1.webp", "BeNext simulation mission 1: the candidate flags two wrong sentences in the AI summary"),
              points: ["Not every inbox message is a mission — choosing priorities is part of it."],
            },
            {
              kicker: "Step 4 · Mission 2 — report",
              title: "Rewrite a casual AI draft for the reader",
              body: "After the meeting, the lead wants the decisions in Korean to forward to the director. The AI's draft is in casual speech (반말); the test is whether the candidate adapts it into a polite report.",
              image: img("/assets/projects/benext/sim-m2.webp", "BeNext simulation mission 2: rewriting the AI's casual Korean draft as a polite report"),
            },
            {
              kicker: "Step 4 · Mission 3 — urgent",
              title: "Handle an urgent overseas client",
              body: "A client in Tokyo says 30 new staff can't receive the SMS code before Monday. The candidate picks a response and replies — and should flag the AI draft that promises a fix by tomorrow and an unapproved “one month free”.",
              image: img("/assets/projects/benext/sim-m3.webp", "BeNext simulation mission 3: choosing a response for an overseas client and flagging the AI's unapproved promise"),
            },
            {
              kicker: "Step 5 · about 5 minutes",
              title: "One endorsement, one real moment",
              body: "A professor, mentor, manager or teammate endorses **one** skill they saw directly and describes one specific moment — no star ratings. It is verified through a school or work email and shown separately: it never changes the score, and having none is never a reason to reject, because many international students have fewer local contacts.",
            },
          ],
        },
        {
          type: "zoom",
          image: img("/assets/projects/benext/scoring.webp", "BeNext step 6: blind candidate table with skill levels, weights and weighted scores"),
          caption: "Step 6 · Candidates & scoring for six sample submissions.",
          regions: [
            { x: 2, y: 1, w: 50, h: 23, title: "Blind until interviews", body: "Name, nationality, photo and university stay hidden until the manager decides on interviews." },
            { x: 2, y: 33, w: 40, h: 24, title: "The company's own weights", body: "Each column carries the weight set in Step 1. Change the weights there and every score here changes." },
            { x: 62, y: 33, w: 36, h: 46, title: "Candidate 07: 90", body: "Strong / Solid / Solid / Strong / Strong becomes **90** (Strong 100 · Solid 70 · Weak 40, times the weights) — a candidate who did not stand out on a CV. One skill is flagged *Uncertain* for a human check." },
            { x: 2, y: 82, w: 48, h: 14, title: "Rules written on the screen", body: "The weighted-score formula and what *Uncertain* means (three AI runs disagreed). On screen it also says *No AI used* is not a weakness, and endorsements are context only. Filters pick out uncertain judgments and Korean to check." },
          ],
        },
        {
          type: "zoom",
          image: img("/assets/projects/benext/report.webp", "BeNext step 7: the final evidence report for Candidate 07"),
          caption: "Step 7 · The final report for Candidate 07.",
          regions: [
            { x: 2, y: 0.5, w: 50, h: 11, title: "You make the decision", body: "Identity stays hidden, and the AI does not recommend. The manager reads the evidence and chooses: invite to interview, need more info, or not this time." },
            { x: 2, y: 23.5, w: 45, h: 8.8, title: "Evidence quotes — and gaps", body: "Each skill quotes the candidate's own sentence and shows what is missing: here, the overseas-verification comments were not used in the main argument." },
            { x: 2, y: 33.3, w: 45, h: 8.8, title: "Uncertain, said openly", body: "The AI judged this skill three times with different results (Solid twice, Strong once), so it asks the manager to check." },
            { x: 2, y: 53.2, w: 45, h: 10.8, title: "AI at work, evidenced", body: "What the candidate asked the AI, what they kept or rejected, and how they checked — plus the AI mistakes they flagged in the simulation." },
            { x: 73.2, y: 12.4, w: 24.8, h: 20.1, title: "Weighted score: 90 / 100", body: "The score breaks down by skill with PlanMate's weights. Endorsements and “No AI used” never change it." },
            { x: 73.2, y: 33.6, w: 24.8, h: 32, title: "Simulation results & interview prep", body: "All three missions passed, the follow-up answer with an observation, and suggested interview questions built from the candidate's gaps." },
            { x: 73.2, y: 78.2, w: 24.8, h: 20.2, title: "Feedback and audit log", body: "A feedback draft is sent only after the manager reviews it, and the audit log records when the report was generated, opened and decided." },
          ],
        },
        {
          type: "device",
          images: [img("/assets/projects/benext/mobile.webp", "The BeNext prototype on a phone, in Korean")],
          caption: "The same prototype on a phone, in Korean.",
        },
      ],
    },
    {
      id: "results",
      title: "Expected impact",
      blocks: [
        {
          type: "list",
          title: "What changes with BeNext",
          items: [
            "**Employers** (HR, hiring leads) — *now:* no basis to judge international candidates, and no criteria for a first international hire. *With BeNext:* compare candidates on their own company's criteria, with evidence per skill and interview questions before the interview.",
            "**Candidates** (international students and graduates) — *now:* judged only by proxies like TOPIK and university name, with no chance to show real skill. *With BeNext:* show skill on real work, and get reviewed feedback even when rejected.",
            "**The hiring process** — *now:* decided mainly by documents and TOPIK. *With BeNext:* fairer through blind review and identical criteria, with both the AI's output and the human decision on record.",
          ],
        },
        {
          type: "callout",
          tone: "status",
          title: "Not yet piloted",
          body: "These are expected effects. A pilot with a real company would measure **interview conversion rate**, **time to hire** and **candidate satisfaction**.",
        },
      ],
    },
    {
      id: "reflection",
      blocks: [
        {
          type: "reflection",
          learned: [
            "**From finding to judging** — we started with “how to find outstanding international talent”, but from the company's side the real problem was having no evidence to judge who fits *their* team and will stay.",
            "**From adding to keeping only what's needed** — cutting the translation feature after team feedback taught us that good ideas come from keeping only what fits the user's real situation.",
            "**From accuracy to fairness and verification** — a service where AI evaluates people needs fairness and verification as much as accuracy.",
          ],
          next: "Test these ideas in a pilot with a real company. Our motto: *“One time working together beats a hundred CVs.”*",
        },
      ],
    },
  ],
};
