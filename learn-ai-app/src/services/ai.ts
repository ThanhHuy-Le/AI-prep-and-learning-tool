import { GoogleGenerativeAI } from "@google/generative-ai";
import type { Module, ContentSection, QuizSection } from "../data/modules/schema.ts";

// Initialize Gemini lazily
let genAI: GoogleGenerativeAI | null = null;
let model: any = null;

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
        if (!genAI) {
            genAI = new GoogleGenerativeAI(API_KEY);
            model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-001" });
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
        const result = await model.generateContent({
            contents: [
                { role: 'model', parts: [{ text: systemPrompt }] },
                { role: 'user', parts: [{ text: userMessage }] }
            ]
        });

        const response = result.response;
        return response.text();

    } catch (error: any) {
        console.error("AI Service Error Details:", error);

        // Return more specific error message if possible
        if (error.message?.includes('API key not valid')) {
            return "Error: Invalid API Key. Please check your .env file.";
        }

        return "I'm having trouble connecting to the AI service right now. Please check the browser console for details.";
    }
};
