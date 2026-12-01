import { img } from "../assets";
import type { Project } from "../types";

const dashboard = img(
  "/assets/projects/tableau/dashboard.webp",
  "Tableau dashboard: top-15 nationality ranking, world map, ranking changes 2021–2026, visa shares per year and student-visa shares by country, with filters",
);

export const tableau: Project = {
  slug: "tableau-visualization",
  index: "09",
  title: "Foreign Residents in Korea",
  subtitle: "An interactive Tableau dashboard on nationality and visa trends, 2021–2026",
  summary: "Five connected views — ranking, map, rank changes, visa shares and student visas — that let you move from one question about Korea's foreign population to the next.",
  categories: ["data-science"],
  status: "personal",
  tone: "warm-gray",
  highlight: { label: "Linked views", value: "5" },
  role: "Design and analysis (individual)",
  type: "Self-directed visualisation project",
  stack: ["Tableau", "Tableau Public"],
  links: [],
  cover: dashboard,
  completeness: "core",
  sections: [
    {
      id: "overview",
      blocks: [
        {
          type: "prose",
          lead: true,
          paragraphs: [
            "A single Tableau dashboard that answers three connected questions about foreigners in South Korea: **where they come from**, **which visas they hold**, and **how that has changed from 2021 to 2026**.",
          ],
        },
        {
          type: "metrics",
          items: [
            { label: "Period", value: "2021–26", context: "Yearly data, as of June 2026" },
            { label: "Nationalities ranked", value: "15", context: "Top nationalities by count, every year" },
            { label: "Linked views", value: "5", context: "Ranking, map, rank changes, visa shares, student visas" },
            { label: "Filters", value: "4", context: "Year, visa field, visa type and country" },
          ],
        },
      ],
    },
    {
      id: "motivation",
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Living and studying in South Korea made me curious about the diversity of its international population. I wanted to understand where foreign residents come from, what types of visas they hold, and how these patterns have changed over time.",
            "Rather than presenting population statistics in isolation, I designed an interactive dashboard that lets people explore the relationships between nationality, visa category and change over time — and, as an international student myself, see where students like me fit in.",
          ],
        },
        {
          type: "callout",
          tone: "question",
          body: "Where do foreigners in Korea come from, which visas do they hold, and how has that changed since 2021?",
        },
      ],
    },
    {
      id: "data",
      blocks: [
        {
          type: "architecture",
          title: "From data to dashboard",
          direction: "down",
          layers: [
            { id: "raw", label: "Source" },
            { id: "prep", label: "Preparation" },
            { id: "agg", label: "Aggregation" },
            { id: "viz", label: "Visualisation" },
            { id: "dash", label: "Dashboard" },
          ],
          nodes: [
            { id: "raw", label: "Raw data", detail: "2021–2026 · as of June 2026", layer: "raw", kind: "database", description: "Yearly counts of foreigners in South Korea by nationality and visa type." },
            { id: "prep", label: "Data preparation", detail: "year · nationality · visa field · visa code", layer: "prep", kind: "process", description: "Structuring the records around the four dimensions every view uses: year, nationality, visa field (B to G) and detailed visa code." },
            { id: "agg", label: "Country & visa aggregation", detail: "yearly totals and ranks", layer: "agg", kind: "process", description: "Counts summed by nationality, visa field and year; each year's top 15 nationalities ranked for comparison." },
            { id: "viz", label: "Visualisation", detail: "5 chart types", layer: "viz", kind: "frontend", description: "A ranked bar chart, a world map, a ranking (bump) chart, 100% stacked bars for visa shares and stacked bars for student visas." },
            { id: "dash", label: "Interactive dashboard", detail: "Tableau Public", layer: "dash", kind: "frontend", description: "The five views on one canvas, connected by year, visa-field, visa and country filters." },
          ],
          edges: [
            { from: "raw", to: "prep" },
            { from: "prep", to: "agg" },
            { from: "agg", to: "viz", label: "country · visa · year" },
            { from: "viz", to: "dash", label: "linked by filters" },
          ],
        },
        {
          type: "list",
          title: "Methodology",
          items: [
            "**Period:** yearly data from 2021 to 2026 (the 2026 figures as of June).",
            "**Nationality-based analysis:** counts per country, with each year's top 15 ranked.",
            "**Visa classification:** visa fields B to G — from short-term categories to long-term residence, employment and study — and the detailed codes inside them, such as F-4 or D-2.",
            "**Aggregation and ranking:** totals by country, visa and year, and yearly ranks for comparing years.",
            "**Geographic view:** counts placed on a world map.",
            "**Interactive filtering:** year, visa field, visa type and country filters shared across the views.",
          ],
        },
        {
          type: "callout",
          tone: "note",
          title: "Reading the total",
          body: "The large total on the map adds up every record that matches the active filters, across the selected years — in the screenshot, the short-term **B** visa field is selected. It is a filtered sum, not the number of foreign residents living in Korea. Because the visa fields include short-term categories, the dashboard describes foreigners in Korea by visa type, not only long-term residents.",
        },
      ],
    },
    {
      id: "design",
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "The dashboard is laid out as a path of questions rather than a grid of charts: **who** is here (ranking), **where** they come from (map), **how it changed** (rank changes), **with which visas** (visa shares) and, finally, **who comes to study** (student visas). The filters on the right apply to the whole path, so a question asked in one view carries into the next.",
          ],
        },
        {
          type: "annotated",
          image: dashboard,
          caption: "Select a number to see what each view answers. Dashboard design inspired by Melia Putri Handayani on LinkedIn.",
          annotations: [
            { x: 0, y: 8, w: 43, h: 31, title: "Who is here?", body: "Top-15 nationalities as a ranked bar chart, with a year selector beside it." },
            { x: 42, y: 9, w: 35, h: 42, title: "Where do they come from?", body: "A world map with counts per country, so regions stand out at a glance." },
            { x: 0, y: 39, w: 41, h: 56, title: "How did it change?", body: "A bump chart following every country's rank from 2021 to 2026." },
            { x: 42, y: 51, w: 35, h: 16, title: "With which visas?", body: "Each year's visa codes as shares of 100%, so composition can be compared across years." },
            { x: 42, y: 68, w: 35, h: 26, title: "Who comes to study?", body: "Student-related D visas by country, split into D-2, D-4, D-10 and other D codes." },
            { x: 77, y: 12, w: 16, h: 62, title: "Filters and legend", body: "Visa field, visa type and country filters, and a shared colour legend for nationalities." },
          ],
        },
      ],
    },
    {
      id: "exploration",
      blocks: [
        {
          type: "features",
          items: [
            {
              kicker: "01 — Nationality ranking",
              title: "Comparing nationalities, year by year",
              image: img("/assets/projects/tableau/crop-ranking.webp", "Bar chart of the top 15 nationalities with a year selector from 2021 to 2026"),
              question: "Which nationalities are the largest groups — and does that hold in every year?",
              body: "A sorted bar chart makes the gap between the largest groups and the rest obvious. The year selector beside it re-ranks the bars for any year from 2021 to 2026, so the same comparison can be repeated across time.",
            },
            {
              kicker: "02 — Geographic distribution",
              title: "Seeing the map behind the numbers",
              image: img("/assets/projects/tableau/crop-map.webp", "World map shaded by count of foreigners in South Korea per country, with a total counter"),
              question: "Which parts of the world are represented in Korea's international population?",
              body: "Shading every country by its count turns a long list into regions you can see at once. Labels give the exact values, and the map responds to the same visa and year filters as the other views.",
            },
            {
              kicker: "03 — Changes in ranking",
              title: "Following every country from 2021 to 2026",
              image: img("/assets/projects/tableau/crop-bump.webp", "Bump chart of ranks 1 to 15 for each nationality from 2021 to 2026"),
              question: "Which countries are rising or falling — not just how big they are?",
              body: "A bump chart shows rank instead of size, so a country that climbs from 12th to 9th is as visible as one at the top. Crossing lines mark the years where positions changed.",
            },
            {
              kicker: "04 — Visa composition",
              title: "How the mix of visas shifts",
              image: img("/assets/projects/tableau/crop-visa-share.webp", "100% stacked bars of visa codes per year, with the F-4 share labelled from 2021 to 2025"),
              question: "Which visa categories make up the total, and is that mix changing?",
              body: "Each year becomes one 100% bar divided by visa code. Comparing bars vertically shows how the share of each category moves over time, independent of the total size.",
            },
            {
              kicker: "05 — International students",
              title: "Where student visas come from",
              image: img("/assets/projects/tableau/crop-student-visas.webp", "Stacked bars of student-related D visas by country, split into D-2, D-4, D-10 and other D"),
              question: "Which countries send the most students — and for degrees or for language study?",
              body: "This view narrows the dashboard to the visas closest to my own experience. Splitting the D category into D-2 (degree study), D-4 (general and language training), D-10 (job seeking) and other D codes shows not just how many students come from a country, but what they come to do.",
            },
            {
              kicker: "06 — Interactive filtering",
              title: "One set of filters for every question",
              question: "What changes if I look at a single year, visa field or country?",
              body: "Year, visa field, visa type and country filters drive the connected views. Selecting a visa field, for example, changes what the ranking, map and total describe — so a broad overview becomes a specific question in a single click.",
            },
          ],
        },
        {
          type: "zoom",
          image: dashboard,
          caption: "The filter controls, magnified from the dashboard.",
          regions: [
            { x: 0, y: 11, w: 9, h: 19, title: "Year", body: "Picks the year for the ranking view, from 2021 to 2026." },
            { x: 77, y: 12, w: 15, h: 19, title: "Visa field", body: "Switches between all visas and the fields B to G. Here the short-term **B** field is selected." },
            { x: 77, y: 31, w: 15, h: 10, title: "Visa type and country", body: "Drop-downs that narrow the views to a single visa code or a single nationality." },
            { x: 77, y: 42, w: 12, h: 31, title: "Shared legend", body: "One colour per nationality, used consistently across the ranking, the bump chart and the student-visa view." },
          ],
        },
      ],
    },
    {
      id: "insights",
      blocks: [
        {
          type: "list",
          title: "What the dashboard shows",
          items: [
            "**Concentration at the top:** in the ranking view, the largest group (China, including Korean-Chinese) is far ahead of every other nationality, with Vietnam second.",
            "**Stable leaders, moving middle:** the top two ranks stay the same in every year from 2021 to 2026, while positions further down the list cross frequently.",
            "**A shifting visa mix:** the F-4 segment labelled in the visa-composition view shrinks every year, from about 24% of the total in 2021 to about 20% in 2025.",
            "**Different reasons to study:** Vietnam has the largest share of student-related D visas, with a large D-4 (language training) component; China's student visas are mostly D-2 (degree programmes).",
            "**Place and time together:** the map shows where people come from, the bump chart how that changes — together they separate countries that are large from countries that are growing.",
            "**From overview to specific question:** with the filters, the same five views can answer narrower questions, such as which countries lead a particular visa field in a particular year.",
          ],
        },
        {
          type: "callout",
          tone: "note",
          body: "These observations describe the dashboard as shown; exact values depend on the active filters.",
        },
      ],
    },
    {
      id: "learned",
      blocks: [
        {
          type: "reflection",
          learned: [
            "Effective data visualisation is not simply about presenting numbers. It is about choosing the right visual structure, connecting related information, and helping people move naturally from one analytical question to another.",
            "Through Tableau, I learned to approach a visualisation from the perspective of the person exploring the data, rather than only from the perspective of the analyst preparing it.",
            "Choosing chart types by question — rank, size, share or change — mattered more than any single chart's styling.",
            "Composition is part of the analysis: placing the views in reading order turned five charts into one story, and shared filters turned that story into something people can explore and use for decisions.",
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
          title: "Proposed improvements",
          body: "None of the items below are implemented yet.",
        },
        {
          type: "list",
          items: [
            "Automate data preparation and periodic updates.",
            "Extend the analysis as new official data becomes available.",
            "Strengthen year-over-year trend analysis beyond rank changes.",
            "Add more detailed comparisons within visa categories.",
            "Explore regional distributions within South Korea, if suitable data is available.",
            "Share the interactive dashboard directly from this portfolio.",
            "Explore forecasting methods for future demographic trends.",
          ],
        },
      ],
    },
  ],
};
