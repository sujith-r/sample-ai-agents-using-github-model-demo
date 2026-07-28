import ModelClient, { isUnexpected } from "@azure-rest/ai-inference";
import { AzureKeyCredential } from "@azure/core-auth";
import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

const token = process.env["GITHUB_TOKEN"];
const endpoint = "https://models.github.ai/inference";
const model = "microsoft/Phi-4-reasoning";

export async function main() {
  const client = ModelClient(
    endpoint,
    new AzureKeyCredential(token),
  );

  // Set up the readline interface for command-line input
  const rl = readline.createInterface({ input, output });

  try {
    // Prompt the user for a question
    const userInput = await rl.question("Ask the model something: ");

    const response = await client.path("/chat/completions").post({
      body: {
        messages: [
          { role: "user", content: userInput }
        ],
        temperature: 1.0,
        top_p: 1.0,
        max_tokens: 1000,
        model: model
      }
    });

    if (isUnexpected(response)) {
      throw response.body.error;
    }

    console.log("\nModel Response:");
    console.log(response.body.choices[0].message.content);
  } finally {
    // Always close the readline interface when done
    rl.close();
  }
}

main().catch((err) => {
  console.error("The sample encountered an error:", err);
});