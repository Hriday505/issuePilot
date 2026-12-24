import { IssuesTable } from "@/components/issues/issues-table";
import { IssueFilters } from "@/components/issues/issue-filters";
import { getIssues } from "@/server/db/queries/issues";
import { Suspense } from "react";
import { issueFiltersSchema } from "@/lib/issue-filters";
import { IssuesTableSkeleton } from "@/components/issues/issues-table-skeleton";

type Props = Pick<PageProps<"/issues">, "searchParams">;

async function IssueList({ searchParams }: Props) {


  const filters = issueFiltersSchema.parse(await searchParams);

  const issues = await getIssues(filters);
  return <IssuesTable issues={issues} />;
}

async function CurrentFilters({ searchParams }: Props) {


  const filters = issueFiltersSchema.parse(await searchParams);
  return (
    <IssueFilters
      state={filters.state}
      category={filters.category}
      needsInfo={filters.needsInfo}
    />
  );


}

export default function IssuePage({ searchParams }: Props) {

  return (
    <main>

      <div className="h-[100vh] w-full bg-white p-3">
        <h1 className="p-2 font-serif text-3xl text-black">IssuesPilot</h1>

      <Suspense fallback={<p>Loading filters…</p>}>
  <CurrentFilters searchParams={searchParams} />
</Suspense>

        <div className="mt-8">
          <Suspense

            fallback={<IssuesTableSkeleton  rows={6} />}>
            <IssueList searchParams={searchParams}></IssueList>
          </Suspense>
        </div>
      </div>
    </main>
  );
}
