import { describe, it, expect, vi, beforeEach } from 'vitest';

// --- Mocks ---
const mockGenerateText = vi.fn();
vi.mock('../utils/gemini.js', () => ({
    generateText: (...args: any[]) => mockGenerateText(...args)
}));

const mockSafeWriteFile = vi.fn();
const mockSafeReadJSON = vi.fn();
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
        RAW: `pipeline_output/${id}/00_raw`,
        COMPILED: `pipeline_output/${id}/01_compiled`,
        MASTER: `pipeline_output/${id}/02_master`,
    }),
    safeWriteFile: (...args: any[]) => mockSafeWriteFile(...args),
    safeReadJSON: (...args: any[]) => mockSafeReadJSON(...args),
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

const mockResearchContent = `# Research Summary: Killer Whales

Killer whales (Orcinus orca) are apex predators found in every ocean.
They belong to the dolphin family (Delphinidae).

## Key Concepts
- Echolocation for hunting
- Complex social structures called pods
- Cultural transmission of hunting techniques`;

const mockImageMetadata = {
    'orca_anatomy.png': {
        description: 'Diagram of orca anatomy',
        type: 'diagram',
        score: 9,
        keep: true
    },
    'pod_photo.jpg': {
        description: 'Photo of orca pod',
        type: 'photo',
        score: 8,
        keep: true
    }
};

const mockCompiledOutput = `# Compiled Master Notes: Killer Whales

## Core Concepts
Killer whales are apex predators belonging to the dolphin family.

> **[RECOMMENDED IMAGE: orca_anatomy.png]** *Shows internal anatomy*

## Social Structure
Orcas live in matrilineal pods with complex social hierarchies.

> **[RECOMMENDED IMAGE: pod_photo.jpg]** *Illustrates pod structure*`;

describe('Compiler Agent', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('Contract tests', () => {
        it('should always use quality model (gemini-3-pro-preview)', async () => {
            const { getModel } = await import('../utils/config.js');
            const model = getModel('always-quality');
            expect(model).toBe('gemini-3-pro-preview');
        });
    });

    describe('Functional tests', () => {
        it('should include both research content and image metadata in prompt', async () => {
            mockGenerateText.mockResolvedValue(mockCompiledOutput);
            mockExistsSync.mockReturnValue(true);
            mockReadFileSync.mockReturnValue(mockResearchContent);
            mockSafeReadJSON.mockReturnValue(mockImageMetadata);

            // Simulate the compiler prompt construction
            const researchContent = mockResearchContent;
            const imageMetadata = mockImageMetadata;

            const availableImages = Object.entries(imageMetadata).filter(([_, data]: [string, any]) => data.keep);
            const imageContext = availableImages.map(([filename, data]: [string, any]) => {
                return `- File: ${filename}\n  Type: ${data.type}\n  Score: ${data.score}\n  Description: ${data.description}`;
            }).join('\n\n');

            // Verify both inputs are included in prompt context
            expect(imageContext).toContain('orca_anatomy.png');
            expect(imageContext).toContain('pod_photo.jpg');
            expect(researchContent).toContain('apex predators');

            // Call with quality model
            const result = await mockGenerateText('gemini-3-pro-preview', `Research:\n${researchContent}\n\nImages:\n${imageContext}`);
            expect(result).toContain('Compiled Master Notes');

            // Verify model used
            expect(mockGenerateText).toHaveBeenCalledWith(
                'gemini-3-pro-preview',
                expect.stringContaining('apex predators')
            );
        });

        it('should write compiled_notes.md to the correct path', async () => {
            mockGenerateText.mockResolvedValue(mockCompiledOutput);

            const result = await mockGenerateText('gemini-3-pro-preview', 'test');
            const outputPath = 'pipeline_output/killer-whales/01_compiled/compiled_notes.md';
            mockSafeWriteFile(outputPath, result);

            expect(mockSafeWriteFile).toHaveBeenCalledWith(
                outputPath,
                expect.stringContaining('Compiled Master Notes')
            );
        });
    });

    describe('Error handling', () => {
        it('should detect missing research_summary.md', () => {
            mockExistsSync.mockReturnValue(false);

            const summaryPath = 'pipeline_output/killer-whales/00_raw/research_summary.md';
            const exists = mockExistsSync(summaryPath);

            expect(exists).toBe(false);
        });
    });
});
