import {
  pgTable,
  serial,
  text,
  timestamp,
  integer,
  bigint,
  jsonb,
  uniqueIndex,
  boolean,
} from "drizzle-orm/pg-core";
import type { Classification } from "@/server/ai/classify-issue";

export const repos = pgTable("repos", {
  id: serial("id").primaryKey(),
  owner: text("owner").notNull(),
  name: text("name").notNull(),
  fullName: text("full_name").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const issues = pgTable(
  "issues",
  {
    id: serial("id").primaryKey(),
    repoId: integer("repo_id")
      .notNull()
      .references(() => repos.id, { onDelete: "cascade" }),
    githubId: bigint("github_id", { mode: "number" }).notNull().unique(),
    number: integer("number").notNull(),
    title: text("title").notNull(),
    body: text("body"),
    state: text("state").$type<"open" | "closed">().notNull(),
    labels: jsonb("labels").$type<string[]>().default([]).notNull(),
    author: text("author"),
    githubCreatedAt: timestamp("github_created_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },

  (table) => [
    uniqueIndex("issues_repo_number_idx").on(table.repoId, table.number),
  ],
);

export const issueTriage = pgTable(
  "issue_triage",
  {
    id: serial("id").primaryKey(),
    issueId: integer("issue_id")
      .notNull()
      .references(() => issues.id, { onDelete: "cascade" }),
    version: text("version").$type<"v1" | "v2">().notNull(),
    summary: text("summary").notNull(),
    category: text("category").$type<Classification["category"]>().notNull(),
    triageLabels: jsonb("labels").$type<Classification["labels"]>().notNull(),
    needsMoreInfo: boolean("needs_more_info").notNull(),
    modelId: text("model_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },

  (table) => [
    uniqueIndex("issue_triage_issue_version_idx").on(
      table.issueId,
      table.version,
    ),
  ],
);
