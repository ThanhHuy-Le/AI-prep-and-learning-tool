import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';
import { generateResponse, type AIContext } from './ai';
import type { Module, ContentSection } from '../data/modules/schema';

// Inline mock module to replace deleted why-nations-fail.ts
const mockModule: Module = {
    id: 'test-module',
    title: 'Why Nations Fail',
    description: 'A test module about institutional economics.',
    sections: [
        {
            type: 'content' as const,
            id: 'intro',
            title: 'Introduction',
            content: [
                {
                    id: 's1',
                    type: 'content' as const,
                    title: 'Slide 1',
                    content: [{ type: 'text' as const, content: 'Institutions are the key to understanding economic development.' }]
                }
            ]
        },
        {
            type: 'quiz' as const,
            id: 'quiz-1',
            title: 'Quiz 1',
            passingThreshold: 0.5,
            questions: [
                { id: 'q1', type: 'multiple-choice' as const, text: 'What matters most?', options: ['Institutions', 'Geography'], correctIndex: 0 }
            ]
        }
    ],
    metadata: {
        nextRecommendations: []
    }
};

// Integration Tests for AI Service
describe('AI Service Integration', () => {

    beforeAll(() => {
        vi.stubEnv('VITE_GEMINI_API_KEY', 'test-key-123');
    });

    afterAll(() => {
        vi.unstubAllEnvs();
    });

    it('ECHO Test: Should return the exact ID provided', async () => {
        const testId = '12345-uuid-test';
        const response = await generateResponse(`TEST_ECHO: ${testId}`);
        expect(response).toBe(testId);
    });

    it('CONTEXT Test: Should correctly construct system prompt from module data', async () => {
        const mockContext: AIContext = {
            module: mockModule,
            section: mockModule.sections[0],
            slideIndex: 0
        };

        const response = await generateResponse("TEST_VERIFY_CONTEXT", mockContext);

        const expectedSectionTitle = mockModule.sections[0].title;
        const firstSlideContent = (mockModule.sections[0] as ContentSection).content[0].content[0].content;

        expect(response).toContain('SYSTEM_PROMPT_DUMP');
        expect(response).toContain(`Module: "${mockModule.title}"`);
        expect(response).toContain(`Section: "${expectedSectionTitle}"`);
        expect(response).toContain(firstSlideContent);
    });

    it('QUIZ Context: Should include strict "Do not answer" instructions', async () => {
        const quizSectionIndex = mockModule.sections.findIndex(s => s.type === 'quiz');
        const mockContext: AIContext = {
            module: mockModule,
            section: mockModule.sections[quizSectionIndex],
            slideIndex: 0
        };

        const response = await generateResponse("TEST_VERIFY_CONTEXT", mockContext);

        expect(response).toContain('user is currently taking a QUIZ');
        expect(response).toContain('must NOT give the answers directly');
    });

});
