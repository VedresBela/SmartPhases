import { validateAndParseAIResponse, generateWithValidationRetry } from './src/utils/aiResponseValidator';

async function test() {
  const mockToken = "mock";
  try {
    const data = await generateWithValidationRetry({
      idToken: mockToken,
      originalPrompt: "Test prompt",
      validator: validateAndParseAIResponse,
      generate: async (promptText) => {
        // mock generation
         return JSON.stringify({
             title: "Title",
             content: "Content",
             caption: "Caption",
             hashtags: ["one"]
         });
      },
      repair: async (mlf) => mlf,
    });
    console.log("Success:", data);
  } catch (e) {
    console.error("Failed:", e);
  }
}

test();
