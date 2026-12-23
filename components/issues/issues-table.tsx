import Link from "next/link";
import { CategoryBadge } from "./category-badge";
import type { IssueRow } from "./types";


const DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
});

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "—" : DATE_FORMAT.format(date);
}

const TH =
  "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500";
const TD = "px-4 py-3 align-middle";

export function IssuesTable({ issues }: { issues: IssueRow[] }) {
  if (issues.length === 0) {
    return (
      <p className="rounded-lg border border-gray-200 bg-white px-4 py-10 text-center text-sm text-gray-600">
        No issues match these filters.
      </p>
    );
  }

  return (
    <div>
      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="w-full min-w-[820px] border-collapse text-sm">
          <thead className="border-b border-gray-200 bg-gray-50">
            <tr>
              <th scope="col" className={TH}>
                #
              </th>
              <th scope="col" className={TH}>
                Title
              </th>
              <th scope="col" className={TH}>
                Category
              </th>
              <th scope="col" className={TH}>
                Labels
              </th>
              <th scope="col" className={TH}>
                Info
              </th>
              <th scope="col" className={TH}>
                State
              </th>
              <th scope="col" className={TH}>
                Created
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {issues.map((issue) => (
              <tr key={issue.number} className="hover:bg-gray-50">
                <td
                  className={`${TD} whitespace-nowrap text-gray-500 tabular-nums`}
                >
                  #{issue.number}
                </td>
                <td className={TD}>
                  <Link
                    href={`/issues/${issue.number}`}
                    title={issue.title}
                    className="block max-w-xs truncate rounded font-medium text-gray-900 underline-offset-2 hover:text-indigo-700 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                  >
                    {issue.title}
                  </Link>
                </td>
                {issue.triage ? (
                  <>
                    <td className={TD}>
                      <CategoryBadge category={issue.triage.category} />
                    </td>
                    <td className={TD}>
                      {issue.triage.labels.length > 0 ? (
                        <ul className="flex flex-wrap gap-1">
                          {issue.triage.labels.map((label) => (
                            <li
                              key={label}
                              className="rounded border border-gray-200 px-1.5 py-0.5 text-xs whitespace-nowrap text-gray-600"
                            >
                              {label}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className={TD}>
                      {issue.triage.needsMoreInfo ? (
                        <span className="inline-flex items-center rounded-full bg-yellow-50 px-2 py-0.5 text-xs font-medium whitespace-nowrap text-yellow-800 ring-1 ring-yellow-300 ring-inset">
                          Needs info
                        </span>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                  </>
                ) : (
                  <td colSpan={3} className={`${TD} text-gray-500 italic`}>
                    Not triaged yet
                  </td>
                )}
                <td className={`${TD} whitespace-nowrap text-gray-700`}>
                  {issue.state === "open" ? "Open" : "Closed"}
                </td>
                <td className={`${TD} whitespace-nowrap text-gray-600`}>
                  {issue.githubCreatedAt ? (
                    <time dateTime={issue.githubCreatedAt}>
                      {formatDate(issue.githubCreatedAt)}
                    </time>
                  ) : (
                    "—"
                  )}
                </td>
              </tr> 
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-gray-600">
        Showing {issues.length} {issues.length === 1 ? "issue" : "issues"}
      </p>
    </div>
  );
}
