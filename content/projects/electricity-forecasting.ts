import { img } from "../assets";
import type { Project } from "../types";

export const electricity: Project = {
  slug: "electricity-forecasting",
  index: "06",
  title: "Building Electricity Forecasting",
  subtitle: "Predicting power consumption from building type, weather and time",
  summary: "Feature engineering and model comparison for the DACON 2025 power-consumption competition, ending in a stacking ensemble with 6.24% SMAPE.",
  categories: ["data-science"],
  status: "competition",
  tone: "olive",
  highlight: { label: "SMAPE", value: "6.24%" },
  period: "2025",
  role: "Feature engineering and modelling",
  type: "DACON AI competition project",
  stack: ["Python", "pandas", "scikit-learn", "XGBoost", "LightGBM", "Jupyter"],
  links: [{ kind: "github", label: "GitHub", href: "https://github.com/ErenzaL/power-consumption-prediction-by-building-type" }],
  cover: img("/assets/projects/electricity/cover.webp", "6.24% SMAPE for 100 buildings across ten building types, forecast hourly"),
  completeness: "draft",
  sections: [
    {
      id: "overview",
      blocks: [
        {
          type: "prose",
          lead: true,
          paragraphs: [
            "Electricity use is not just a function of the clock. It depends on what kind of building it is and on the weather. For the DACON 2025 competition I forecast hourly consumption for 100 buildings of ten types — department stores, hotels, hospitals, schools, data centres and more — from building, weather and time features.",
          ],
        },
        {
          type: "metrics",
          items: [{ label: "SMAPE", value: "6.24%", context: "Ensemble / stacking model on the test set", note: "Lower is better" }],
        },
      ],
    },
    {
      id: "implementation",
      title: "Feature engineering",
      blocks: [
        {
          type: "list",
          items: [
            "**Weather comfort:** cooling degree hours (base 26 °C over a 12-hour window), a temperature–humidity index and wind chill.",
            "**Daily context:** each day's maximum, mean and minimum temperature and its temperature range.",
            "**Time:** hour, weekday and month as cyclical sine/cosine features, plus a holiday flag for weekends and public holidays.",
            "**Building profile:** solar and energy-storage capacity features, and each building's typical consumption by hour.",
            "**Modelling:** a log-transformed target and separate models per building type, evaluated with SMAPE.",
          ],
        },
      ],
    },
    {
      id: "experiments",
      blocks: [
        {
          type: "comparison",
          title: "Model comparison",
          columns: [{ key: "smape", label: "SMAPE", better: "lower", unit: "%", format: "pct" }],
          rows: [
            { model: "Random Forest", values: { smape: 0.1248 } },
            { model: "XGBoost", values: { smape: 0.0932 } },
            { model: "LightGBM", values: { smape: 0.0801 } },
            { model: "Ensemble (stacking)", values: { smape: 0.0624 }, highlight: true, note: "Best" },
          ],
          chartKey: "smape",
          caption: "Test-set SMAPE per model. Each step from a single tree ensemble to boosting to stacking reduced the error; the stacking ensemble halves the Random Forest error.",
        },
        {
          type: "figure",
          size: "wide",
          image: img("/assets/projects/electricity/pipeline-original.webp", "Three-step project summary: data preprocessing and EDA, model training and comparison, interpretation and use"),
          caption: "Project flow: preprocessing and EDA, model training and comparison, then interpreting feature importance and forecasts.",
        },
      ],
    },
    {
      id: "reflection",
      blocks: [
        {
          type: "reflection",
          learned: [
            "In forecasting, understanding the data comes before choosing a model.",
            "The same electricity data gives different results depending on how building type, weather and time are combined.",
            "Predictions matter when they connect to decisions — energy efficiency and how a building is operated.",
          ],
        },
      ],
    },
  ],
};
