import { describe, it, expect, vi } from 'vitest';
import { evaluateQuizAnswer, type AIContext } from './ai';

// Mock the GoogleGenAI class
const mockGenerateContent = vi.fn();

// The mock factory must return the module structure
vi.mock('@google/genai', () => {
    return {
        GoogleGenAI: class {
            constructor() { }
            get models() {
                return {
                    generateContent: mockGenerateContent
                };
            }
        }
    };
});

describe('AI Grading Service', () => {
    const mockContext: AIContext = {
        module: { id: 'm1', title: 'Test Mod', description: '', sections: [], metadata: { nextRecommendations: [] } },
        section: { type: 'quiz', id: 'q1', title: 'Quiz 1', questions: [], passingThreshold: 0.8 },
        slideIndex: 0
    };

    it('should return PASS when AI says PASS', async () => {
        mockGenerateContent.mockResolvedValue({
            text: "[PASS] Great job! You identified the key concepts correctly."
        });

        const result = await evaluateQuizAnswer("What is X?", "X is Y", mockContext);

        expect(result.pass).toBe(true);
        expect(result.feedback).toBe("Great job! You identified the key concepts correctly.");
    });

    it('should return FAIL when AI says FAIL', async () => {
        mockGenerateContent.mockResolvedValue({
            text: "[FAIL] Incorrect. X is actually Z."
        });

        const result = await evaluateQuizAnswer("What is X?", "X is A", mockContext);

        expect(result.pass).toBe(false);
        expect(result.feedback).toBe("Incorrect. X is actually Z.");
    });

    it('should handle unclear responses gracefully', async () => {
        mockGenerateContent.mockResolvedValue({
            text: "This seems correct but I'm not sure."
        });

        // Default behavior for malformed response? Maybe fail or manual review?
        // Let's assume we treat no [PASS] as fail for safety.
        const result = await evaluateQuizAnswer("What is X?", "X is Y", mockContext);

        expect(result.pass).toBe(false);
    });
});
