// One place that talks to the AI provider, for Ama and the daily check-in.
// DeepSeek is used when DEEPSEEK_API_KEY is set; otherwise Claude via ANTHROPIC_API_KEY.

export type AiMessage = { role: "user" | "assistant"; content: string };

type Options = { maxTokens?: number; timeoutMs?: number; temperature?: number };

export function aiEnabled(): boolean {
  return Boolean(process.env.DEEPSEEK_API_KEY || process.env.ANTHROPIC_API_KEY);
}

/** Returns the reply text, or null if no key is set or the request fails. Never throws. */
export async function askAI(system: string, messages: AiMessage[], opts: Options = {}): Promise<string | null> {
  const { maxTokens = 600, timeoutMs = 30000, temperature } = opts;
  const deepseekKey = process.env.DEEPSEEK_API_KEY;
  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  if (!deepseekKey && !anthropicKey) return null;

  try {
    const signal = AbortSignal.timeout(timeoutMs);
    if (deepseekKey) {
      const res = await fetch("https://api.deepseek.com/chat/completions", {
        method: "POST",
        signal,
        headers: { "content-type": "application/json", authorization: `Bearer ${deepseekKey}` },
        body: JSON.stringify({
          model: process.env.DEEPSEEK_MODEL || "deepseek-chat",
          max_tokens: maxTokens,
          // DeepSeek accepts 0-2; its creative-writing default is around 1.3.
          ...(temperature !== undefined && { temperature: Math.min(temperature * 1.3, 2) }),
          messages: [{ role: "system", content: system }, ...messages],
        }),
      });
      if (!res.ok) {
        console.error("DeepSeek request failed", res.status, await res.text());
        return null;
      }
      const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      return data.choices?.[0]?.message?.content?.trim() ?? "";
    }

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      signal,
      headers: {
        "content-type": "application/json",
        "x-api-key": anthropicKey!,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: process.env.AI_MODEL || "claude-haiku-5-5",
        max_tokens: maxTokens,
        ...(temperature !== undefined && { temperature: Math.min(temperature, 1) }),
        system,
        messages,
      }),
    });
    if (!res.ok) {
      console.error("Anthropic request failed", res.status, await res.text());
      return null;
    }
    const data = (await res.json()) as { content?: { type: string; text?: string }[] };
    return (data.content ?? [])
      .filter((c) => c.type === "text" && c.text)
      .map((c) => c.text)
      .join("\n")
      .trim();
  } catch (err) {
    console.error("AI request error", err);
    return null;
  }
}

/** Strips quotes/markdown the model sometimes wraps a one-liner in. */
export function cleanLine(text: string): string {
  return text.replace(/^["'“”*\s]+|["'“”*\s]+$/g, "").replace(/\s+/g, " ").trim();
}
