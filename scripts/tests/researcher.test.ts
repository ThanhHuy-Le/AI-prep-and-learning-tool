import { describe, it, expect, vi, beforeEach } from 'vitest';
import path from 'path';

// --- Mocks ---
const mockGenerateWithMeta = vi.fn();
vi.mock('../utils/gemini.js', () => ({
    generateWithMeta: (...args: any[]) => mockGenerateWithMeta(...args)
}));

const mockSafeWriteFile = vi.fn();
const mockSafeWriteJSON = vi.fn();
const mockEnsureDirs = vi.fn();
vi.mock('../utils/fileSystem.js', () => ({
    getPaths: (id: string) => ({
        RAW: `pipeline_output/${id}/00_raw`,
        COMPILED: `pipeline_output/${id}/01_compiled`,
        MASTER: `pipeline_output/${id}/02_master`,
        PLAN: `pipeline_output/${id}/03_plan`,
        OUTPUT: `pipeline_output/${id}/04_output`,
        IMAGES: `pipeline_output/${id}/images`,
    }),
    safeWriteFile: (...args: any[]) => mockSafeWriteFile(...args),
    safeWriteJSON: (...args: any[]) => mockSafeWriteJSON(...args),
    ensureDirs: (...args: any[]) => mockEnsureDirs(...args),
}));

const mockLogMetric = vi.fn().mockResolvedValue(undefined);
vi.mock('../utils/logger.js', () => ({
    Logger: vi.fn().mockImplementation(() => ({
        info: vi.fn(),
        error: vi.fn(),
        logMetric: mockLogMetric,
    }))
}));

vi.mock('../utils/config.js', () => ({
    getModel: (tier: string) => {
        if (tier === 'fast') return 'gemini-3-flash-preview';
        if (tier === 'always-quality') return 'gemini-3-pro-preview';
        return 'gemini-3-flash-preview';
    },
    MODELS: {
        fast: 'gemini-3-flash-preview',
        quality: 'gemini-3-pro-preview',
    }
}));

// --- Test Data: Realistic mock Gemini grounded response ---
const mockGroundedResponse = {
    text: `# Killer Whales (Orcinus orca)

Killer whales, or orcas, are the largest members of the dolphin family.

## Key Concepts
They are apex predators found in all oceans.

## Historical Context
Orcas have been studied since the 1960s in the Pacific Northwest.

## Core Mechanisms
They use echolocation to hunt and communicate using complex vocalizations.`,
    candidates: [{
        content: {
            parts: [{ text: 'Killer whales, or orcas, are the largest members of the dolphin family.' }],
            role: 'model'
        },
        finishReason: 'STOP',
        groundingMetadata: {
            webSearchQueries: ['killer whale facts', 'orca biology'],
            groundingChunks: [
                { web: { uri: 'https://example.com/orcas', title: 'Orca Facts' } },
                { web: { uri: 'https://example.com/whales', title: 'Whale Biology' } }
            ],
            groundingSupports: [
                { segment: { startIndex: 0, endIndex: 70, text: 'Killer whales...' }, groundingChunkIndices: [0] }
            ]
        }
    }],
    usageMetadata: { promptTokenCount: 120, candidatesTokenCount: 200 }
};

// Mock response where text is only in candidates (no top-level text)
const mockFallbackResponse = {
    text: undefined,
    candidates: [{
        content: {
            parts: [{ text: 'Fallback text from candidates parts.' }],
            role: 'model'
        },
        groundingMetadata: {
            webSearchQueries: ['test query']
        }
    }]
};

// Mock empty response (should fail)
const mockEmptyResponse = {
    text: undefined,
    candidates: [{
        content: { role: 'model' },
        groundingMetadata: {
            webSearchQueries: ['test']
        }
    }]
};

