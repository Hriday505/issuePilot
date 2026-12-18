# Decision log

One entry per design choice: **what** I chose and **why**, 2 lines each.
Newest at the bottom. If a decision is reversed, add a new entry instead of editing the old one.

---

## Phase 0 — setup

### 2026-12-02 — Validate env vars with Zod in `env.ts`

What: All config is read through the `env` object exported from `env.ts`, which parses `process.env` with Zod at startup.
Why: A missing or malformed variable fails immediately with a clear message, instead of crashing later at the first DB or API call.

### 2026-12-02 — Two database URLs: pooled and direct

What: The app uses `DATABASE_URL` (pooled); `drizzle-kit` migrations use `DATABASE_URL_UNPOOLED` (direct).
Why: Many short app connections go through Neon's pooler; migrations need a direct session connection, which the pooler can't guarantee.

### 2026-12-02 — Expected failures return `Result<T>` instead of throwing

What: Functions that can fail in normal use (network calls, parsing) return `{ ok: true, data } | { ok: false, error }`.
Why: The caller is forced by TypeScript to handle the failure case; `throw` is kept for real bugs only.

### 2026-12-02 — `fetchWithRetry`: retry only on transient errors

What: Retry on timeouts, network errors, 408, 429 and 5xx, with exponential backoff (500 ms, 1 s, 2 s…); stop immediately on other 4xx.
Why: Transient errors often succeed on retry; a 404 or 401 will fail the same way every time, so retrying only wastes time and rate limit.

---

## Phase 1 — week 1

### 2026-12-03 — Issues table: two unique constraints

What: `issues.github_id` is unique, and `(repo_id, number)` is unique.
Why: `github_id` is GitHub's stable global ID, so it's the key for upserts; `(repo_id, number)` matches how humans refer to an issue (`#123` in a repo) and blocks duplicates.

### 2026-12-03 — Labels stored as `jsonb` string array

What: `issues.labels` is `jsonb` typed as `string[]`, default `[]`, not a separate `labels` table.
Why: In v0 labels are only displayed and filtered; a join table is extra work that isn't needed until labels have their own data.

### 2026-12-07 — Moved DB code from `app/server/` to `server/`

What: Schema and DB client now live in `server/db/` at the repo root; `drizzle.config.ts` points there.
Why: `app/` is for routes only; server-only code lives in `server/`, as the folder layout in CLAUDE.md says.

### 2026-12-07 — `server/db/schema.ts` does NOT import `server-only`

What: An intentional exception to the rule that every file in `server/` starts with `import "server-only"`.
Why: `drizzle-kit` loads the schema outside Next.js's `react-server` condition, where `server-only` throws; the schema holds no secrets, so the risk is low.

### 2026-12-07 — DB client uses the `neon-http` driver

What: `server/db/index.ts` uses `drizzle-orm/neon-http` (one HTTP request per query) instead of a WebSocket/TCP pool.
Why: Works well in serverless and scripts with no connections to manage. Trade-off: no interactive transactions (only `db.batch`), which I'll revisit if I need them.

### 2026-12-07 — `.env.example` is committed, `.env.local` is not

What: `.env.example` lists every variable name with empty values; `.gitignore` has `!.env.example` to let it through the `.env*` rule.
Why: Anyone who clones the repo (or CI) knows which variables to set, without real secrets ever being committed.

---

## Deferred (decided "not yet")

### 2026-12-07 — GitHub auth headers postponed

What: `fetchWithRetry` calls the GitHub API without a token or custom headers for now.
Why: I'm only importing one issue at a time, so the 60 requests/hour unauthenticated limit is enough. **Must add before Phase 1 bulk import** (the token gives 5,000/hour).

### 2026-12-10 — AI enever ead the db

"AI task functions take data as input and return Result; they never read the DB. Why: reusable in scripts, Inngest jobs (v1) and evals (v2)."

## Issue classifier v0

- needsMoreInfo measures triage readiness, not summarizability.
- Evaluate missing information according to the issue category.
- Use only a boolean for v0; display a "Needs more information" badge.
- Defer a missingInformation list until the UI supports showing it.
- Define categories directly in the schema descriptions.
- Omit a reasoning field because v0 has no UI requirement for it.
- Use object to reject unexpected output fields.
- Zod validates structure; it does not guarantee correct classification.

## the 7 questions

1 why : the user wnat to check the category, tyep and summery of a perticuler github issue they are facing so they will not run any script they will click any button from interface and it will show them

2. in-> out : we will store the fetch github repo issues and store it on database (In)
   and Model will made category, label, summerization fro each issue using the classification zod and instruction and save it on a table .

3. we will create a new table name issue_triage linked to issues

4.                     scripts/triage-issues.ts   (the boss)
                   │
5. read ───────┼──► issues table: "give me 5 issues with no triage yet"
   │
6. for EACH issue, one at a time:
   ├──► summariseIssue(title, body) ──► Gemini
   │ wait 6 sec
   ├──► classifyIssue(title, body) ──► Gemini
   │ wait 6 sec
7. save ───────┼──► issue_triage table
   │
8. print ───────┴──► "✓ #12" or "✗ #13: <error>"
