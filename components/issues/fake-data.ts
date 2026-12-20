import type { IssueDetail, IssueRow } from "./types";

const MODEL_ID = "example-model-v1";
const PROMPT_VERSION = "triage-prompt-v3";

export const fakeIssues: IssueRow[] = [
  {
    number: 1291,
    title: "Crash on startup when config file contains a trailing comma",
    state: "open",
    githubCreatedAt: "2026-12-17T08:42:11Z",
    triage: {
      summary:
        "The CLI exits with an unhandled JSON parse error when widgets.config.json has a trailing comma. Reproducible on 4.2.0 and 4.2.1; a regression from the parser swap in 4.2.0.",
      category: "bug",
      labels: ["bug", "config", "regression"],
      needsMoreInfo: false,
      modelId: MODEL_ID,
      version: PROMPT_VERSION,
    },
  },
  {
    number: 1290,
    title: "Add a --dry-run flag to the publish command",
    state: "open",
    githubCreatedAt: "2026-12-16T19:05:47Z",
    triage: {
      summary:
        "Requests a flag that prints what publish would upload without sending anything. Two other users have asked for the same thing in the comments.",
      category: "feature",
      labels: ["enhancement", "cli"],
      needsMoreInfo: false,
      modelId: MODEL_ID,
      version: PROMPT_VERSION,
    },
  },
  {
    number: 1289,
    title: "It doesn't work on my machine",
    state: "open",
    githubCreatedAt: "2026-12-16T14:21:03Z",
    triage: {
      summary:
        "Reports that the build fails, with no error output, version, or operating system given. Cannot be reproduced from the description.",
      category: "bug",
      labels: ["bug", "needs-repro"],
      needsMoreInfo: true,
      modelId: MODEL_ID,
      version: PROMPT_VERSION,
    },
  },
  {
    number: 1288,
    title:
      "After upgrading from 4.1.3 to 4.2.0 the watch mode rebuilds every file in the monorepo on each save instead of only the changed package, which makes incremental builds take over ninety seconds on our CI runners and laptops",
    state: "open",
    githubCreatedAt: "2026-12-15T22:10:30Z",
    triage: null,
  },
  {
    number: 1287,
    title: "How do I use environment variables inside plugin options?",
    state: "open",
    githubCreatedAt: "2026-12-15T09:33:58Z",
    triage: {
      summary:
        "Asks whether plugin options can read from process.env or need a separate config loader. Likely answered by the configuration guide, but it is unclear which plugin they mean.",
      category: "question",
      labels: ["question", "plugins"],
      needsMoreInfo: true,
      modelId: MODEL_ID,
      version: PROMPT_VERSION,
    },
  },
  {
    number: 1286,
    title:
      "Migration guide still references the removed `legacyResolver` option",
    state: "closed",
    githubCreatedAt: "2026-12-13T11:48:19Z",
    triage: {
      summary:
        "The 4.x migration guide tells readers to set legacyResolver, which was removed in 4.0. Suggests replacing the section with the new resolver settings.",
      category: "docs",
      labels: ["documentation", "good first issue"],
      needsMoreInfo: false,
      modelId: MODEL_ID,
      version: PROMPT_VERSION,
    },
  },
  {
    number: 1285,
    title: "Bump minimum supported Node version in CI matrix",
    state: "closed",
    githubCreatedAt: "2026-12-11T16:02:44Z",
    triage: {
      summary:
        "Maintenance task: drop the oldest Node version from the CI matrix now that it is out of support. No user-facing change.",
      category: "other",
      labels: ["chore", "ci"],
      needsMoreInfo: false,
      modelId: MODEL_ID,
      version: PROMPT_VERSION,
    },
  },
  {
    number: 1284,
    title: "Windows: path separators break glob patterns in include/exclude",
    state: "open",
    githubCreatedAt: null,
    triage: null,
  },
];

export const fakeIssueDetail: IssueDetail = {
  number: 1291,
  title: "Crash on startup when config file contains a trailing comma",
  state: "open",
  githubCreatedAt: "2026-12-17T08:42:11Z",
  url: "https://github.com/octo-org/widgets/issues/1291",
  body: `### What happened

After upgrading to 4.2.0 the CLI crashes immediately if widgets.config.json has a trailing comma.

### Steps to reproduce

1. Create widgets.config.json:

   {
     "entry": "src/index.ts",
     "outDir": "dist",
   }

2. Run \`widgets build\`

### Expected

4.1.x accepted this file. Either keep accepting it or print a clear error that points at the line.

### Actual

SyntaxError: Unexpected token } in JSON at position 52
    at JSON.parse (<anonymous>)
    at loadConfig (node_modules/widgets/dist/config.js:41:17)

### Environment

- widgets 4.2.1
- Node 22.11.0
- macOS 15.1

<script>alert("this must show up as text, not run")</script>`,
  triage: {
    summary:
      "The CLI exits with an unhandled JSON parse error when widgets.config.json has a trailing comma. Reproducible on 4.2.0 and 4.2.1; a regression from the parser swap in 4.2.0.",
    category: "bug",
    labels: ["bug", "config", "regression"],
    needsMoreInfo: false,
    modelId: MODEL_ID,
    version: PROMPT_VERSION,
  },
};
