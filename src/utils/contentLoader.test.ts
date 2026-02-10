import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { loadModuleContent } from './contentLoader';

// Mock global fetch
const fetchMock = vi.fn();
vi.stubGlobal('fetch', fetchMock);

describe('contentLoader', () => {
    beforeEach(() => {
        fetchMock.mockClear();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should load content from a valid path', async () => {
        fetchMock.mockResolvedValueOnce({
            ok: true,
            text: async () => '# Master Doc Content'
        });

        const content = await loadModuleContent('learning_modules/test-module/slides/slide.md');
        expect(fetchMock).toHaveBeenCalledWith('/learning_modules/test-module/slides/slide.md');
        expect(content).toBe('# Master Doc Content');
    });

    it('should return error text if file not found', async () => {
        fetchMock.mockResolvedValueOnce({ ok: false });

        const content = await loadModuleContent('learning_modules/test-module/missing.md');
        expect(content).toBe('# Error Loading Content');
    });

    it('should handle network errors gracefully', async () => {
        fetchMock.mockRejectedValueOnce(new Error('Network error'));

        const content = await loadModuleContent('learning_modules/test-module/broken.md');
        expect(content).toBe('# Error');
    });
});
