import { img } from "../assets";
import type { Project } from "../types";

export const ucfCrime: Project = {
  slug: "ucf-crime",
  index: "05",
  title: "UCF-Crime Anomaly Detection",
  subtitle: "Weakly supervised anomaly detection on long CCTV videos",
  summary: "A multiple-instance learning pipeline that scores 32 segments per video and highlights where something abnormal probably happens.",
  categories: ["computer-vision"],
  status: "academic",
  tone: "charcoal-blue",
  highlight: { label: "ROC-AUC", value: "0.8315" },
  role: "Pipeline, experiments and visualisation",
  type: "Academic project",
  stack: ["Python", "PyTorch", "OpenCV", "NumPy", "pandas", "scikit-learn", "Matplotlib", "Jupyter"],
  links: [{ kind: "github", label: "GitHub (EDA notebook)", href: "https://github.com/ErenzaL/Crime_Anomaly_Detection" }],
  cover: img("/assets/projects/ucf-crime/dashboard.webp", "VisionGuard demo dashboard: a CCTV feed, an alert score timeline and a camera wall"),
  preview: img("/assets/projects/ucf-crime/dashboard.webp", "CCTV dashboard preview"),
  completeness: "core",
  sections: [
    {
      id: "overview",
      blocks: [
        {
          type: "prose",
          lead: true,
          paragraphs: [
            "People cannot watch hours of CCTV footage continuously. This project asks whether a model can point a person to the few moments that are most likely to matter — using only video-level labels (“this video contains an anomaly somewhere”), not frame-by-frame annotations.",
          ],
        },
        {
          type: "metrics",
          items: [
            { label: "ROC-AUC", value: "0.8315", context: "Selected model: I3D two-stream (RGB + optical flow)" },
            { label: "Accuracy", value: "85.73%", context: "Same model, video-level classification" },
            { label: "Segments per video", value: "32", context: "Fixed-length segments for multiple-instance learning" },
          ],
        },
        {
          type: "callout",
          tone: "note",
          title: "Dataset",
          body: "UCF-Crime — real-world surveillance videos with video-level labels (Sultani, Chen & Shah, *Real-world Anomaly Detection in Surveillance Videos*, CVPR 2018).",
        },
      ],
    },
    {
      id: "problem",
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "The dataset I worked with holds 1,950 surveillance videos in normal and crime categories, typically 30 fps at 320×240 with a median length of about 78 seconds. Videos differ in length and are labelled only as *normal* or *anomalous* as a whole. A model therefore has to learn **where** inside a long video the abnormal event is, without ever being told. This is a weakly supervised problem, which is why the project uses multiple-instance learning: each video is a “bag” of segments, and the model learns that at least one segment of an anomalous video should score higher than every segment of a normal one.",
          ],
        },
      ],
    },
    {
      id: "system-design",
      blocks: [
        {
          type: "architecture",
          title: "Model architecture",
          direction: "down",
          layers: [
            { id: "data", label: "Input" },
            { id: "prep", label: "Preprocessing" },
            { id: "feat", label: "Feature extraction" },
            { id: "model", label: "Model" },
            { id: "out", label: "Output" },
          ],
          nodes: [
            { id: "videos", label: "UCF-Crime videos", detail: "video-level labels", layer: "data", kind: "database", description: "Long surveillance videos labelled only as *normal* or *anomalous* as a whole — no frame-level annotation." },
            { id: "seg", label: "Segmentation", detail: "32 segments / video", layer: "prep", kind: "process", description: "Every video is split into 32 fixed-length segments, so videos of different lengths share one input format." },
            { id: "c3d", label: "C3D", detail: "RGB · 3D convolutions", layer: "feat", kind: "ai", description: "Pretrained 3D CNN that extracts spatial and temporal features from consecutive frames." },
            { id: "i3d", label: "I3D", detail: "RGB, or RGB + optical flow", layer: "feat", kind: "ai", description: "Pretrained inflated 3D CNN. The two-stream version adds an optical-flow stream to capture motion." },
            { id: "mil", label: "MIL anomaly model", detail: "one score per segment", layer: "model", kind: "ai", description: "Multiple-instance learning: an anomalous video must contain at least one segment that scores higher than every segment of a normal video." },
            { id: "eval", label: "Evaluation", detail: "ROC-AUC · PR-AUC · accuracy", layer: "out", kind: "process", description: "Accuracy, ROC-AUC, PR-AUC and the confusion matrix on the test videos." },
            { id: "timeline", label: "Anomaly timeline", detail: "dashboard view", layer: "out", kind: "frontend", description: "Segment scores plotted against an alert threshold, so a person can jump straight to the suspicious part of a long video." },
          ],
          edges: [
            { from: "videos", to: "seg" },
            { from: "seg", to: "c3d" },
            { from: "seg", to: "i3d" },
            { from: "c3d", to: "mil", label: "features" },
            { from: "i3d", to: "mil", label: "features" },
            { from: "mil", to: "eval" },
            { from: "mil", to: "timeline", label: "segment scores" },
          ],
        },
      ],
    },
    {
      id: "implementation",
      blocks: [
        {
          type: "pipeline",
          caption: "Project process, from exploring the videos to reading the results.",
          steps: [
            { title: "Define", body: "Frame the task as weakly supervised anomaly detection: find abnormal moments using only video-level labels, as a support tool for people — not a replacement." },
            { title: "Explore", detail: "1,950 videos", body: "Exploratory analysis of video length, brightness, sharpness, motion and optical flow across classes, to understand how varied real surveillance footage is." },
            { title: "Segment", detail: "32 per video", body: "Split every video into 32 fixed-length segments so videos of different lengths share one input format." },
            { title: "Extract", detail: "C3D / I3D", body: "Extract spatio-temporal features with pretrained C3D and I3D models, with and without an optical-flow stream." },
            { title: "Train", detail: "MIL", body: "Train the multiple-instance learning model to score every segment." },
            { title: "Evaluate", detail: "ROC-AUC · accuracy", body: "Compare the configurations with ROC-AUC, PR-AUC, accuracy and the confusion matrix, then read results on the anomaly timeline." },
          ],
        },
      ],
    },
    {
      id: "experiments",
      blocks: [
        {
          type: "comparison",
          title: "Feature configurations compared",
          columns: [
            { key: "auc", label: "ROC-AUC", better: "higher", format: "fixed4" },
            { key: "acc", label: "Accuracy", better: "higher", format: "pct" },
          ],
          rows: [
            { model: "I3D two-stream", detail: "RGB + optical flow", values: { auc: 0.8315, acc: 0.8573 }, highlight: true, note: "Selected" },
            { model: "I3D single-stream", detail: "RGB only", values: { auc: 0.7803, acc: 0.7413 }, note: "Baseline" },
            { model: "C3D", detail: "RGB only", values: { auc: 0.7337, acc: 0.8272 }, note: "Compared" },
          ],
          chartKey: "auc",
          caption: "C3D reaches higher accuracy than single-stream I3D but a lower ROC-AUC: accuracy depends on the chosen decision threshold, while ROC-AUC measures ranking quality across all thresholds. Adding optical flow gives the best result on both.",
        },
        {
          type: "figure",
          size: "narrow",
          image: img("/assets/projects/ucf-crime/roc-curves.webp", "ROC curves for the three selected models; the I3D RGB + optical flow curve is highest"),
          caption: "ROC curves of the three configurations; the dashed diagonal is a random classifier.",
        },
      ],
    },
    {
      id: "results",
      blocks: [
        {
          type: "annotated",
          frame: "browser",
          image: img("/assets/projects/ucf-crime/anomaly-example.webp", "Demo dashboard playing an anomalous UCF-Crime clip, with an alert score timeline and a camera wall"),
          caption: "Monitoring dashboard on an anomalous clip: segment scores rise during the event while the camera wall flags the feed.",
          annotations: [
            { x: 13, y: 1, w: 50, h: 9, title: "Live status", body: "Current camera, sector, segment score and the alert threshold (0.500)." },
            { x: 13, y: 11, w: 46, h: 10, title: "Alert on CAM-005", body: "The clip is flagged with its recording length and peak anomaly score." },
            { x: 13, y: 72, w: 46, h: 27, title: "Anomaly-score timeline", body: "Segment scores plotted over time against the dashed threshold — the view that lets a person jump to the suspicious part of a long video." },
            { x: 60, y: 11, w: 38, h: 77, title: "Camera wall", body: "Each feed shows a *Safe* or *Alert* badge from the model's scores." },
            { x: 1, y: 80, w: 10, h: 16, title: "Labels hidden", body: "In operations mode, ground-truth labels are hidden from the monitoring view." },
          ],
        },
        {
          type: "gallery",
          images: [
            { ...img("/assets/projects/ucf-crime/normal-example.webp", "Dashboard on a normal example: low, flat score timeline"), caption: "Normal example: the score timeline stays low." },
            { ...img("/assets/projects/ucf-crime/anomaly-example.webp", "Dashboard on an anomalous example: score rises during the event"), caption: "Anomalous example: the score rises during the event." },
            { ...img("/assets/projects/ucf-crime/dashboard.webp", "Dashboard with an alert acknowledged on a camera"), caption: "An acknowledged alert on a single camera." },
          ],
        },
      ],
    },
    {
      id: "reflection",
      blocks: [
        {
          type: "reflection",
          learned: [
            "Video data is uneven in length and format, so preprocessing and segment construction took more care than expected.",
            "Performance numbers are not enough: a timeline that people can read quickly is what makes the model useful.",
            "AI works best here as an assistant that speeds up human checking and response — not as a replacement for people.",
          ],
          next: "Connecting a model to a real workflow — who looks at the alert, and what they do next — is the part I took into my industrial AI internship.",
        },
      ],
    },
  ],
};
