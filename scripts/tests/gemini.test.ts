import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock the @google/genai module — must use vi.hoisted for variables used in mock factories
const { mockGenerateContent } = vi.hoisted(() => {
    const mockGenerateContent = vi.fn();
    return { mockGenerateContent };
});

vi.mock('@google/genai', () => ({
    GoogleGenAI: class {
        models = { generateContent: mockGenerateContent };
    }
}));

// Must import AFTER mocking
import { generateWithMeta, generateText } from '../utils/gemini.js';

describe('gemini utility', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('generateWithMeta', () => {
        it('should pass model, prompt, and tools to the SDK', async () => {
            const mockResponse = {
                text: 'Test response',
                candidates: [{ content: { parts: [{ text: 'Test response' }], role: 'model' } }]
            };
            mockGenerateContent.mockResolvedValue(mockResponse);

            const result = await generateWithMeta('gemini-3-flash-preview', 'test prompt', [{ googleSearch: {} }]);

            expect(mockGenerateContent).toHaveBeenCalledWith({
                model: 'gemini-3-flash-preview',
                contents: 'test prompt',
                config: {
                    tools: [{ googleSearch: {} }]
                }
            });
            expect(result).toEqual(mockResponse);
        });

        it('should work without tools parameter', async () => {
            const mockResponse = { text: 'No tools' };
            mockGenerateContent.mockResolvedValue(mockResponse);

            await generateWithMeta('gemini-3-flash-preview', 'test prompt');

            expect(mockGenerateContent).toHaveBeenCalledWith({
                model: 'gemini-3-flash-preview',
                contents: 'test prompt',
                config: {
                    tools: undefined
                }
            });
        });

        it('should propagate API errors with clear messages', async () => {
            mockGenerateContent.mockRejectedValue(new Error('API quota exceeded'));

            await expect(generateWithMeta('gemini-3-flash-preview', 'test'))
                .rejects.toThrow('API quota exceeded');
        });
    });

    describe('generateText', () => {
        it('should return the text from the response', async () => {
            mockGenerateContent.mockResolvedValue({ text: 'Hello world' });

            const result = await generateText('gemini-3-flash-preview', 'test');
            expect(result).toBe('Hello world');
        });

        it('should return empty string when text is undefined', async () => {
            mockGenerateContent.mockResolvedValue({ text: undefined });

            const result = await generateText('gemini-3-flash-preview', 'test');
            expect(result).toBe('');
        });
    });
});
