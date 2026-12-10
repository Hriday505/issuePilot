import { generateText } from "ai";

import { primaryModel } from "@/server/ai/model";

async function main() {
  const result = await generateText({
    prompt: "Say hi in exactly 5 words",
    model: primaryModel,
    maxRetries: 1,
    timeout: 15_000,
  });

  console.log(`${result.text} and ${result.usage}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
