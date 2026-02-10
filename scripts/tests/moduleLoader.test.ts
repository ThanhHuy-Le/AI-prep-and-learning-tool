
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { moduleLoader } from '../../src/services/moduleLoader';

// Mock fetch
const fetchMock = vi.fn();
global.fetch = fetchMock;

describe('moduleLoader', () => {
    beforeEach(() => {
        fetchMock.mockClear();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should fetch all modules from the registry', async () => {
        const mockRegistry = [
            { id: 'module-1', title: 'Module 1' },
            { id: 'module-2', title: 'Module 2' }
        ];

        fetchMock.mockResolvedValueOnce({
            ok: true,
            json: async () => mockRegistry
        });

        const modules = await moduleLoader.getAllModules();

        expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/learning_modules/modules.json'));
        expect(modules).toEqual(mockRegistry);
    });

    it('should handle registry fetch failure gracefully', async () => {
        fetchMock.mockRejectedValueOnce(new Error('Network error'));

        const modules = await moduleLoader.getAllModules();

        expect(modules).toEqual([]);
    });

    it('should fetch a specific module manifest', async () => {
        const mockModule = { id: 'test-module', title: 'Test Module' };
        const slug = 'test-module';

        fetchMock.mockResolvedValueOnce({
            ok: true,
            json: async () => mockModule
        });

        const result = await moduleLoader.getModule(slug);

        expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining(`/learning_modules/${slug}/module.json`));
        expect(result).toEqual(mockModule);
    });
});
