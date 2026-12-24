import Link from "next/link";
import { CategoryBadge } from "./category-badge";
import type { IssueDetail } from "./types";

const LINK = "rounded text-sm font-medium text-indigo-700 underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600";

export function IssueDetailView({ issue }: { issue: IssueDetail }) {

  const { triage } = issue;

  return (
    <article className="flex flex-col gap-6">
      <Link href="/issues" className={`${LINK} self-start`}>
        ← Back to issues
      </Link>
    
      <header className="flex flex-col gap-3">
        
        <h1 className="text-2xl font-semibold break-words text-gray-900">
          <span className="font-normal text-gray-500">#{issue.number}</span>{" "}
          {issue.title}
        </h1>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="text-sm text-gray-700">
            {issue.state === "open" ? "Open" : "Closed"}
          </span>
          <a
            href={issue.url}
            target="_blank"
            rel="noopener noreferrer"
            className={LINK}
          >
            Open on GitHub ↗
          </a>
        </div>
        {triage ? (
          <div className="flex flex-wrap items-center gap-2">
            <CategoryBadge category={triage.category} />
            {triage.needsMoreInfo ? (
              <span className="inline-flex items-center rounded-full bg-yellow-50 px-2 py-0.5 text-xs font-medium whitespace-nowrap text-yellow-800 ring-1 ring-yellow-300 ring-inset">
                Needs info
              </span>
            ) : null}
            {triage.labels.map((label) => (
              <span
                key={label}
                className="rounded border border-gray-200 px-1.5 py-0.5 text-xs whitespace-nowrap text-gray-600"
              >
                {label}
              </span>
            ))}
          </div>
        ) : null}
      </header>

      <section
        aria-labelledby="ai-summary-heading"
        className="rounded-lg border border-gray-200 bg-white p-5"
      >
        <h2
          id="ai-summary-heading"
          className="text-sm font-semibold text-gray-900"
        >
          AI summary
        </h2>
        {triage ? (
          <>
            <p className="mt-2 text-sm leading-6 text-gray-800">
              {triage.summary}
            </p>
            <p className="mt-3 text-xs text-gray-500">
              Model: {triage.modelId} · Prompt version: {triage.version}
            </p>
          </>
        ) : (
          <p className="mt-2 text-sm text-gray-600">
            This issue has not been triaged yet.
          </p>
        )}
      </section>

      <section aria-labelledby="original-issue-heading">
        <h2
          id="original-issue-heading"
          className="text-sm font-semibold text-gray-900"
        >
          Original issue
        </h2>
        {issue.body ? (
          <pre className="mt-2 overflow-x-auto rounded-lg border border-gray-200 bg-gray-50 p-4 font-mono text-sm leading-6 break-words whitespace-pre-wrap text-gray-800">
            {issue.body}
          </pre>
        ) : (
          <p className="mt-2 text-sm text-gray-600">No description provided.</p>
        )}
      </section>
    </article>
  );
}
