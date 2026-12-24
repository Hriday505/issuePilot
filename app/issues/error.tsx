"use client";

import { useEffect } from "react";

export default function IssuesError({error,retry,}: { error: unknown; retry: () => void}) {

  useEffect(() => {

    console.error(error);

  }, [error]);

  return (
    
    <main className="min-h-screen bg-white p-6">
      <div className="mx-auto max-w-md rounded-lg border border-gray-200 p-6 text-center">
        <h2 className="text-lg font-semibold text-gray-900">
          Could not load issues
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          Something went wrong while loading this page. Please try again.
        </p>
        <button
          type="button"
          onClick={() => retry()}
          className="mt-4 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Try again
        </button>
      </div>
    </main>
  );

}