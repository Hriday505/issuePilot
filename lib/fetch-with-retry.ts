import { Result } from "./result";

const sleep = (ms: number) =>
  new Promise<void>((resolved) => setTimeout(resolved, ms));

export async function fetchWithRetry(
  url: string,
  opts: { retries: number; timeoutMs: number },
): Promise<Result<unknown>> {
  const { retries, timeoutMs } = opts;

  let lastError = "unknown error";

  // - each attempt times out after timeoutMs (AbortSignal.timeout)

  for (let attempt = 0; attempt <= retries; attempt++) {
    if (attempt > 0) {
      const wait = 500 * 2 ** (attempt - 1);

      await sleep(wait);
    }

    // Useful for seeing whether retries happen.\\

    console.log(`Attempt ${attempt + 1}: ${url}`);

    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });

      if (res.ok) {
        return { ok: true, data: await res.json() };
      }

      lastError = `HTTP ${res.status}`;

      if (
        res.status === 408 ||
        res.status === 429 ||
        (res.status >= 500 && res.status <= 599)
      ) {
        continue;
      }

      return { ok: false, error: lastError }; // permanent error → stop
    } catch (err) {
      console.log(
        (lastError = err instanceof Error ? err.message : String(err)),
      );
    }
  }

  return { ok: false, error: lastError };
}

// async function runTests() {
//   const opts = { retries: 3, timeoutMs: 1000 };

//   const baseUrl = "https://api.github.com/repos/vercel/next.js/issues";

//   // Test 1: Existing issue.
//   console.log("TEST 1: Existing issue");

//   const successResult = await fetchWithRetry(`${baseUrl}/1`, opts);

//   console.log(successResult);

//   // Test 2: Missing repository.
//   console.log("TEST 2: Missing repository");

//   const missingResult = await fetchWithRetry(
//     "https://api.github.com/repos/vercel/this-repo-does-not-exist/issues/1",
//     opts,
//   );

//   console.log(missingResult);

//   const issueIds = [1, 2, 3];

//   // Test 3: Start all three requests together.
//   console.time("parallel");

//   const parallelResults = await Promise.all(
//     issueIds.map((id) => fetchWithRetry(`${baseUrl}/${id}`, opts)),
//   );

//   console.timeEnd("parallel");
//   console.log("Parallel results:", parallelResults);

//   // Test 4: Finish each request before starting the next.
//   console.time("sequential");

//   const sequentialResults: Result<unknown>[] = [];

//   for (const id of issueIds) {
//     const result = await fetchWithRetry(`${baseUrl}/${id}`, opts);

//     sequentialResults.push(result);
//   }

//   console.timeEnd("sequential");
//   console.log("Sequential results:", sequentialResults);
// }

// runTests().catch(console.error);
