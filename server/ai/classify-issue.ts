import "server-only";
import { generateText, Output } from "ai";
import { primaryModel } from "./model";
import { z } from "zod";
import { Result } from "@/lib/result";
import { formatIssue } from "./format-issue";
import { CLASSIFY_INSTRUCTIONS } from "./prompt/classify";

export const classificationSchema = z.object({
  category: z
    .enum(["bug", "feature", "question", "docs", "other"])
    .describe(
      "bug: existing behavior fails or differs from expected behavior. " +
        "feature: requests new functionality or an enhancement. " +
        "question: asks for help, clarification, or usage guidance. " +
        "documentation: reports missing, incorrect, or unclear documentation. " +
        "other: none of these categories fit, or the intent is unclear.",
    ),

  labels: z
    .array(
      z.enum([
        "auth",
        "router",
        "performance",
        "ui",
        "api",
        "database",
        "security",
        "accessibility",
        "testing",
        "build",
        "deployment",
      ]),
    )
    .max(3)
    .describe(
      "Choose up to 3 relevant technical areas supported by the issue. " +
        "Do not repeat labels. Return [] when none fit.",
    ),

  needsMoreInfo: z
    .boolean()
    .describe(
      "True if a maintainer must ask the author for essential information " +
        "before taking a meaningful next step. " +
        "For bugs, consider the actual and expected behavior, reproduction " +
        "steps or other diagnostic evidence, and relevant environment details. " +
        "For questions, consider whether the question and context are clear " +
        "enough to answer. " +
        "For feature requests, consider whether the desired capability and " +
        "problem or use case are clear enough to evaluate. " +
        "For documentation issues, consider whether the affected topic or " +
        "page and the problem are identifiable. " +
        "Do not mark true merely because an optional detail is absent. " +
        "Judge using the supplied information; do not invent missing context.",
    ),
});

export type Classification = z.infer<typeof classificationSchema>;

export async function classifyIssue(issue: {
  title: string;
  body: string | null;
}): Promise<Result<{ classification: Classification; modelId: string }>> {
  try {
    const result = await generateText({
      model: primaryModel,
      instructions: CLASSIFY_INSTRUCTIONS,
      prompt: formatIssue(issue),
      output: Output.object({ schema: classificationSchema }),
      maxRetries: 1,
      timeout: 15_000,
    });

    return {
      ok: true,
      data: { classification: result.output, modelId: primaryModel.modelId },
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
