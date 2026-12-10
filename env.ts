import "server-only";
import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  DATABASE_URL_UNPOOLED: z.string().url(),
  GITHUB_TOKEN: z.string().optional(),
  GOOGLE_GENERATIVE_AI_API_KEY: z.string().min(1),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const fieldErrors: Record<string, string> = {};

  for (const issue of parsed.error.issues) {
    const fieldName = issue.path.join(".");

    fieldErrors[fieldName] = issue.message;
  }

  console.log(fieldErrors);

  throw new Error(
    `❌ Invalid environment variables:\n${JSON.stringify(fieldErrors, null, 2)}`,
  );
}

export const env = parsed.data;
