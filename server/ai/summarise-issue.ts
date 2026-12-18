import "server-only";
import { generateText } from "ai";
import { primaryModel } from "./model";
import { SUMMARISE_INSTRUCTIONS } from "./prompt/summarise";
import { Result } from "@/lib/result";
import { formatIssue } from "./format-issue";

export async function summariseIssue(issue: {
  title: string;
  body: string | null;
}): Promise<Result<{ summary: string; modelId: string }>> {
  try {
    const generate = await generateText({
      prompt: formatIssue(issue),
      model: primaryModel,
      instructions: SUMMARISE_INSTRUCTIONS,
      maxRetries: 1,
      timeout: 15_000,
    });

    const summery = generate.text.trim();

    if (!summery) {
      return {
        ok: false,
        error: "Model Returned empty text.",
      };
    }

    return {
      ok: true,
      data: { summary: summery, modelId: primaryModel.modelId },
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
