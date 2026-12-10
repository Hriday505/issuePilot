import { db } from "@/server/db";
import { desc, eq } from "drizzle-orm";
import { repos, issues } from "@/server/db/schema";
import { fetchWithRetry } from "@/lib/fetch-with-retry";
import { z } from "zod";
import { githubIssueSchema } from "@/server/db/github";

async function main() {
  const opts = { retries: 3, timeoutMs: 10000 };

  const owner = "vercel";
  const name = "next.js",
    fullName = `${owner}/${name}`;

  const baseUrl = `https://api.github.com/repos/${fullName}/issues?state=all&per_page=50`;

  await db
    .insert(repos)
    .values({
      owner: owner,
      name: name,
      fullName: fullName,
    })
    .onConflictDoNothing({ target: repos.fullName });

  const [repo] = await db
    .select()
    .from(repos)
    .where(eq(repos.fullName, fullName));

  if (!repo) throw new Error("Repo not found after insert");

  const fetchIssues = await fetchWithRetry(baseUrl, opts);

  if (!fetchIssues.ok) {
    console.error("GitHub fetch failed:", fetchIssues.error);
    return;
  }

  const parsed = z.array(githubIssueSchema).safeParse(fetchIssues.data);

  if (!parsed.success)
    throw new Error(`Unexpected GitHub response: ${parsed.error.message}`);

  const githubIssues = parsed.data; // now really typed

  const rows = githubIssues
    .filter((item) => item.pull_request === undefined)
    .map((item) => ({
      repoId: repo.id,
      githubId: item.id,
      number: item.number,
      title: item.title,
      body: item.body,
      state: item.state,
      labels: item.labels.map((l) => (typeof l === "string" ? l : l.name)),
      author: item.user?.login ?? null,
      githubCreatedAt: item.created_at ? new Date(item.created_at) : null,
    }));

  if (rows.length === 0) {
    console.log("No issues on this page (only PRs).");
    return;
  }

  const inserted = await db
    .insert(issues)
    .values(rows)
    .onConflictDoNothing({ target: issues.githubId })
    .returning({ id: issues.id });

  console.log(
    `Fetched ${githubIssues.length}, skipped ${githubIssues.length - rows.length} PRs, inserted ${inserted.length} new issues`,
  );

  const newIssue = inserted.length > 0;

  console.log(
    newIssue ? "Inserted new issue" : "Issue already existed, skipped",
  );

  const saved = await db
    .select({ number: issues.number, title: issues.title, state: issues.state })
    .from(issues)
    .where(eq(issues.repoId, repo.id))
    .orderBy(desc(issues.number));

  console.log(saved);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
