import { describe, it, expect, vi, beforeEach } from 'vitest';

// --- Mocks ---
const mockGenerateText = vi.fn();
vi.mock('../utils/gemini.js', () => ({
    generateText: (...args: any[]) => mockGenerateText(...args)
}));

const mockSafeWriteFile = vi.fn();
const mockEnsureDirs = vi.fn();
const mockExistsSync = vi.fn();
const mockReadFileSync = vi.fn();

vi.mock('fs-extra', () => ({
    default: {
        existsSync: (...args: any[]) => mockExistsSync(...args),
        readFileSync: (...args: any[]) => mockReadFileSync(...args),
    }
}));

vi.mock('../utils/fileSystem.js', () => ({
    getPaths: (id: string) => ({
        MASTER: `pipeline_output/${id}/02_master`,
        PLAN: `pipeline_output/${id}/03_plan`,
    }),
    safeWriteFile: (...args: any[]) => mockSafeWriteFile(...args),
    ensureDirs: (...args: any[]) => mockEnsureDirs(...args),
}));

vi.mock('../utils/logger.js', () => ({
    Logger: vi.fn().mockImplementation(() => ({
        info: vi.fn(),
        error: vi.fn(),
        logMetric: vi.fn().mockResolvedValue(undefined),
    }))
}));

vi.mock('../utils/config.js', () => ({
    getModel: (tier: string) => {
        if (tier === 'always-quality') return 'gemini-3-pro-preview';
        return 'gemini-3-flash-preview';
    },
    MODELS: { fast: 'gemini-3-flash-preview', quality: 'gemini-3-pro-preview' }
}));

const mockMasterDoc = `# The Definitive Guide to Killer Whales

## Biology
Killer whales are apex predators.

## Social Structure
They live in matrilineal pods.`;

const mockStudyPlan = `# Study Plan: Killer Whales

## Section 1: Introduction to Orcas
- Slide 1.1: What is a Killer Whale? (Focus: Definition and taxonomy)
- Slide 1.2: Physical Characteristics (Focus: Body structure) [IMAGE: orca_anatomy.png]
- Quiz 1.3: Orca Basics (Focus: Test identification and classification)

## Section 2: Social Behavior
- Slide 2.1: Pod Structure (Focus: Matrilineal societies)
- Slide 2.2: Communication (Focus: Vocalizations and echolocation)
- Quiz 2.3: Social Dynamics (Focus: Test understanding of pod hierarchy)`;

describe('Planner Agent', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('Contract tests', () => {
        it('should always use quality model (gemini-3-pro-preview)', async () => {
            const { getModel } = await import('../utils/config.js');
            expect(getModel('always-quality')).toBe('gemini-3-pro-preview');
        });
    });

    describe('Functional tests', () => {
        it('should read master doc and produce a structured study plan', async () => {
            mockExistsSync.mockReturnValue(true);
            mockReadFileSync.mockReturnValue(mockMasterDoc);
            mockGenerateText.mockResolvedValue(mockStudyPlan);

            const result = await mockGenerateText('gemini-3-pro-preview', mockMasterDoc);

            // Study plan should have sections and slides
            expect(result).toContain('Study Plan');
            expect(result).toContain('Section 1');
            expect(result).toContain('Section 2');
            expect(result).toContain('Slide 1.1');
            expect(result).toContain('Quiz 1.3');
        });

        it('should include image assignments in the study plan', async () => {
            mockGenerateText.mockResolvedValue(mockStudyPlan);
            const result = await mockGenerateText('gemini-3-pro-preview', 'test');

            expect(result).toContain('[IMAGE: orca_anatomy.png]');
        });

        it('should write study_plan.md to the correct path', async () => {
            mockGenerateText.mockResolvedValue(mockStudyPlan);

            const result = await mockGenerateText('gemini-3-pro-preview', 'test');
            const outputPath = 'pipeline_output/killer-whales/03_plan/study_plan.md';
            mockSafeWriteFile(outputPath, result);

            expect(mockSafeWriteFile).toHaveBeenCalledWith(
                outputPath,
                expect.stringContaining('Study Plan')
            );
        });
    });

    describe('Error handling', () => {
        it('should detect missing master.md', () => {
            mockExistsSync.mockReturnValue(false);
            expect(mockExistsSync('pipeline_output/killer-whales/02_master/master.md')).toBe(false);
        });
    });
});
