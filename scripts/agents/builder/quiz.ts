
import { generateText } from '../../utils/gemini.js';

export const buildQuiz = async (item: any, masterContent: string) => {
    const prompt = `
    You are an Assessment Specialist.
    
    ## CONTEXT
    **Module Master Document:**
    ${masterContent.slice(0, 10000)}...
    
    ## TASK
    Create a Quiz Question for **${item.title}**.
    
    ## FOCUS
    ${item.context}
    
    ## OUTPUT FORMAT (Strict Markdown)
    # Quiz: ${item.title}
    Context: Verify understanding of [Topic].
    
    ## Question
    [Clear Question Stem]
    - [ ] [Distractor 1]
    - [x] [Correct Answer]
    - [ ] [Distractor 2]
    - [ ] [Distractor 3]
    
    ## Question (Optional, if title implies multiple concepts)
    [Second Question]
    > schema: short-answer
    > grading: ai
    > ideal: [Ideal Answer]
    
    Only output the Markdown content.
    `;

    // Use gemini-2.5-flash for speed/structured tasks
    const content = await generateText('gemini-2.5-flash', prompt);
    return content;
};
