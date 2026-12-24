import type { Category } from "./types";

const STYLES: Record<Category, string> = {
  bug: "bg-red-50 text-red-700 ring-red-200",
  feature: "bg-blue-50 text-blue-700 ring-blue-200",
  question: "bg-purple-50 text-purple-700 ring-purple-200",
  docs: "bg-green-50 text-green-700 ring-green-200",
  other: "bg-gray-100 text-gray-700 ring-gray-200",
};

const LABELS: Record<Category, string> = {
  bug: "Bug",
  feature: "Feature",
  question: "Question",
  docs: "Docs",
  other: "Other",
};

export function CategoryBadge({ category }: { category: Category }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset ${STYLES[category]}`}
    >
      {LABELS[category]}
    </span>
  );
}
