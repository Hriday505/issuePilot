import { z } from "zod";

export const githubIssueSchema = z.object({
  id: z.number(),
  number: z.number(),
  title: z.string(),
  body: z.string().nullable(),
  state: z.enum(["open", "closed"]),
  pull_request: z.unknown().optional(),
  labels: z
    .array(z.union([z.string(), z.object({ name: z.string() })]))
    .default([]),
  user: z.object({ login: z.string() }).nullable(),
  created_at: z.string(),
});

export type GithubIssue = z.infer<typeof githubIssueSchema>;
