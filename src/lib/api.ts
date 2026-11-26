import axios from 'axios';
import { getConfig } from "../config";

const api = axios.create({
  timeout: 300000, 
});

const getBaseUrl = () => {
    const { apiUrl } = getConfig();
    return apiUrl || '';
};

/**
 * GENERATE STORYBOARD (ASYNC POLLING)
 * Sends request, gets jobId, and polls until finished.
 */
export const generateStoryboard = async (prompt: string, durationLabel: string, characterName: string, audioStyle: string, theme: string, templateStyle: string, aspectRatio: string) => {
    try {
        const baseUrl = getBaseUrl();
        // 1. Initial Request
        const initRes = await api.post(`${baseUrl}/api/generate-storyboard`, { 
            prompt, durationLabel, characterName, audioStyle, theme, templateStyle, aspectRatio 
        });

        const { jobId } = initRes.data;
        if (!jobId) throw new Error("Backend failed to provide a Job ID");

        // 2. Polling Loop
        let attempts = 0;
        const maxAttempts = 150; // 5 minutes total

        while (attempts < maxAttempts) {
            attempts++;
            const statusRes = await api.get(`${baseUrl}/api/storyboard-status/${jobId}`);
            const job = statusRes.data;

            if (job.status === 'completed') return job.data;
            if (job.status === 'error') throw new Error(job.error || "AI Generation Failed");

            // Wait 2 seconds before next poll
            await new Promise(r => setTimeout(r, 2000));
        }

        throw new Error("Storyboard generation timed out after 5 minutes.");

    } catch (error: any) {
        console.error("Storyboard Error:", error);
        const message = error.response?.data?.error || error.message || "Failed to generate storyboard";
        throw new Error(message);
    }
};

export const generateScene = async (projectId: string, userId: string, sceneIndex: number, technicalPrompt: string, aspectRatio: string, imageBase64?: string, previousVideoUrl?: string, isLastScene?: boolean) => {
    try {
        const response = await api.post(`${getBaseUrl()}/api/generate-scene`, { 
            projectId, userId, sceneIndex, technicalPrompt, aspectRatio, imageBase64, previousVideoUrl, isLastScene 
        });
        return response.data;
    } catch (error: any) {
        const message = error.response?.data?.error || error.message || "Failed to generate scene";
        throw new Error(message);
    }
};

export const getCredits = async (userId: string) => {
    try {
        const response = await api.get(`${getBaseUrl()}/api/credits/${userId}`);
        return response.data;
    } catch (error) {
        return { credits: 0, free_credits: 0 };
    }
};

export const submitSuggestion = async (userId: string | undefined, email: string | undefined, message: string) => {
    try { await api.post(`${getBaseUrl()}/api/suggest`, { userId, email, message }); } catch (e) {}
};

export const submitSupportTicket = async (email: string, subject: string, message: string) => {
    try { await api.post(`${getBaseUrl()}/api/support`, { email, subject, message }); } catch (e) {}
};
