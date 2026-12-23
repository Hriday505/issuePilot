import Link from "next/link";

export default function IssueNotFound() {
  return (
    <main className="flex min-h-[100vh] flex-col items-center bg-white justify-center px-4 text-center">
      <h1 className="text-2xl font-semibold tracking-tight text-black">
        Issue not found
      </h1>
      <p className="mt-2 text-sm text-gray-600 dark:text-gray-500">
        It may not exist, or it hasn&apos;t been imported yet.
      </p>
      <Link
        href="/issues"
        className="mt-6 text-sm font-medium text-blue-600 hover:text-blue-500 hover:underline text-blue-400"
      >
        ← Back to issues
      </Link>
    </main>
  );
}
