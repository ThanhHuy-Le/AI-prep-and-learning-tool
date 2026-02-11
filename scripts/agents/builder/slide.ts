
import { generateText } from '../../utils/gemini.js';
import type { ModelVersion } from '../../utils/config.js';

export const buildSlide = async (item: any, masterContent: string, prevContext: string, moduleSlug: string, model: ModelVersion) => {
    const prompt = `
    You are a Content Author for an interactive course.
    
    ## CONTEXT
    **Module Master Document:**
    ${masterContent.slice(0, 10000)}... (truncated for context window if needed, though gemini-2.5-flash has large context)
    
    **Previous Slides (for flow):**
    ${prevContext.slice(-2000)}

    ## TASK
    Write the content for **Slide ${item.id}: ${item.title}**.
    
    ## FOCUS
    ${item.context}
    
    ## REQUIREMENTS
    1. **Content:** ~150-200 words. concise, clear, engaging.
    2. **Structure:**
       - **Title:** # ${item.title}
       - **Body:** Markdown text. Use bolding for emphasis.
       - **Image:** If the plan specified an image (${item.image || 'none'}), include it EXACTLY as: \`![${item.title}](/learning_modules/${moduleSlug}/images/${item.image})\`. Do NOT change the path.
    3. **Tone:** Educational but conversational.
    
    Output ONLY the Markdown content for this slide.
    `;

    const content = await generateText(model, prompt);
    return content;
};
