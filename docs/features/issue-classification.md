# Feature: Issue classification and batch triage

**Status:** done (v0)
**Version:** v0 (Phase 1)
**Branch:** `feat/issue-classification`

## What it does

Takes one GitHub issue (title + body) and returns a structured triage result:

- **category**: exactly one of `bug`, `feature`, `question`, `docs`, `other`
- **labels**: up to 3 technical areas, picked only from a fixed list (`auth`, `router`, `ui`, …), or `[]` if none fit
- **needsMoreInfo**: `true` when a maintainer would have to ask the author for essential details before acting (for example, a bug report with no steps to reproduce)

The model's answer is validated with Zod before the code uses it, so an invented category or an unknown label becomes a clear error instead of bad data. The function never reads or writes the database: it receives an issue and returns a `Result`. Scripts today, and background jobs (v1) and evals (v2) later, can all call it the same way.

A batch script, `scripts/triage-issues.ts`, runs the summariser and the classifier on issues that have not been triaged yet and saves one row per issue in the `issue_triage` table.

Example result from `classifyIssue()`:

```json
{
  "ok": true,
  "data": {
    "classification": {
      "category": "bug",
      "labels": ["router"],
      "needsMoreInfo": false
    },
    "modelId": "gemini-3.5-flash-lite"
  }
}
```

## Flow: one issue

```
caller (a script)               reads the issue from the DB, passes { title, body } down
        │
        ▼
server/ai/classify-issue.ts     classifyIssue(issue): orchestrates one model call
        │
        ├──► server/ai/format-issue.ts   formatIssue(issue): cuts the body to 4000 chars and wraps
        │                                title + body in <issue_title> / <issue_body> tags
        ▼
generateText (AI SDK)           sends CLASSIFY_INSTRUCTIONS + the tagged issue + the JSON Schema
  model: primaryModel           made from classificationSchema to Gemini (server/ai/model.ts)
        │
        ▼
Zod (classificationSchema)      checks the reply: valid → typed object, invalid → SDK throws
        │
        ▼
Result                          { ok: true, data: { classification, modelId } }
                                or { ok: false, error: "<message>" } from the catch
```

Data goes **down** as function arguments; answers come **up** as a `Result`. Only the caller (a script) touches the database.

## Design: batch triage

**Why:** the summariser and classifier work on one issue at a time and save nothing. The batch script connects them to the database, so the dashboard has results to show.

**In → out:**

|         | What                                                                                        |
| ------- | ------------------------------------------------------------------------------------------- |
| **In**  | Up to N issues (default 5) that have no `issue_triage` row for the current `TRIAGE_VERSION` |
| **Out** | One `issue_triage` row per issue, saved only if both AI calls succeed                       |

**Flow:**

```
scripts/triage-issues.ts  (the boss: owns DB access, pacing and logging)
   │
   ├── read limit from the command line (default 5; reject 0, negatives, non-numbers)
   │
   ├── 1 query: issues LEFT JOIN issue_triage (same issue AND same version)
   │            WHERE triage row IS NULL   → "not triaged yet"
   │
   ├── for each issue, one at a time:
   │     summariseIssue  → failed? log, failed++, continue
   │     wait 6 s
   │     classifyIssue   → failed? log, failed++, continue
   │     wait 6 s
   │     insert into issue_triage (onConflictDoNothing), ok++
   │
   └── print "done: X ok, Y failed"
```

**Data:** `issue_triage` table, one row per (issue, prompt version):

| Column                                              | Comes from                                     |
| --------------------------------------------------- | ---------------------------------------------- |
| `issue_id`                                          | `issues.id` (foreign key, `ON DELETE CASCADE`) |
| `version`                                           | `TRIAGE_VERSION` constant in the script        |
| `summary`                                           | `summariseIssue()`                             |
| `category`, `labels`, `needs_more_info`, `model_id` | `classifyIssue()`                              |
| `created_at`                                        | set by the database                            |

A unique index on `(issue_id, version)` blocks duplicate rows.

**What can break, and what happens:**

- Gemini times out or rate-limits → that issue is logged as failed, gets no row, and is picked up on the next run.
- The script runs twice → done issues are skipped by the query (layer 1); if the query has a bug, the unique index rejects the duplicate (layer 2).
- A typo in the limit (`abc`, `-3`) → usage message and exit 1, no AI calls.

**Security:** issue text is untrusted. It is wrapped in tags and the instructions tell the model to treat it as data. Results are only stored, never posted to GitHub.

