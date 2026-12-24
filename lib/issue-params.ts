import {  z } from "zod";

export const issueNumberSchema = z.object({
  number: z.coerce
    .number()
    .int()
    .min(1, "Issue number must be at least 1")
    .max(2_147_483_647), 
});

export type IssueNumber = z.infer<typeof issueNumberSchema>;

