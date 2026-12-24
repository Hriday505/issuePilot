import type { Category } from "./types";

export type IssueFiltersProps = {
  state: "open" | "closed" | "all";
  category: Category | "all";
  needsInfo: boolean;
};

const FIELD =
  "rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600";

/**
 * Plain GET form: submits ?state=…&category=…&needsInfo=true to the current URL.
 * needsInfo is absent from the query string when the box is unchecked.
 */
export function IssueFilters({
  state,
  category,
  needsInfo,
}: IssueFiltersProps) {
  return (
    <form
      method="get"
      aria-label="Filter issues"
      className="flex flex-wrap items-end gap-4 rounded-lg border border-gray-200 bg-white p-4"
    >
      <div className="flex flex-col gap-1">
        <label
          htmlFor="filter-state"
          className="text-xs font-medium text-gray-600"
        >
          State
        </label>
        <select
          id="filter-state"
          name="state"
          defaultValue={state}
          className={FIELD}
        >
          <option value="open">Open</option>
          <option value="closed">Closed</option>
          <option value="all">All</option>
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="filter-category"
          className="text-xs font-medium text-gray-600"
        >
          Category
        </label>
        <select
          id="filter-category"
          name="category"
          defaultValue={category}
          className={FIELD}
        >
          <option value="all">All</option>
          <option value="bug">Bug</option>
          <option value="feature">Feature</option>
          <option value="question">Question</option>
          <option value="docs">Docs</option>
          <option value="other">Other</option>
        </select>
      </div>

      <div className="flex items-center gap-2 py-2">
        <input
          id="filter-needs-info"
          type="checkbox"
          name="needsInfo"
          value="true"
          defaultChecked={needsInfo}
          className="h-4 w-4 rounded border-gray-300 accent-indigo-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        />
        <label htmlFor="filter-needs-info" className="text-sm text-gray-700">
          Needs more info only
        </label>
      </div>

      <button
        type="submit"
        className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
      >
        Apply
      </button>
    </form>
  );
}
