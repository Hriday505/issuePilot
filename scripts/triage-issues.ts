import "server-only";
import { db } from "@/server/db";
import { classifyIssue } from "@/server/ai/classify-issue";
import { summariseIssue } from "@/server/ai/summarise-issue";
import { issues, issueTriage } from "@/server/db/schema";
import { eq, isNull, and } from "drizzle-orm";
import { TRIAGE_VERSION } from "@/server/ai/triage-version";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const DEFAULT_LIMIT = 5;

async function main() {
  
  const arg = process.argv[2];

  const limit = arg === undefined ? DEFAULT_LIMIT : Number(arg);

  if (!Number.isInteger(limit) || limit < 1) {
    console.error("Usage: pnpm script scripts/triage-issues.ts [limit]");
    process.exit(1);
  }

  // 2. Get up to that many issues that are NOT triaged yet
  const untriagedIssues = await db
    .select({
      id: issues.id,
      number: issues.number,
      title: issues.title,
      body: issues.body,
      createdAt: issues.createdAt,
    })
    .from(issues)
    .leftJoin(
      issueTriage,
      and(
        eq(issues.id, issueTriage.issueId),
        eq(issueTriage.version, TRIAGE_VERSION),
      ),
    )
    .where(isNull(issueTriage.id))
    .limit(limit);

  if (untriagedIssues.length === 0) {
    console.log(
      "Nothing to triage: all issues already have a",
      TRIAGE_VERSION,
      "row.",
    );
    return;
  }

  let ok = 0;
  let failed = 0;

  for (const untriagedIssue of untriagedIssues) {
    const summary = await summariseIssue(untriagedIssue);

    if (!summary.ok) {
      console.error(
        `#${untriagedIssue.number} summarise failed:`,
        summary.error,
      );

      failed++;
      continue;
    }

    await sleep(6000);

    const classify = await classifyIssue(untriagedIssue);

    if (!classify.ok) {
      console.error(
        `#${untriagedIssue.number} classify failed:`,
        classify.error,
      );

      failed++;

      continue;
    }

    await sleep(6000);

    await db
      .insert(issueTriage)
      .values({
        issueId: untriagedIssue.id,
        version: TRIAGE_VERSION,
        summary: summary.data.summary,
        category: classify.data.classification.category,
        triageLabels: classify.data.classification.labels,
        needsMoreInfo: classify.data.classification.needsMoreInfo,
        modelId: summary.data.modelId,
      })
      .onConflictDoNothing();

    ok++;

    console.log(
      `#${untriagedIssue.number} ✓ ${classify.data.classification.category}`,
    );
  }

  console.log(`done: ${ok} ok, ${failed} failed`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
