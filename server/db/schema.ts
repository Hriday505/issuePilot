import {
  pgTable,
  serial,
  text,
  timestamp,
  integer,
  bigint,
  jsonb,
  uniqueIndex,
} from "drizzle-orm/pg-core";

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
