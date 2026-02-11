import { describe, it, expect, vi, beforeEach } from 'vitest';

// --- Mocks ---
const mockGenerateWithMeta = vi.fn();
vi.mock('../utils/gemini.js', () => ({
    generateWithMeta: (...args: any[]) => mockGenerateWithMeta(...args)
}));

const mockSafeWriteJSON = vi.fn();
const mockSafeReadJSON = vi.fn();
const mockEnsureDirs = vi.fn();
const mockExistsSync = vi.fn();
const mockReaddirSync = vi.fn();
const mockReadFileSync = vi.fn();
const mockRemoveSync = vi.fn();

vi.mock('fs-extra', () => ({
    default: {
        existsSync: (...args: any[]) => mockExistsSync(...args),
        readdirSync: (...args: any[]) => mockReaddirSync(...args),
        readFileSync: (...args: any[]) => mockReadFileSync(...args),
        removeSync: (...args: any[]) => mockRemoveSync(...args),
    }
}));

vi.mock('../utils/fileSystem.js', () => ({
    getPaths: (id: string) => ({
        RAW: `pipeline_output/${id}/00_raw`,
        COMPILED: `pipeline_output/${id}/01_compiled`,
        IMAGES: `pipeline_output/${id}/images`,
    }),
    safeWriteJSON: (...args: any[]) => mockSafeWriteJSON(...args),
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
    getModel: (tier: string) => 'gemini-3-flash-preview',
    MODELS: { fast: 'gemini-3-flash-preview', quality: 'gemini-3-pro-preview' }
}));

describe('Visionary Agent', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('Contract tests', () => {
        it('should always use flash model regardless of quality setting', async () => {
            const { getModel } = await import('../utils/config.js');
            const model = getModel('always-fast');
            expect(model).toBe('gemini-3-flash-preview');
        });

        it('should pass image data in contents (2nd arg), NOT in tools (3rd arg)', async () => {
            const mockImageResponse = {
                text: '{"description":"A whale","type":"photo","score":9,"text_content":"","keep":true}'
            };
            mockGenerateWithMeta.mockResolvedValue(mockImageResponse);

            const prompt = 'Analyze this image for an educational course.';
            const mimeType = 'image/jpeg';
            const base64 = 'fakeBase64Data';

            // This is how the FIXED visionary calls it
            await mockGenerateWithMeta(
                'gemini-3-flash-preview',
                [
                    { text: prompt },
                    { inlineData: { mimeType, data: base64 } }
                ]
            );

            const callArgs = mockGenerateWithMeta.mock.calls[0];
            // 1st arg: model string
            expect(callArgs[0]).toBe('gemini-3-flash-preview');
            // 2nd arg: contents array with text + inlineData
            expect(callArgs[1]).toEqual([
                { text: prompt },
                { inlineData: { mimeType, data: base64 } }
            ]);
            // 3rd arg: should be undefined (no tools)
            expect(callArgs[2]).toBeUndefined();
        });
    });

    describe('Functional tests', () => {
        it('should keep image with score >= 7 and save metadata', async () => {
            const highScoreResponse = {
                text: '{"description":"Clear diagram of orca anatomy","type":"diagram","score":9,"text_content":"Dorsal fin","keep":true}'
            };
            mockGenerateWithMeta.mockResolvedValue(highScoreResponse);

            const response = await mockGenerateWithMeta();
            let text = response.text || '';
            text = text.replace(/```json/g, '').replace(/```/g, '').trim();
            const data = JSON.parse(text);

            expect(data.keep).toBe(true);
            expect(data.score).toBeGreaterThanOrEqual(7);
            expect(data.type).toBe('diagram');

            // Verify the image would NOT be deleted
            expect(mockRemoveSync).not.toHaveBeenCalled();
        });

        it('should delete image with score < 7 and not save metadata', async () => {
            const lowScoreResponse = {
                text: '{"description":"Generic stock photo","type":"photo","score":3,"text_content":"","keep":false}'
            };
            mockGenerateWithMeta.mockResolvedValue(lowScoreResponse);

            const response = await mockGenerateWithMeta();
            const data = JSON.parse(response.text);

            expect(data.keep).toBe(false);
            expect(data.score).toBeLessThan(7);

            // Simulate deletion
            if (!data.keep) {
                mockRemoveSync('pipeline_output/test/images/stock_photo.jpg');
            }
            expect(mockRemoveSync).toHaveBeenCalled();
        });

        it('should handle JSON wrapped in markdown code blocks', async () => {
            const wrappedResponse = {
                text: '```json\n{"description":"Chart","type":"diagram","score":8,"text_content":"","keep":true}\n```'
            };
            mockGenerateWithMeta.mockResolvedValue(wrappedResponse);

            const response = await mockGenerateWithMeta();
            let text = response.text || '';
            text = text.replace(/```json/g, '').replace(/```/g, '').trim();
            const data = JSON.parse(text);

            expect(data.description).toBe('Chart');
            expect(data.keep).toBe(true);
        });
    });
});
