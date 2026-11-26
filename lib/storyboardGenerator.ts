import { Type } from "@google/genai";
import { getAIClient, withRetry } from "./aiClient";

export interface StoryboardParams {
  prompt: string;
  durationLabel?: string;
  characterName?: string;
  audioStyle?: string;
  theme?: string;
  templateStyle?: string;
  aspectRatio?: string;
}

const MODULE_A_DURATION: Record<string, { episodes: number; totalScenes: number; prompt: string }> = {
  "36s": { episodes: 1, totalScenes: 5, prompt: "STRUCTURE: Circular Three-Act Micro. PACING: Rapid. CONSTRAINT: The final visual must match the opening visual." },
  "3m": { episodes: 5, totalScenes: 25, prompt: "STRUCTURE: Standard Three-Act." },
  "6m": { episodes: 10, totalScenes: 50, prompt: "STRUCTURE: Five-Act Dramatic Arc." },
  "15m": { episodes: 25, totalScenes: 125, prompt: "STRUCTURE: Hero's Journey." },
  "21m": { episodes: 35, totalScenes: 175, prompt: "STRUCTURE: 4-Act Sitcom." },
  "30m": { episodes: 50, totalScenes: 250, prompt: "STRUCTURE: A-Plot/B-Plot Interweave." },
  "45m": { episodes: 75, totalScenes: 375, prompt: "STRUCTURE: 8-Sequence Method." },
  "60m": { episodes: 100, totalScenes: 500, prompt: "STRUCTURE: 8-Sequence Method." }
};

export function constructMasterPrompt(params: StoryboardParams): { prompt: string; totalScenes: number } {
  const durConfig = MODULE_A_DURATION[params.durationLabel || "36s"] || MODULE_A_DURATION["36s"];
  const prompt = `
ROLE: You are an expert Screenwriter and Lead Cinematographer for AI Video generation.
TASK: Generate a production-ready film script with exactly ${durConfig.totalScenes} scenes.
Every block of 5 scenes forms an Episode: Scene 1 is 8s, scenes 2-5 are 7s each.
PREMISE: ${params.prompt}
PROTAGONIST: ${params.characterName || 'A protagonist'}
STYLE: ${params.templateStyle || 'Cinematic'}
ASPECT RATIO: ${params.aspectRatio || '16:9'}
AUDIO: ${params.audioStyle || 'narrated'}
THEME: ${params.theme || 'Natural'}
Output valid JSON only.
  `.trim();
  return { prompt, totalScenes: durConfig.totalScenes };
}

export async function generateStoryboardFromAI(params: StoryboardParams) {
  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
  const { prompt: masterPrompt, totalScenes } = constructMasterPrompt(params);

  if (apiKey && apiKey !== 'placeholder-key') {
    try {
      const ai = getAIClient();
      const model = process.env.LLM_MODEL || "gemini-2.5-flash";

      const result = await withRetry(async () => {
        return await ai.models.generateContent({
          model,
          contents: [{ role: 'user', parts: [{ text: masterPrompt }] }],
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                cast: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      description: { type: Type.STRING },
                      persona: { type: Type.STRING }
                    },
                    required: ["name", "description", "persona"]
                  }
                },
                globalStyle: { type: Type.STRING },
                scenes: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.NUMBER },
                      duration: { type: Type.NUMBER },
                      title: { type: Type.STRING },
                      subject: { type: Type.STRING },
                      environment: { type: Type.STRING },
                      action: { type: Type.STRING },
                      camera: { type: Type.STRING },
                      lighting: { type: Type.STRING },
                      tone: { type: Type.STRING },
                      audio: { type: Type.STRING }
                    },
                    required: ["id", "duration", "title", "subject", "environment", "action", "camera", "lighting", "tone", "audio"]
                  }
                }
              },
              required: ["cast", "globalStyle", "scenes"]
            }
          }
        });
      }, 2, "Director AI");

      const text = result.text;
      if (text) {
        const parsed = JSON.parse(text);
        if (parsed.scenes && Array.isArray(parsed.scenes)) {
          const scenesWithPrompts = parsed.scenes.map((s: any) => ({
            ...s,
            technicalPrompt: `Cinematic ${s.camera || 'wide view'} of ${s.subject} in ${s.environment}. Action: ${s.action}. Lighting: ${s.lighting}. Tone: ${s.tone}. 1080p high realism.`,
            riskScore: 0.1
          }));
          return {
            ...parsed,
            scenes: scenesWithPrompts,
            packageRisk: 0.1
          };
        }
      }
    } catch (err: any) {
      console.warn("AI generation failed, falling back to procedural generation:", err?.message || err);
    }
  }

  // Procedural Fallback if API key missing or during preview
  const protagonist = params.characterName || "Hero";
  const numScenes = Math.min(totalScenes, 5);
  const scenes = Array.from({ length: numScenes }, (_, i) => {
    const isAnchor = i % 5 === 0;
    const dur = isAnchor ? 8 : 7;
    const titles = ["The Awakening", "The Discovery", "The Obstacle", "The Climax", "The Resolution"];
    const actions = [
      `${protagonist} gazes into the horizon, taking the first decisive step.`,
      `${protagonist} navigates the changing terrain with focused determination.`,
      `${protagonist} faces an unexpected challenge and adjusts course with intense focus.`,
      `${protagonist} reaches the pinnacle of the endeavor in a burst of motion.`,
      `${protagonist} stands in victory as the visual atmosphere settles serenely.`
    ];
    return {
      id: i + 1,
      duration: dur,
      title: titles[i % titles.length] || `Scene ${i + 1}`,
      subject: `${protagonist}`,
      environment: `${params.theme || 'Cinematic landscape'} under dramatic atmospheric lighting`,
      action: actions[i % actions.length],
      camera: isAnchor ? "Slow cinematic dolly-in with shallow depth of field" : "Dynamic tracking pan",
      lighting: "Golden hour contrast with volumetric rim lighting",
      tone: "Epic, inspiring, and emotionally resonant",
      audio: `The journey begins here. Every detail matters in the unfolding vision.`,
      technicalPrompt: `Cinematic shot of ${protagonist} in ${params.theme || 'cinematic environment'}. Action: ${actions[i % actions.length]}. Lighting: golden hour rim light. 1080p photorealistic.`,
      riskScore: 0.1
    };
  });

  return {
    cast: [{ name: protagonist, description: `The lead character, dressed suitably for ${params.theme || 'the scene'}`, persona: "Determined and charismatic" }],
    globalStyle: params.templateStyle || "Cinematic Realism",
    scenes,
    packageRisk: 0.1
  };
}
