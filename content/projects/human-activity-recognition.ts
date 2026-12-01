import { img } from "../assets";
import type { Project } from "../types";

export const har: Project = {
  slug: "human-activity-recognition",
  index: "08",
  title: "Human Activity Recognition",
  subtitle: "Recognising six everyday activities from smartphone motion sensors",
  summary: "Statistical, peak and change-point features from 24 people’s motion signals, a subject-wise evaluation and a soft-voting ensemble with 92.0% test accuracy.",
  categories: ["data-science"],
  status: "academic",
  tone: "slate",
  highlight: { label: "Test accuracy", value: "92.0%" },
  period: "Mar 3 – Apr 17, 2026",
  role: "Analysis and modelling",
  type: "Unstructured Data Analysis course project",
  stack: ["Python", "pandas", "scikit-learn", "XGBoost", "LightGBM", "Jupyter"],
  links: [{ kind: "github", label: "GitHub", href: "https://github.com/ErenzaL/HAR_Data_Analysis" }],
  cover: img("/assets/projects/har/cover.webp", "92.0% test accuracy for the soft-voting ensemble, 91.1% Group K-Fold accuracy, 26 features and six activities"),
  completeness: "draft",
  sections: [
    {
      id: "overview",
      blocks: [
        {
          type: "prose",
          lead: true,
          paragraphs: [
            "Can a phone’s motion sensors tell whether you are walking, jogging, sitting, standing, or going up or down stairs? This course project covers the full path from raw 50 Hz signals to features, models and an honest evaluation.",
          ],
        },
        {
          type: "metrics",
          items: [
            { label: "Test accuracy", value: "92.0%", context: "Soft-voting ensemble on the test set" },
            { label: "Group K-Fold", value: "91.1% ± 2.6%", context: "Accuracy across group-based folds" },
            { label: "Features", value: "26", context: "Selected from 56 by LightGBM importance" },
          ],
        },
      ],
    },
    {
      id: "implementation",
      title: "Data & method",
      blocks: [
        {
          type: "pipeline",
          caption: "From raw sensor streams to a subject-independent evaluation.",
          steps: [
            { title: "Signals", detail: "50 Hz · 24 people", body: "Device-motion data — attitude, gravity, rotation rate and user acceleration — from 24 people performing six activities: walking, jogging, sitting, standing, upstairs and downstairs." },
            { title: "Sequences", detail: "360 samples", body: "Each recording of one person doing one activity becomes one sample, giving 360 sequences. Features are normalised per person." },
            { title: "Features", detail: "56", body: "Statistical summaries of signal magnitudes, peak statistics, change-point segments and six accelerometer-to-rotation interaction features." },
            { title: "Selection", detail: "56 → 26", body: "The 26 most important features according to a regularised LightGBM model." },
            { title: "Split by person", detail: "285 / 75", body: "Train and test sets are split by person, so the model is always tested on people it has never seen." },
            { title: "Ensemble", detail: "soft voting", body: "Random Forest, XGBoost and LightGBM combined by soft voting, validated with 5-fold Group K-Fold." },
          ],
        },
      ],
    },
    {
      id: "features",
      title: "Feature engineering",
      blocks: [
        {
          type: "code",
          filename: "Engineered interaction features",
          language: "python",
          code: `acc_rot_ratio
acc_rot_diff
acc_std_rot_std_ratio
acc_max_rot_max_ratio
acc_range
rot_range`,
          caption: "Interaction features comparing accelerometer and rotation-rate signals — ratios, differences and ranges that separate activities with similar motion energy.",
        },
      ],
    },
    {
      id: "experiments",
      blocks: [
        {
          type: "comparison",
          title: "Model comparison",
          columns: [{ key: "acc", label: "Test accuracy", better: "higher", format: "pct" }],
          rows: [
            { model: "Random Forest", values: { acc: 0.82 } },
            { model: "XGBoost", values: { acc: 0.87 } },
            { model: "LightGBM", values: { acc: 0.9 } },
            { model: "Soft-voting ensemble", detail: "RF + XGB + LGBM", values: { acc: 0.92 }, highlight: true, note: "Final" },
          ],
          chartKey: "acc",
          caption: "Test accuracy per model. Training accuracy reached 1.000, so the Group K-Fold score (91.1% ± 2.6%) is the more reliable estimate of how the ensemble generalises.",
        },
      ],
    },
  ],
};