**Cost:** 2 Gemini calls per issue. The 6 s waits keep us under the free-tier limit (~10 calls per minute). The default limit of 5 means a mistake costs at most 10 calls.

## Files

| File                                      | Job                                                                                       |
| ----------------------------------------- | ----------------------------------------------------------------------------------------- |
| `server/ai/classify-issue.ts`             | Zod schema, `Classification` type, and `classifyIssue()`                                  |
| `server/ai/summarise-issue.ts`            | `summariseIssue()`: one-sentence summary of an issue                                      |
| `server/ai/prompt/classify.ts`            | `CLASSIFY_INSTRUCTIONS`: the classifier's system prompt                                   |
| `server/ai/prompt/summarise.ts`           | `SUMMARISE_INSTRUCTIONS`: the summariser's system prompt                                  |
| `server/ai/format-issue.ts`               | `formatIssue()`: turns an issue into tagged prompt text; shared by both AI functions      |
| `server/ai/model.ts`                      | Configures the Gemini provider from `env` and exports `primaryModel` + `PRIMARY_MODEL_ID` |
| `server/db/schema.ts`                     | The `issueTriage` table (`issue_triage`)                                                  |
| `drizzle/0001_abandoned_madame_hydra.sql` | Migration that creates `issue_triage`                                                     |
| `lib/result.ts`                           | The `Result<T>` type used for every expected failure                                      |
| `scripts/test-classify.ts`                | Manual test: classify one issue by database id and print the result                       |
| `scripts/test-summarise.ts`               | Manual test: summarise one issue by database id and print the result                      |
| `scripts/triage-issues.ts`                | Batch: summarise + classify untriaged issues and save them                                |

## How to test it

Classify one issue (by database id), without saving:

```bash
pnpm script scripts/test-classify.ts 1
```

Expected: the classification is printed. Check the category by reading the issue yourself.

Triage and save one issue:

```bash
pnpm script scripts/triage-issues.ts 1
```

Expected: `#<number> ✓ <category>` and `done: 1 ok, 0 failed`. Run it again: it must pick a **different** issue. When every issue is done, it prints `Nothing to triage…`.

To check the failure path, set a fake model id in `server/ai/model.ts`: the script should print one error line per issue and `done: 0 ok, N failed`, not a stack trace.

Results seen on 2026-12-18:

| Issue                                            | Category | Labels               | needsMoreInfo |
| ------------------------------------------------ | -------- | -------------------- | ------------- |
| #102838 (hydration error after bot revalidation) | bug      | `[]`                 | false         |
| #103549                                          | bug      | `router`, `security` | false         |

## Design decisions

See `docs/decision.md` for the full reasoning. In short:

- **Fixed label list (Zod enum)**: the model cannot invent labels or spelling variants.
- **`other` category**: gives the model an honest answer for spam, thank-you notes and unclear issues.
- **`z.object`, not `z.strictObject`**: an extra field in the reply is dropped instead of failing the whole answer.
- **No summary in this schema**: the summariser is a separate function, so the classifier can be evaluated on its own in v2.
- **No reasoning field (v0)**: revisit if evals show wrong categories.
- **Separate `issue_triage` table, one row per (issue, version)**: keeps AI output apart from GitHub data and keeps history for comparing prompt versions.
- **All-or-nothing save**: a row is written only when both AI calls succeed.

## Limits and next steps

- [x] Instructions (system prompt) with security rules for untrusted issue text.
- [x] `category` description matches the enum value `docs`.
- [x] Test script (`scripts/test-classify.ts`).
- [x] Storage table + migration (`issue_triage`).
- [x] Batch script that triages issues one at a time, within Gemini free-tier rate limits.
- [ ] **The label list has no `rendering` / `hydration` label**, so issue #102838 got `[]`. Decide in v2 evals by comparing with real GitHub labels.
- [ ] **Only 2 real issues are imported**: the first page of 50 items from vercel/next.js was mostly pull requests. The import needs to fetch more pages (and a GitHub token) before the dashboard has useful data.
- [ ] `CLASSIFY_INSTRUCTIONS` repeats the category definitions that are also in the schema descriptions; keep them in one place.
- Labels are one fixed list for every repo. Later they should come from each repo's own GitHub labels.
- "Do not repeat labels" is only asked in the description; Zod does not enforce it.
- No fallback provider yet: a Gemini outage or rate limit returns an error (Groq fallback is planned).
- `sleep` is defined in both `scripts/triage-issues.ts` and `lib/fetch-with-retry.ts`; move it to `lib/sleep.ts`.
