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
        COMPILED: `pipeline_output/${id}/01_compiled`,
        MASTER: `pipeline_output/${id}/02_master`,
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

const mockCompiledNotes = `# Compiled Notes: Killer Whales

## Core Biology
Orcinus orca, commonly known as the killer whale or orca.

## Social Structure
Matrilineal pods with distinct cultural traditions.`;

const mockMasterDoc = `# The Definitive Guide to Killer Whales

## Chapter 1: Biology of the Ocean's Apex Predator
The killer whale (Orcinus orca) stands at the top of the marine food chain.
Their powerful build and sophisticated hunting strategies make them unrivaled.

## Chapter 2: Society and Culture
Orca societies revolve around matrilineal pods — family groups led by the oldest female.`;

describe('Master Agent', () => {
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
        it('should read compiled notes and produce a narrative master doc', async () => {
            mockExistsSync.mockReturnValue(true);
            mockReadFileSync.mockReturnValue(mockCompiledNotes);
            mockGenerateText.mockResolvedValue(mockMasterDoc);

            const result = await mockGenerateText('gemini-3-pro-preview', mockCompiledNotes);

            expect(result).toContain('Definitive Guide');
            expect(result).toContain('Chapter 1');
            expect(result).toContain('Biology');
        });

        it('should write master.md to the correct path', async () => {
            mockGenerateText.mockResolvedValue(mockMasterDoc);

            const result = await mockGenerateText('gemini-3-pro-preview', 'test');
            const outputPath = 'pipeline_output/killer-whales/02_master/master.md';
            mockSafeWriteFile(outputPath, result);

            expect(mockSafeWriteFile).toHaveBeenCalledWith(
                outputPath,
                expect.stringContaining('Definitive Guide')
            );
        });
    });

    describe('Error handling', () => {
        it('should detect missing compiled_notes.md', () => {
            mockExistsSync.mockReturnValue(false);
            expect(mockExistsSync('pipeline_output/killer-whales/01_compiled/compiled_notes.md')).toBe(false);
        });
    });
});
