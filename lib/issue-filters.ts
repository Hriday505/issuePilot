import { z } from "zod";

export const issueFiltersSchema = z.object({
  state: z.enum(["open", "closed", "all"]).catch("open"),
  category: z
    .enum(["bug", "feature", "question", "docs", "other", "all"])
    .catch("all"),
  needsInfo: z
    .literal("true")
    .transform(() => true)
    .catch(false),
});

export type IssueFilters = z.infer<typeof issueFiltersSchema>;
