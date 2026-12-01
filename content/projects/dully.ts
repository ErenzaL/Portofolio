import { img } from "../assets";
import type { Project } from "../types";

export const dully: Project = {
  slug: "dully",
  index: "04",
  title: "Dully",
  subtitle: "A private AI assistant that lives on my Mac desktop",
  summary: "A Tauri desktop app with a local FastAPI backend and SQLite: chat, personal memory, calendar, read-only Gmail, tasks and meeting reminders — reached from a mascot in the corner of the screen.",
  categories: ["ai-llm", "full-stack"],
  status: "personal",
  tone: "bronze",
  highlight: { label: "Assistant tools", value: "17" },
  period: "2026",
  role: "Solo — design, desktop app and backend",
  type: "Personal project",
  stack: ["Tauri 2", "Rust (objc2, EventKit)", "React 19", "TypeScript", "Python", "FastAPI", "SQLite", "Gemini / Groq", "Gemini embeddings", "Google OAuth"],
  links: [{ kind: "github", label: "GitHub", href: "https://github.com/ErenzaL/personal-ai-assistant" }],
  cover: img("/assets/projects/dully/desktop.webp", "Dully on a Mac desktop: the chat panel open above the duck mascot in the bottom-right corner, proposing a calendar event"),
  preview: img("/assets/projects/dully/folder-bg.webp", "The Dully chat panel on a Mac desktop"),
  mascot: img("/assets/projects/dully/mascot.webp", "Dully, a duck mascot in a pink blazer holding a laptop"),
  completeness: "core",
  sections: [
    {
      id: "overview",
      blocks: [
        {
          type: "prose",
          lead: true,
          paragraphs: [
            "Dully is the assistant I built for myself and use every day. A small duck mascot waits in the bottom-right corner of my Mac; one click opens a chat panel where I ask about my day, book events, manage tasks and read email in plain language. Everything runs on my own Mac — only the text needed to answer a question is sent to the language model.",
          ],
        },
        {
          type: "metrics",
          items: [
            { label: "Assistant tools", value: "17", context: "Tasks, calendar and Gmail tools the model can call" },
            { label: "REST endpoints", value: "34", context: "In the local FastAPI backend" },
            { label: "Capabilities", value: "6", context: "Chat, memory, calendar, Gmail, tasks, reminders" },
          ],
        },
        {
          type: "callout",
          tone: "privacy",
          title: "Local-first",
          body: "Conversations, memories, tasks, settings, API keys and the Gmail token stay on my Mac, and the backend only listens on `127.0.0.1`. What leaves: the message and its relevant context to the LLM provider, and read-only Gmail requests to Google. No analytics, no accounts, no server of my own.",
        },
      ],
    },
    {
      id: "motivation",
      title: "Why I built it — and how I use it",
      blocks: [
        {
          type: "list",
          items: [
            "**My data should stay mine.** Cloud assistants keep chats and personal facts on someone else's servers — Dully keeps them in a SQLite file on my Mac.",
            "**Too much app switching.** Calendar, Gmail and to-dos each live in their own app, and every check breaks my focus — Dully handles all three from one mascot I can reach from any screen, even over full-screen apps.",
            "**Assistants that forget me.** Every new chatbot session starts from zero — Dully learns durable facts from normal conversation and recalls them by meaning.",
          ],
        },
        {
          type: "pipeline",
          caption: "A normal day with Dully. It is open on my desktop all day, so it is the quickest way to check, plan and remember.",
          steps: [
            { title: "Morning", detail: "plan my schedule", body: "*“What's on today?”* Dully reads all my calendars and books new events — but only after I confirm them." },
            { title: "Midday", detail: "triage email", body: "*“Summarise my unread email.”* It reads and searches Gmail and drafts replies for me to copy; it never sends anything." },
            { title: "Afternoon", detail: "track tasks", body: "*“Add: submit my application by Friday.”* Tasks with due dates, priorities and checklists, from chat or the task panel." },
            { title: "Before meetings", detail: "get reminded", body: "*“Starts in 10 minutes: Project Meeting.”* The mascot bounces and a native notification appears, with snooze or dismiss." },
          ],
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
            { id: "mac", label: "You" },
            { id: "app", label: "Dully.app · Tauri 2" },
            { id: "backend", label: "Local backend · 127.0.0.1" },
            { id: "cloud", label: "macOS & cloud services" },
          ],
          nodes: [
            { id: "you", label: "You", detail: "hover · click · type", layer: "mac", kind: "user", description: "The mascot appears when the cursor touches the bottom-right edge; one click opens the chat." },
            { id: "caldb", label: "Calendar database", detail: "iCloud · Google · Exchange", layer: "cloud", kind: "device", description: "Whatever accounts macOS already syncs. Dully needs no calendar passwords or OAuth — macOS owns the permission." },
            { id: "notify", label: "Notification Center", detail: "native alerts", layer: "cloud", kind: "device", description: "Meeting reminders arrive as native notifications, alongside a popup above the mascot." },
            { id: "ui", label: "React UI", detail: "mascot · chat · panels", layer: "app", kind: "frontend", description: "React 19 and TypeScript in the Tauri webview: mascot, chat, tasks and settings. It calls the Rust core through Tauri commands, and executes calendar tools on the backend's behalf, because only the app can reach EventKit." },
            { id: "rust", label: "Rust core", detail: "window · EventKit · reminders", layer: "app", kind: "backend", description: "Edge activation and the menu bar, the EventKit bridge (objc2), the reminder thread, and a supervisor that starts the backend on a free port and restarts it if it crashes." },
            { id: "api", label: "FastAPI · chat orchestrator", detail: "34 endpoints · 17 tools", layer: "backend", kind: "backend", description: "Bound to 127.0.0.1 only. For each message it saves it, recalls memories, lets the model pick one of 17 tools, validates and runs it, then streams an answer written from the real result." },
            { id: "memory", label: "Memory", detail: "extract · recall", layer: "backend", kind: "ai", description: "A separate model call decides whether a message holds a durable fact to create, update or ignore. Memories are stored in SQLite, embeddings rank them, and at most 3 enter a prompt." },
            { id: "provider", label: "LLM provider layer", detail: "Gemini | Groq", layer: "backend", kind: "backend", description: "One interface with generate and stream. Adding a provider is one new file; API keys never leave the backend process." },
            { id: "db", label: "SQLite (WAL)", detail: "chats · memories · tasks", layer: "backend", kind: "database", description: "Conversations, messages, memories, tasks and settings in one local file, with numbered SQL migrations." },
            { id: "gmail", label: "Gmail API", detail: "OAuth · read-only", layer: "cloud", kind: "external", description: "Read-only scope: read, search and summarise. Dully never sends mail and never changes the mailbox." },
            { id: "llm", label: "LLM API", detail: "Gemini / Groq", layer: "cloud", kind: "ai", description: "Receives only the message and the context needed to answer it." },
          ],
          edges: [
            { from: "you", to: "ui" },
            { from: "rust", to: "caldb" },
            { from: "rust", to: "notify" },
            { from: "rust", to: "api", dashed: true },
            { from: "ui", to: "api" },
            { from: "api", to: "memory" },
            { from: "api", to: "db" },
            { from: "api", to: "provider" },
            { from: "provider", to: "llm" },
            { from: "api", to: "gmail" },
          ],
          dashedLegend: "Starts and restarts",
          caption: "Two local processes, one database and no server of my own. The UI talks to the backend over HTTP with streamed replies, and calendar tools run in the app, so the backend never touches a calendar credential. Select a component to see what it does.",
        },
        {
          type: "prose",
          paragraphs: ["**What happens when I send a message.** Every message goes through the same six steps, so the assistant can only describe what actually happened:"],
        },
        {
          type: "pipeline",
          caption: "In parallel, while the reply is being written, a separate model call decides whether the message contains a durable fact to remember — it adds no waiting time.",
          steps: [
            { title: "Save", detail: "SQLite", body: "The message is stored before anything else, so a failed reply never loses it." },
            { title: "Recall", detail: "max 3", body: "Relevant memories are ranked by embedding similarity; at most 3 join the prompt." },
            { title: "Select tool", detail: "LLM call 1", body: "The model picks a tool and its arguments — or none. It sees the last few turns, so *“move that one to Friday”* resolves." },
            { title: "Execute", detail: "validated", body: "Arguments are validated first, then the tool runs: tasks and Gmail on the server, calendar in the app." },
            { title: "Answer", detail: "LLM call 2", body: "The reply is written from the real result and streamed word by word." },
            { title: "Persist", detail: "UI", body: "The reply is saved, and confirmation cards and toasts appear in the panel." },
          ],
        },
      ],
    },
    {
      id: "features",
      blocks: [
        {
          type: "features",
          items: [
            {
              kicker: "01 — Always there",
              title: "One gesture away, never in the way",
              image: img("/assets/projects/dully/desktop.webp", "The Dully chat panel open above the mascot on a Mac desktop"),
              body: "The mascot stays hidden until the cursor touches the bottom-right edge of the screen, and showing it never steals keyboard focus from the app I'm using.",
              points: [
                "Floats above full-screen apps as a macOS accessory app, with no Dock icon — Show and Quit live in the menu bar",
                "One window, two sizes: a click grows it into the chat panel and keeps the corner fixed",
              ],
            },
            {
              kicker: "02 — Calendar",
              title: "My calendar, in plain language",
              image: img("/assets/projects/dully/calendar-chat.webp", "Dully answering ‘What do I have on my calendar today?’ with a design review, a project meeting and the gym"),
              body: "Dully reads every calendar macOS already syncs — iCloud, Google, Exchange — through Apple's EventKit, with no passwords or OAuth of its own.",
              points: ["Questions like *“what i have this week?”* work too: the model judges intent on every message instead of a keyword rule"],
            },
            {
              kicker: "03 — Memory",
              title: "A memory that learns, and that I control",
              image: img("/assets/projects/dully/memory-list.webp", "‘What Dully remembers’: a goal, preferences, a profile fact, projects and a routine, each with Edit and Forget"),
              body: "Dully learns durable facts from ordinary chat — an LLM decides to create, update or ignore, and merges updates instead of duplicating them. Memories are recalled by meaning, not keywords.",
              points: ["Everything is reviewable in Settings: edit or forget any memory, or turn memory off with one switch", "Sensitive facts are never saved as memories"],
            },
            {
              kicker: "04 — Tasks",
              title: "Tasks from chat or the panel",
              image: img("/assets/projects/dully/tasks-panel.webp", "The Tasks panel with Today, Upcoming and Completed tabs, due dates, checklists and progress"),
              body: "Nine task tools — create, update, complete, cancel, reopen, delete, checklist items, list and open panel — with due dates, priorities and checklists.",
              points: ["Follow-ups such as *“move that one to Friday”* are resolved from the last few turns"],
            },
            {
              kicker: "05 — Gmail & settings",
              title: "Read-only email, one compact settings panel",
              image: img("/assets/projects/dully/settings.webp", "The Settings panel: assistant name, open at login, pin to corner, response style, memory switch and saved memories"),
              body: "Gmail connects with Google OAuth on a read-only scope: Dully reads, searches and summarises email and drafts replies in chat for me to copy — it never sends and never changes the mailbox.",
              points: ["Settings hold the assistant's name and response style, memory review, calendars, reminder timing, notifications, launch at login and clearing local data"],
            },
          ],
        },
        {
          type: "zoom",
          image: img("/assets/projects/dully/calendar-confirm.webp", "Dully proposing ‘Study session with Mina’ on Wednesday, Nov 25, 10:00–11:00 AM, with a warning about an overlapping lecture and Confirm, Edit and Cancel buttons"),
          caption: "Human in the loop: creating an event from chat. Nothing is written until I press Confirm.",
          regions: [
            { x: 3, y: 15, w: 90, h: 25, title: "It asks first", body: "The model only proposes. It mentions the overlap and asks before anything changes." },
            { x: 4, y: 42, w: 90, h: 20, title: "Exact values come from code", body: "End time, date and calendar are computed in the app with real date arithmetic, and read-only calendars are never chosen." },
            { x: 6, y: 63, w: 87, h: 9, title: "Conflict check", body: "Real overlaps produce a warning; all-day entries and touching edges do not. A conflict never blocks." },
            { x: 6, y: 73, w: 40, h: 6, title: "Only Confirm writes", body: "The create-event command is reachable only from this button." },
          ],
        },
        {
          type: "zoom",
          image: img("/assets/projects/dully/reminder.webp", "A ‘Starts in 10 minutes: Project Meeting’ popup with Snooze 5 min, Snooze 10 min and Dismiss above the mascot, which shows a red badge"),
          caption: "A meeting reminder above the mascot, together with a native macOS notification.",
          regions: [
            { x: 43, y: 31, w: 46, h: 14, title: "10 minutes ahead", body: "A native thread reads the next 24 hours from EventKit and wakes when the calendar changes. No model and no backend are involved in the timing." },
            { x: 44, y: 46, w: 44, h: 8, title: "Snooze or dismiss", body: "Each alert is marked as sent before it is shown, so a restart can never repeat it, and the popup and the notification always agree." },
            { x: 66, y: 64, w: 24, h: 27, title: "The mascot gets my attention", body: "It bounces and shows a badge — and appears even when it was hidden." },
          ],
        },
        {
          type: "figures",
          columns: 2,
          images: [
            { ...img("/assets/projects/dully/memory-chat.webp", "Chat where I mention learning Rust, with a ‘Remembered: Started learning Rust for a side project’ toast"), caption: "A fact learned from ordinary chat, confirmed with a small toast." },
            { ...img("/assets/projects/dully/tasks-chat.webp", "Chat adding ‘Submit my internship application’ for Friday 5:00 PM with high priority"), caption: "“I've added…” appears only after the task row exists." },
          ],
        },
      ],
    },
    {
      id: "challenges",
      blocks: [
        {
          type: "decision",
          title: "Act first, then speak",
          problem: "Language models happily say *“I've added that”* when nothing was added — the worst failure for an assistant that manages my schedule.",
          decision: "Every message goes through tool selection first. The tool runs and returns `{ok, tool, data}` or an error code, and only then does a second call write the reply from that real result. Tool results are passed as plain-text notes, not JSON, so Gemini answers instead of imitating a function call.",
          result: "Confirmations such as *“I've added…”* only appear after the change exists, and failures are never described as success.",
          improve: "Switch to native function calling to save one model round-trip per message.",
        },
        {
          type: "decision",
          title: "Calendar access without passwords",
          problem: "The assistant's tools live in the Python backend, but calendar access needs macOS permission — and I didn't want to store any calendar credentials.",
          alternatives: ["A Swift helper binary — extra build tooling, signing, and a second, confusing permission entry", "An Objective-C shim — a third language for APIs that already have Rust bindings", "A custom Tauri plugin — packaging overhead the app didn't need"],
          decision: "Call EventKit directly from Rust (objc2), on one dedicated thread because EventKit is not thread-safe. Calendar tools are executed by the app: the backend asks for a result, the app runs it natively and posts it back once.",
          result: "iCloud, Google, Exchange and subscribed calendars work with macOS owning the permission. The backend only ever sees the event data the app chose to send.",
        },
        {
          type: "list",
          title: "Other problems I solved",
          items: [
            "**The mascot vanished over full-screen apps.** macOS fixes a window's Space rules when it is created, so the app switches to accessory mode before the window is built.",
            "**Keyword rules missed natural phrasing.** I removed the regex gate; the model judges intent on every message.",
            "**Embedding scores bunched together.** Similarity is used only to rank memories, and a cheap check decides whether to look at all.",
            "**The backend could crash.** The app starts it on a free port, waits for it to be healthy and restarts it if it dies.",
          ],
        },
      ],
    },
    {
      id: "future-work",
      blocks: [
        {
          type: "callout",
          tone: "status",
          title: "Version 1 is feature-complete",
          body: "Streaming chat, personal memory, calendar read and write, Gmail, tasks, reminders, settings, launch at login and a packaged release build.",
        },
        {
          type: "list",
          title: "What's next",
          items: [
            "**Native function calling** — replace the separate tool-selection call",
            "**Signed, notarised builds** — so macOS keeps permissions across updates",
            "**Hardened webview** — add a Content Security Policy to the interface",
            "**Beyond macOS** — Windows support; storage paths are already cross-platform",
          ],
        },
      ],
    },
  ],
};
