// Standard public-domain screening questionnaires.
// PHQ-9: Kroenke, Spitzer & Williams (2001). GAD-7: Spitzer, Kroenke, Williams & Löwe (2006).
// These are screening aids, not diagnoses.

export type ToolKey = "PHQ9" | "GAD7";

export const ANSWER_OPTIONS = [
  { value: 0, label: "Not at all" },
  { value: 1, label: "Several days" },
  { value: 2, label: "More than half the days" },
  { value: 3, label: "Nearly every day" },
];

type Tool = {
  key: ToolKey;
  name: string;
  title: string;
  intro: string;
  items: string[];
  /** [maximum score for this band, label] in ascending order */
  bands: [number, string][];
};

export const TOOLS: Record<ToolKey, Tool> = {
  PHQ9: {
    key: "PHQ9",
    name: "PHQ-9",
    title: "Mood check (PHQ-9)",
    intro: "Over the last 2 weeks, how often have you been bothered by any of the following problems?",
    items: [
      "Little interest or pleasure in doing things",
      "Feeling down, depressed, or hopeless",
      "Trouble falling or staying asleep, or sleeping too much",
      "Feeling tired or having little energy",
      "Poor appetite or overeating",
      "Feeling bad about yourself, or that you are a failure or have let yourself or your family down",
      "Trouble concentrating on things, such as reading or watching television",
      "Moving or speaking so slowly that other people could have noticed, or the opposite: being so fidgety or restless that you have been moving around a lot more than usual",
      "Thoughts that you would be better off dead, or of hurting yourself in some way",
    ],
    bands: [
      [4, "Minimal"],
      [9, "Mild"],
      [14, "Moderate"],
      [19, "Moderately severe"],
      [27, "Severe"],
    ],
  },
  GAD7: {
    key: "GAD7",
    name: "GAD-7",
    title: "Anxiety check (GAD-7)",
    intro: "Over the last 2 weeks, how often have you been bothered by the following problems?",
    items: [
      "Feeling nervous, anxious, or on edge",
      "Not being able to stop or control worrying",
      "Worrying too much about different things",
      "Trouble relaxing",
      "Being so restless that it is hard to sit still",
      "Becoming easily annoyed or irritable",
      "Feeling afraid, as if something awful might happen",
    ],
    bands: [
      [4, "Minimal"],
      [9, "Mild"],
      [14, "Moderate"],
      [21, "Severe"],
    ],
  },
};

export function isToolKey(v: string): v is ToolKey {
  return v === "PHQ9" || v === "GAD7";
}

export function scoreTool(key: ToolKey, answers: number[]) {
  const tool = TOOLS[key];
  const score = answers.reduce((a, b) => a + b, 0);
  const max = tool.items.length * 3;
  const severity = tool.bands.find(([limit]) => score <= limit)?.[1] ?? tool.bands[tool.bands.length - 1][1];
  // PHQ-9 item 9 asks about self-harm thoughts. Any answer above 0 needs a safety response.
  const riskFlag = key === "PHQ9" && (answers[8] ?? 0) > 0;
  return { score, max, severity, riskFlag };
}
