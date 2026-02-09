import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';
import { generateResponse, type AIContext } from './ai';
import { whyNationsFailModule } from '../data/modules/why-nations-fail';

// Integration Tests for AI Service
// These run against the real API logic but use special "TEST_" flags to avoid hitting quotas or needing keys in CI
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
        // Construct a mock context
        const mockContext: AIContext = {
            module: whyNationsFailModule,
            section: whyNationsFailModule.sections[0], // Intro (Content)
            slideIndex: 0
        };

        const response = await generateResponse("TEST_VERIFY_CONTEXT", mockContext);

        // Use Type Assertion for the known structure of the mock module
        const expectedSectionTitle = whyNationsFailModule.sections[0].title;
        // Access content safely. We know section[0] is content type from our mock data file
        const firstSlideContent = (whyNationsFailModule.sections[0] as any).content[0].content[0].content;

        expect(response).toContain('SYSTEM_PROMPT_DUMP');
        expect(response).toContain(`Module: "${whyNationsFailModule.title}"`);
        expect(response).toContain(`Section: "${expectedSectionTitle}"`);
        expect(response).toContain(firstSlideContent);
    });

    it('QUIZ Context: Should include strict "Do not answer" instructions', async () => {
        // Find the quiz section
        const quizSectionIndex = whyNationsFailModule.sections.findIndex(s => s.type === 'quiz');
        const mockContext: AIContext = {
            module: whyNationsFailModule,
            section: whyNationsFailModule.sections[quizSectionIndex],
            slideIndex: 0
        };

        const response = await generateResponse("TEST_VERIFY_CONTEXT", mockContext);

        expect(response).toContain('user is currently taking a QUIZ');
        expect(response).toContain('must NOT give the answers directly');
    });

});
