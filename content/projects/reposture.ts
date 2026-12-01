import { img } from "../assets";
import type { Project } from "../types";

export const reposture: Project = {
  slug: "reposture",
  index: "06",
  title: "RE:POSTURE",
  subtitle: "Real-time posture feedback from a laptop webcam",
  summary: "Webcam frames become 13-point skeletons, a ResNet50 classifier labels them Good or Bad, and the app nudges you when bad posture lasts too long.",
  categories: ["computer-vision"],
  status: "academic",
  tone: "forest",
  highlight: { label: "Test accuracy", value: "91.82%" },
  period: "Oct 15 – Dec 12, 2025",
  role: "Team leader",
  team: "Three members, including two Computer Science students",
  type: "AI Service and UI course project",
  stack: ["Python", "OpenCV", "MediaPipe Pose", "TensorFlow / Keras", "ResNet50", "Transfer learning"],
  links: [{ kind: "github", label: "GitHub", href: "https://github.com/ErenzaL/Re-Posture" }],
  cover: img("/assets/projects/reposture/app.webp", "AI Posture Partner app: webcam view with a green skeleton overlay and a Good status with 99.9% confidence"),
  preview: img("/assets/projects/reposture/app.webp", "Posture app preview"),
  completeness: "core",
  sections: [
    {
      id: "overview",
      blocks: [
        {
          type: "prose",
          lead: true,
          paragraphs: [
            "Students spend hours at a laptop, and posture slowly gets worse without them noticing. RE:POSTURE watches through the webcam, classifies posture as **Good** or **Bad** in real time, and warns only when bad posture *persists* — so it helps without nagging.",
          ],
        },
        {
          type: "metrics",
          items: [
            { label: "Test accuracy", value: "91.82%", context: "Good / Bad classification on the held-out test set" },
            { label: "Test loss", value: "0.1834", context: "Binary cross-entropy, same test set" },
            { label: "Dataset", value: "2,383", context: "Images from 8 participants (1,026 good · 1,357 bad)" },
            { label: "Keypoints", value: "13", context: "Upper-body landmarks of MediaPipe's 33" },
          ],
        },
      ],
    },
    {
      id: "role",
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "I led a three-person team with two Computer Science students: planning the work, the data collection, and the path from a trained classifier to an application people could actually leave running while they work.",
          ],
        },
      ],
    },
    {
      id: "system-design",
      blocks: [
        {
          type: "architecture",
          title: "Application architecture",
          direction: "down",
          layers: [
            { id: "in", label: "Input" },
            { id: "proc", label: "Processing" },
            { id: "model", label: "Model" },
            { id: "out", label: "Feedback" },
          ],
          nodes: [
            { id: "cam", label: "Webcam", detail: "640×480", layer: "in", kind: "device", description: "A standard laptop webcam; frames never leave the computer." },
            { id: "video", label: "Video thread", detail: "OpenCV capture", layer: "proc", kind: "process", description: "Captures frames continuously without blocking the interface." },
            { id: "pose", label: "Pose estimator", detail: "MediaPipe · skeleton · 224×224", layer: "proc", kind: "ai", description: "Extracts landmarks, keeps 13 upper-body points, renders them as a skeleton on a white background and resizes to 224×224." },
            { id: "cls", label: "ResNet50 classifier", detail: "transfer learning", layer: "model", kind: "ai", description: "ImageNet-pretrained ResNet50 with global average pooling and a two-unit sigmoid head, trained with binary cross-entropy and Adam. Bad is predicted when its probability is at least 0.5." },
            { id: "ui", label: "UI controller", detail: "status · confidence · duration", layer: "out", kind: "frontend", description: "Updates the status and confidence, tracks Good/Bad time and triggers the warning." },
            { id: "snap", label: "Snapshot log", detail: "events + thumbnails", layer: "out", kind: "database", description: "Captures a snapshot, logs the event and adds a thumbnail to the gallery." },
            { id: "alert", label: "Windows alert", detail: "desktop notification", layer: "out", kind: "external", description: "Desktop notification when bad posture lasts longer than the threshold (default 300 s)." },
          ],
          edges: [
            { from: "cam", to: "video" },
            { from: "video", to: "pose" },
            { from: "pose", to: "cls", label: "skeleton image" },
            { from: "cls", to: "ui", label: "Good / Bad + confidence" },
            { from: "ui", to: "snap" },
            { from: "ui", to: "alert" },
          ],
          caption: "From webcam frame to feedback: capture, skeleton extraction, classification and alerts run locally on the laptop.",
        },
      ],
    },
    {
      id: "implementation",
      blocks: [
        {
          type: "figures",
          columns: 2,
          images: [
            { ...img("/assets/projects/reposture/sample-good.webp", "Webcam sample of good posture"), caption: "Data collection: Good posture." },
            { ...img("/assets/projects/reposture/sample-bad.webp", "Webcam sample of bad posture"), caption: "Data collection: Bad posture." },
          ],
        },
        {
          type: "pipeline",
          caption: "Training pipeline: from webcam images to a posture classifier.",
          steps: [
            { title: "Collect", detail: "8 people · 2,383 images", body: "Webcam images of good and bad sitting posture (1,026 good, 1,357 bad) at 640×480, in varied lighting and backgrounds." },
            { title: "Landmarks", detail: "33 → 13", body: "MediaPipe Pose extracts 33 landmarks; landmarks 0–12 — the face and shoulders, the points that change most when you slouch at a desk — are kept." },
            { title: "Skeleton image", detail: "224×224", body: "The points are drawn as a skeleton on a white background — the background, clothing and the person's face are gone." },
            { title: "Train", detail: "ResNet50", body: "Transfer learning from ImageNet with early stopping on validation loss; training stopped at epoch 18 of 100." },
            { title: "Evaluate", detail: "91.82%", body: "Accuracy and loss on the held-out test images: 91.82% and 0.1834." },
          ],
        },
        {
          type: "figures",
          columns: 3,
          images: [
            { ...img("/assets/projects/reposture/diagram-conv.webp", "Diagram of early convolution layers extracting posture contours"), caption: "Convolutional features: early layers pick up the outline of the posture." },
            { ...img("/assets/projects/reposture/diagram-residual.webp", "Diagram of a residual block with a skip connection"), caption: "Residual blocks: skip connections keep training stable in a deep network." },
            { ...img("/assets/projects/reposture/diagram-classifier.webp", "Diagram of the final classifier producing Good or Bad"), caption: "Classifier head: Good / Bad posture from the extracted features." },
          ],
        },
        {
          type: "figure",
          size: "full",
          image: img("/assets/projects/reposture/skeleton-samples.webp", "Grid of skeleton images with true labels and predicted Good or Bad posture with confidence"),
          caption: "Skeleton inputs with their true labels and the model's predictions and confidence.",
        },
        {
          type: "code",
          filename: "training-config (summary)",
          language: "yaml",
          code: `input: skeleton image, 224 x 224 x 3   # 2,383 images
base_model: ResNet50 (ImageNet weights)
head: GlobalAveragePooling2D -> Dense(2, sigmoid)   # one-hot Good / Bad
loss: binary_crossentropy
optimizer: Adam
early_stopping:
  monitor: val_loss
  patience: 5
  restore_best_weights: true
epochs: 100 configured, stopped at 18
decision: Bad if p(Bad) >= 0.5
warning_threshold: 300 s of continuous Bad posture`,
          caption: "A summary of the training configuration rather than an excerpt of the training code.",
        },
      ],
    },
    {
      id: "features",
      blocks: [
        {
          type: "annotated",
          image: img("/assets/projects/reposture/app.webp", "The AI Posture Partner desktop app showing a skeleton overlay, a Good status, timers and an event log"),
          caption: "The desktop application during a session.",
          annotations: [
            { x: 22, y: 38, w: 26, h: 37, title: "Live skeleton overlay", body: "The 13 tracked landmarks drawn over the webcam image, so users see what the model sees." },
            { x: 71, y: 12, w: 28, h: 22, title: "Status and confidence", body: "The current prediction (*Good*) with the model's confidence (99.9%)." },
            { x: 71, y: 35, w: 28, h: 22, title: "Good / Bad time", body: "Session time split into good and bad posture — the basis for the persistence threshold." },
            { x: 71, y: 58, w: 28, h: 22, title: "Event log", body: "Timestamped events such as switching to normal mode and starting monitoring." },
          ],
        },
        {
          type: "list",
          title: "Interface features",
          items: [
            "Real-time skeleton overlay and confidence score",
            "Good / Bad duration tracking with a configurable warning threshold",
            "Automatic snapshot capture, snapshot review and session statistics",
            "Mini monitoring mode with an always-on-top window option",
          ],
        },
      ],
    },
    {
      id: "challenges",
      blocks: [
        {
          type: "decision",
          title: "Train on skeletons, not photos",
          problem: "With 2,383 images from only 8 people, a model trained on raw webcam photos could learn the background, lighting or clothing instead of posture.",
          alternatives: ["Train directly on the raw RGB webcam images."],
          decision:
            "Abstract every frame into a skeleton of 13 keypoints on a white background before classification, and use transfer learning from ImageNet with early stopping.",
          result: "91.82% test accuracy. The representation also removes the face, clothing and surroundings from the model input, which matters for a camera that runs during private work sessions.",
          improve: "The test set also served as the validation set for early stopping, so 91.82% is likely slightly optimistic. Next time: a separate validation split, and results on participants the model has never seen.",
        },
      ],
    },
    {
      id: "reflection",
      blocks: [
        {
          type: "reflection",
          learned: [
            "A model is only half the product — a screen people understand at a glance is what makes them act on it.",
            "Real-time services need prediction, time tracking and alerts to work together; single-frame accuracy is not the user experience.",
            "AI can be more than a classifier: it can be a small service that removes an everyday discomfort.",
          ],
        },
      ],
    },
  ],
};
