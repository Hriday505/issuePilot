import "server-only";

import { env } from "@/env";

import { createGoogleGenerativeAI } from "@ai-sdk/google";

export const PRIMARY_MODEL_ID = "gemini-3.5-flash-lite";

const google = createGoogleGenerativeAI({
  apiKey: env.GOOGLE_GENERATIVE_AI_API_KEY,
});

export const primaryModel = google(PRIMARY_MODEL_ID);
