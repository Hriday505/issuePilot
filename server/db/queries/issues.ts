import "server-only";
import { db } from "@/server/db";
import { desc, eq, and } from "drizzle-orm";
import { issues, issueTriage } from "../schema";
import { TRIAGE_VERSION } from "@/server/ai/triage-version";
import { IssueRow } from "@/components/issues/types";
import { IssueFilters } from "@/lib/issue-filters";



export async function getIssues(filters: IssueFilters): Promise<IssueRow[]> {


  const rows = await db
    .select({
      number: issues.number,
      title: issues.title,
      state: issues.state,
      githubCreatedAt: issues.githubCreatedAt,
      triage: {
        summary: issueTriage.summary,
        category: issueTriage.category,
        labels: issueTriage.triageLabels,
        needsMoreInfo: issueTriage.needsMoreInfo,
        modelId: issueTriage.modelId,
        version: issueTriage.version,
      },
    })
    .from(issues)
    
    .leftJoin(
      issueTriage,
      and(
        eq(issues.id, issueTriage.issueId),
        eq(issueTriage.version, TRIAGE_VERSION),
      ),
    )
    .where(
      and(
        filters.state === "all" ? undefined : eq(issues.state, filters.state),
        filters.category === "all"
          ? undefined
          : eq(issueTriage.category, filters.category),
        filters.needsInfo
          ? eq(issueTriage.needsMoreInfo, filters.needsInfo)
          : undefined,
      ),
    )
    .orderBy(desc(issues.githubCreatedAt))
    .limit(50);

  return rows.map((row) => ({
    ...row,
    githubCreatedAt: row.githubCreatedAt?.toISOString() ?? null,
  }));


}
