
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { loadModuleContent } from '../../src/utils/contentLoader';

// Mock fetch
const fetchMock = vi.fn();
global.fetch = fetchMock;

describe('contentLoader', () => {
    beforeEach(() => {
        fetchMock.mockClear();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should fetch content from a valid path', async () => {
        const path = 'learning_modules/test/slides/slide.md';
        const content = '# Markdown Content';

        fetchMock.mockResolvedValueOnce({
            ok: true,
            text: async () => content
        });

        const result = await loadModuleContent(path);

        expect(fetchMock).toHaveBeenCalledWith(`/${path}`);
        expect(result).toBe(content);
    });

    it('should handle fetch errors gracefully', async () => {
        const path = 'invalid/path';

        fetchMock.mockResolvedValueOnce({
            ok: false
        });

        const result = await loadModuleContent(path);

        expect(result).toBe('# Error Loading Content');
    });

    it('should handle network errors', async () => {
        const path = 'network/error';

        fetchMock.mockRejectedValueOnce(new Error('Network error'));

        const result = await loadModuleContent(path);

        expect(result).toBe('# Error');
    });
});
