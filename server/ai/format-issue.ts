import "server-only";

const MAX_BODY_LENGTH = 4000;

function limitBodyText(text: string) {
  return text.slice(0, MAX_BODY_LENGTH);
}

export function formatIssue(issue: {
  title: string;
  body: string | null;
}): string {
  const prompt = `

<issue_title>
${issue.title}
</issue_title>

<issue_body>
${limitBodyText(issue.body ?? "")}
</issue_body>
`;

  return prompt;
}
