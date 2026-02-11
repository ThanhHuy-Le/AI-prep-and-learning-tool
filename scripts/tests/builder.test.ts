import { describe, it, expect, vi, beforeEach } from 'vitest';

// --- Mocks ---
const mockGenerateText = vi.fn();
vi.mock('../utils/gemini.js', () => ({
    generateText: (...args: any[]) => mockGenerateText(...args)
}));

vi.mock('../utils/config.js', () => ({
    getModel: (tier: string) => {
        if (tier === 'fast') return 'gemini-3-flash-preview';
        if (tier === 'always-quality') return 'gemini-3-pro-preview';
        return 'gemini-3-flash-preview';
    },
    MODELS: { fast: 'gemini-3-flash-preview', quality: 'gemini-3-pro-preview' }
}));

describe('Builder Agent', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('buildSlide', () => {
        it('should accept moduleSlug and model parameters', async () => {
            mockGenerateText.mockResolvedValue('# Slide 1.1: What is a Killer Whale?\n\nKiller whales are apex predators.');

            const { buildSlide } = await import('../agents/builder/slide.js');
            const result = await buildSlide(
                { title: 'What is a Killer Whale?', context: 'Definition', image: null },
                'Master doc content here',
                'No previous context.',
                'killer-whales',
                'gemini-3-flash-preview'
            );

            expect(result).toContain('Killer Whale');
            expect(mockGenerateText).toHaveBeenCalledWith(
                'gemini-3-flash-preview',
                expect.any(String)
            );
        });

        it('should include image reference in prompt when item has an image', async () => {
            mockGenerateText.mockResolvedValue('# Slide\n\n![Anatomy](/learning_modules/killer-whales/images/anatomy.png)');

            const { buildSlide } = await import('../agents/builder/slide.js');
            await buildSlide(
                { title: 'Anatomy', context: 'Body structure', image: 'anatomy.png' },
                'Master doc',
                'Previous slide.',
                'killer-whales',
                'gemini-3-flash-preview'
            );

            const prompt = mockGenerateText.mock.calls[0][1];
            expect(prompt).toContain('anatomy.png');
            expect(prompt).toContain('/learning_modules/killer-whales/images/');
        });
    });

    describe('buildQuiz', () => {
        it('should accept model parameter', async () => {
            mockGenerateText.mockResolvedValue('# Quiz: Orca Basics\n\n## Question\nWhat family do orcas belong to?\n- [ ] Whale\n- [x] Dolphin\n- [ ] Seal\n- [ ] Shark');

            const { buildQuiz } = await import('../agents/builder/quiz.js');
            const result = await buildQuiz(
                { title: 'Orca Basics', context: 'Classification' },
                'Master doc content',
                'gemini-3-flash-preview'
            );

            expect(result).toContain('Quiz');
            expect(result).toContain('Question');
            expect(mockGenerateText).toHaveBeenCalledWith(
                'gemini-3-flash-preview',
                expect.any(String)
            );
        });
    });

    describe('Image path normalization', () => {
        // Test the regex that normalizes image paths in builder/index.ts
        const normalizeImagePaths = (content: string, slug: string) => {
            return content.replace(
                /!\[([^\]]*)\]\(\/?(?:content\/)?(?:\[module-slug\]|[\w-]+)\/images\/([\w.-]+)\)/g,
                `![$1](/learning_modules/${slug}/images/$2)`
            );
        };

        it('should normalize /content/[module-slug]/images/... paths', () => {
            const input = '![Anatomy](/content/[module-slug]/images/anatomy.png)';
            const result = normalizeImagePaths(input, 'killer-whales');
            expect(result).toBe('![Anatomy](/learning_modules/killer-whales/images/anatomy.png)');
        });

        it('should normalize /content/some-slug/images/... paths', () => {
            const input = '![Photo](/content/some-slug/images/photo.jpg)';
            const result = normalizeImagePaths(input, 'killer-whales');
            expect(result).toBe('![Photo](/learning_modules/killer-whales/images/photo.jpg)');
        });

        it('should normalize paths without /content/ prefix', () => {
            const input = '![Chart](killer-whales/images/chart.png)';
            const result = normalizeImagePaths(input, 'killer-whales');
            expect(result).toBe('![Chart](/learning_modules/killer-whales/images/chart.png)');
        });

        it('should normalize already-correct paths (idempotent)', () => {
            const input = '![Img](/learning_modules/killer-whales/images/img.png)';
            const result = normalizeImagePaths(input, 'killer-whales');
            expect(result).toBe('![Img](/learning_modules/killer-whales/images/img.png)');
        });

        it('should handle multiple image references in one document', () => {
            const input = `Some text
![A](/content/[module-slug]/images/a.png)
More text
![B](killer-whales/images/b.jpg)`;

            const result = normalizeImagePaths(input, 'killer-whales');
            expect(result).toContain('/learning_modules/killer-whales/images/a.png');
            expect(result).toContain('/learning_modules/killer-whales/images/b.jpg');
        });
    });
});
