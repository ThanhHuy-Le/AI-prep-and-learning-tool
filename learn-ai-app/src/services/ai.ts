import { GoogleGenAI } from "@google/genai";
import type { Module, ContentSection, QuizSection } from "../data/modules/schema.ts";

// Initialize Gemini lazily
let ai: GoogleGenAI | null = null;

export interface AIContext {
    module: Module;
    section: ContentSection | QuizSection;
    slideIndex: number;
}

export const generateResponse = async (userMessage: string, context?: AIContext): Promise<string> => {
    // 1. verification: API Echo Test
    if (userMessage.startsWith("TEST_ECHO:")) {
        return userMessage.replace("TEST_ECHO:", "").trim();
    }

    const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

    if (!API_KEY) {
        return "Error: VITE_GEMINI_API_KEY is missing. Please set it in your .env file.";
    }

    try {
        if (!ai) {
            ai = new GoogleGenAI({ apiKey: API_KEY });
        }

        // 2. Build System Prompt with Context
        let systemPrompt = "You are a specialized AI Teaching Assistant for an interactive learning course.\n";

        if (context) {
            systemPrompt += `\nCURRENT CONTEXT:
Module: "${context.module.title}"
Section: "${context.section.title}" (Type: ${context.section.type})
`;

            if (context.section.type === 'content') {
                const slide = context.section.content[context.slideIndex];
                systemPrompt += `Current Slide Content:\n"${slide.content.map(b => b.type === 'text' ? b.content : '[Image/Media]').join('\n')}"\n`;
            } else if (context.section.type === 'quiz') {
                systemPrompt += `The user is currently taking a QUIZ.
IMPORTANT: You must NOT give the answers directly. 
You can explain concepts if the user is stuck, but refuse to provide the letter or exact solution for the current question.
`;
            }
        }

        // 3. Verification: Context Leak Test
        if (userMessage === "TEST_VERIFY_CONTEXT") {
            return `SYSTEM_PROMPT_DUMP:\n${systemPrompt}`;
        }

        // 4. Standard Generation
        // Combine system prompt and user message for the content
        const finalPrompt = `${systemPrompt}\n\nUSER QUESTION:\n${userMessage}`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-pro",
            contents: finalPrompt,
        });

        return response.text || "No response received.";

    } catch (error: any) {
        console.error("AI Service Error Details:", error);

        if (error.message?.includes('API key')) {
            return "Error: Invalid API Key. Please check your .env file.";
        }

        return "I'm having trouble connecting to the AI service right now. Please check the browser console for details.";
    }
};
