import "server-only";
import { summariseIssue } from "@/server/ai/summarise-issue";
import { classifyIssue } from "@/server/ai/classify-issue";
import { eq } from "drizzle-orm";
import { issues } from "@/server/db/schema";
import { db } from "@/server/db";

async function main() {
  const issueId = process.argv[2];

  if (!issueId) {
    console.error("Usage: pnpm script scripts/test-summarise.ts <issue-id>");
    process.exit(1);
  }

  const numericIssueId = Number(issueId);

  if (!Number.isInteger(numericIssueId)) {
    throw new Error(`Invalid issue ID: ${issueId}`);
  }

  const [issue] = await db
    .select({
      title: issues.title,
      body: issues.body,
    })
    .from(issues)
    .where(eq(issues.id, numericIssueId))
    .limit(1);

  if (!issue) {
    throw new Error(`Issue  not found`);
  }

  const r = await classifyIssue(issue);

  if (!r.ok) {
    console.error("Summary failed:", r.error);
    process.exit(1);
  }
  console.log(r.data.classification);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
