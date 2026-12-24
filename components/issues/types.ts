export type Category = "bug" | "feature" | "question" | "docs" | "other";

export type Triage = {
  summary: string;
  category: Category;
  labels: string[];
  needsMoreInfo: boolean;
  modelId: string;
  version: string;
};

export type IssueRow = {
  number: number;
  title: string;
  state: "open" | "closed";
  githubCreatedAt: string | null; // ISO date
  triage: Triage | null; // null = not triaged yet
};

export type IssueDetail = IssueRow & { body: string | null; url: string };