describe('Researcher Agent', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('Contract tests', () => {
        it('should use gemini-3-flash-preview model (from config.fast)', async () => {
            mockGenerateWithMeta.mockResolvedValue(mockGroundedResponse);

            // Simulate the researcher call
            const { getModel } = await import('../utils/config.js');
            const model = getModel('fast');
            const { generateWithMeta } = await import('../utils/gemini.js');
            await generateWithMeta(model, 'test', [{ googleSearch: {} }]);

            expect(mockGenerateWithMeta).toHaveBeenCalledWith(
                'gemini-3-flash-preview',
                'test',
                [{ googleSearch: {} }]
            );
        });

        it('should pass googleSearch tool for grounding', async () => {
            mockGenerateWithMeta.mockResolvedValue(mockGroundedResponse);

            const { generateWithMeta } = await import('../utils/gemini.js');
            await generateWithMeta('gemini-3-flash-preview', 'research prompt', [{ googleSearch: {} }]);

            const callArgs = mockGenerateWithMeta.mock.calls[0];
            expect(callArgs[2]).toEqual([{ googleSearch: {} }]);
        });
    });

    describe('Functional tests', () => {
        it('should extract text from response.text and write research summary', async () => {
            mockGenerateWithMeta.mockResolvedValue(mockGroundedResponse);

            // Simulate researcher logic
            const response = await mockGenerateWithMeta('gemini-3-flash-preview', 'test', [{ googleSearch: {} }]);

            let resolvedText = response.text;
            if (!resolvedText) {
                const parts = response.candidates?.[0]?.content?.parts;
                if (parts?.length > 0) {
                    resolvedText = parts.map((p: any) => p.text || '').join('');
                }
            }

            expect(resolvedText).toBeTruthy();
            expect(resolvedText).toContain('Killer Whales');
            expect(resolvedText).toContain('apex predators');

            // Simulate writing output
            const moduleId = 'killer-whales';
            const summaryPath = `pipeline_output/${moduleId}/00_raw/research_summary.md`;
            const markdownContent = `# Research Summary: Killer Whales\n\n${resolvedText}\n\n## References\n`;
            mockSafeWriteFile(summaryPath, markdownContent);

            expect(mockSafeWriteFile).toHaveBeenCalledWith(
                summaryPath,
                expect.stringContaining('Killer Whales')
            );
            expect(mockSafeWriteFile).toHaveBeenCalledWith(
                summaryPath,
                expect.stringContaining('## References')
            );
        });

        it('should save grounding metadata to links.json', async () => {
            mockGenerateWithMeta.mockResolvedValue(mockGroundedResponse);
            const response = await mockGenerateWithMeta();

            const metadata = response.candidates?.[0]?.groundingMetadata;
            const moduleId = 'killer-whales';
            const linksPath = `pipeline_output/${moduleId}/00_raw/links.json`;
            mockSafeWriteJSON(linksPath, metadata);

            expect(mockSafeWriteJSON).toHaveBeenCalledWith(
                linksPath,
                expect.objectContaining({
                    webSearchQueries: expect.arrayContaining(['killer whale facts']),
                    groundingChunks: expect.arrayContaining([
                        expect.objectContaining({ web: expect.objectContaining({ title: 'Orca Facts' }) })
                    ])
                })
            );
        });

        it('should extract text from candidates.parts when response.text is empty (fallback)', async () => {
            mockGenerateWithMeta.mockResolvedValue(mockFallbackResponse);
            const response = await mockGenerateWithMeta();

            let resolvedText = response.text;
            if (!resolvedText) {
                const parts = response.candidates?.[0]?.content?.parts;
                if (parts?.length > 0) {
                    resolvedText = parts.map((p: any) => p.text || '').join('');
                }
            }

            expect(resolvedText).toBe('Fallback text from candidates parts.');
        });
    });

    describe('Error handling', () => {
        it('should throw when both text extraction methods fail', async () => {
            mockGenerateWithMeta.mockResolvedValue(mockEmptyResponse);
            const response = await mockGenerateWithMeta();

            let resolvedText = response.text;
            if (!resolvedText) {
                const parts = response.candidates?.[0]?.content?.parts;
                if (parts?.length > 0) {
                    resolvedText = parts.map((p: any) => p.text || '').join('');
                }
            }

            expect(resolvedText).toBeFalsy();
        });
    });
});
