# Feature: Issue classification

**Status:** in progress on branch `feat/issue-classification`
**Version:** v0 (Phase 1)

## What it does

Takes one GitHub issue (title + body) and returns a structured triage result:

- **category**: exactly one of `bug`, `feature`, `question`, `docs`, `other`
- **labels**: up to 3 technical areas, picked only from a fixed list (`auth`, `router`, `ui`, …), or `[]` if none fit
- **needsMoreInfo**: `true` when a maintainer would have to ask the author for essential details before acting (for example, a bug report with no steps to reproduce)

The model's answer is validated with Zod before the code uses it, so an invented category or an unknown label becomes a clear error instead of bad data. The function never reads or writes the database: it receives an issue and returns a `Result`. Scripts today, and background jobs (v1) and evals (v2) later, can all call it the same way.

Example result:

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

## Flow

```
scripts/test-classify.ts        reads 1 issue from the DB, passes { title, body } down
        │
        ▼
server/ai/classify-issue.ts     classifyIssue(issue): orchestrates one model call
        │
        ├──► server/ai/format-issue.ts   formatIssue(issue): cuts the body to 4000 chars and wraps
        │                                title + body in <issue_title> / <issue_body> tags
        ▼
generateText (AI SDK)           sends the tagged issue + the JSON Schema made from
  model: primaryModel           classificationSchema to Gemini (configured in server/ai/model.ts)
        │
        ▼
Zod (classificationSchema)      checks the reply: valid → typed object, invalid → SDK throws
        │
        ▼
Result                          { ok: true, data: { classification, modelId } }
                                or { ok: false, error: "<message>" } from the catch
```

Data goes **down** as function arguments; answers come **up** as a `Result`. Only the caller (a script) touches the database.

## Files

| File                          | Job                                                                                         |
| ----------------------------- | ------------------------------------------------------------------------------------------- |
| `server/ai/classify-issue.ts` | Zod schema, `Classification` type, and `classifyIssue()`                                    |
| `server/ai/format-issue.ts`   | `formatIssue()`: turns an issue into tagged prompt text; shared with the summariser         |
| `server/ai/model.ts`          | Configures the Gemini provider from `env` and exports `primaryModel` + `PRIMARY_MODEL_ID`   |
| `lib/result.ts`               | The `Result<T>` type used for every expected failure                                        |
| `scripts/test-classify.ts`    | _(to do)_ Manual test: classify one issue by database id and print the result               |

## How to test it

_(Available once `scripts/test-classify.ts` exists.)_

```bash
pnpm script scripts/test-classify.ts 1
```

Expected: the issue title and its classification are printed. Check the category by reading the issue yourself. Try at least one bug, one feature request and one question.

To check the failure path, set a fake model id in `server/ai/model.ts`: the script should print a one-line error, not a stack trace.

## Design decisions

See `docs/decision.md` for the full reasoning. In short:

- **Fixed label list (Zod enum)**: the model cannot invent labels or spelling variants.
- **`other` category**: gives the model an honest answer for spam, thank-you notes and unclear issues.
- **`z.object`, not `z.strictObject`**: an extra field in the reply is dropped instead of failing the whole answer.
- **No summary in this schema**: the summariser is a separate function, so the classifier can be evaluated on its own in v2.
- **No reasoning field (v0)**: revisit if evals show wrong categories.

## Limits and next steps

- [ ] **Instructions (system prompt) not written yet.** The classifier currently runs without security rules telling the model that issue text is untrusted.
- [ ] The `category` description still says `documentation:` while the enum value is `docs`.
- [ ] Test script (`scripts/test-classify.ts`).
- [ ] Results are not saved yet: storage table + migration.
- [ ] Batch script to classify many issues one at a time, within Gemini free-tier rate limits.
- Labels are one fixed list for every repo. Later they should come from each repo's own GitHub labels.
- "Do not repeat labels" is only asked in the description; Zod does not enforce it.
- No fallback provider yet: a Gemini outage or rate limit returns an error (Groq fallback is planned).
