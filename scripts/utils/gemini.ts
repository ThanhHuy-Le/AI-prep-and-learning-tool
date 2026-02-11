
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import type { ModelVersion } from './config.js';

// Load .env from root
dotenv.config({ path: path.join(process.cwd(), '.env') });

const API_KEY = process.env.VITE_GEMINI_API_KEY;

if (!API_KEY) {
    throw new Error('VITE_GEMINI_API_KEY is missing in .env');
}

// Initialize the client
const genAI = new GoogleGenAI({ apiKey: API_KEY });

export type { ModelVersion };

/**
 * Returns the full response object, including grounding metadata.
 */
export const generateWithMeta = async (
    modelName: ModelVersion,
    prompt: string | any[],
    tools?: any[]
) => {
    try {
        const result = await genAI.models.generateContent({
            model: modelName,
            contents: prompt,
            config: {
                tools: tools
            }
        });
        return result;
    } catch (error) {
        console.error('Gemini API Error:', error);
        throw error;
    }
}

/**
 * Returns just the text response.
 */
export const generateText = async (
    modelName: ModelVersion,
    prompt: string | any[],
    tools?: any[]
): Promise<string> => {
    const response = await generateWithMeta(modelName, prompt, tools);
    return response.text || '';
}
