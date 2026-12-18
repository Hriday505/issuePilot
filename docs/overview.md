# IssuePilot overview

## The problem

Popular open-source projects like Next.js get dozens of new GitHub issues every day.
Maintainers have to read each one by hand, even when the same question was already
asked and answered before. Meanwhile, the person who opened the issue waits a long time for a reply.

## What it does

```
New issue arrives
      │
      ▼
IssuePilot reads it:
  📝 summary:     "User reports Google login fails on Safari 17 after v3.2 update"
  🏷  category:    bug
  🏷  labels:      auth
  ⚠️  needs info:  yes (no steps to reproduce)
  🔁 duplicates:  "looks like #812"                     (v1)
  ✉️  draft reply: "Thanks! Could you share steps…"      (v1)
      │
      ▼
Maintainer's dashboard:   [✅ Approve]  [✏️ Edit]  [🗑 Discard]

```

## Golden rule

Nothing is ever posted to GitHub without a human clicking Approve, because AI makes mistakes.
A wrong label on a dashboard does no harm, but a wrong public reply damages trust.
The AI suggests; the human decides.

## Versions

- v0: import issues,summarise,classify,save results,dashboard,sign-in, chat
- v1: GitHub webhook,background jobs, duplicates (vectors),draft replies + RAG,approval flow
- v2: evals (quality), tracing + cost , security tests , Docker, CI, AWS
- v3: code-locator agent, MCP server
