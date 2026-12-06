export type FormState = { error?: string; ok?: string } | undefined;

export type ScreeningResultView = {
  tool: "PHQ9" | "GAD7";
  score: number;
  max: number;
  severity: string;
  riskFlag: boolean;
  saved: boolean;
};

export type ScreeningState = { error?: string; result?: ScreeningResultView } | undefined;

/** Result of adding a day off: how many sessions are already booked that day, so the counsellor can deal with them. */
export type TimeOffState = { ok?: boolean; error?: string; day?: string; clashes?: number };
