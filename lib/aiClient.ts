import { GoogleGenAI } from "@google/genai";

let aiInstance: GoogleGenAI | null = null;

export const getAIClient = () => {
  if (aiInstance) return aiInstance;
  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (apiKey && apiKey.length > 5) {
    aiInstance = new GoogleGenAI({ apiKey });
  } else if (process.env.GCP_PROJECT_ID) {
    aiInstance = new GoogleGenAI({
      vertexai: true,
      project: process.env.GCP_PROJECT_ID,
      location: 'global',
    } as any);
  } else {
    aiInstance = new GoogleGenAI({ apiKey: 'placeholder-key' });
  }
  return aiInstance;
};

export async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  label = "AI Request",
  initialDelay = 1000
): Promise<T> {
  let delay = initialDelay;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      const errorStr = JSON.stringify(error);
      const isRateLimit =
        error.message?.includes("429") ||
        error.status === 429 ||
        errorStr.includes("RESOURCE_EXHAUSTED");

      if (isRateLimit && i < maxRetries - 1) {
        console.warn(`[${label}] Rate limit. Cooling down for ${delay / 1000}s...`);
        await new Promise((r) => setTimeout(r, delay));
        delay *= 2;
        continue;
      }
      throw error;
    }
  }
  return await fn();
}
