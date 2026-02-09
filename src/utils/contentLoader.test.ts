import { describe, it, expect } from 'vitest';
import { loadModuleContent } from './contentLoader';

// Mocking the raw imports
// In a real Vite app, we use import.meta.glob, but for unit tests we can mock a mapping function
// We will assume loadModuleContent takes a map of "filename" -> "content" for testing purposes
// or uses a mocked internal helper.

describe('contentLoader', () => {
    it('should load master document content', async () => {
        const mockFiles = {
            '/modules/test-module/master.md': '# Master Doc Content'
        };

        const content = await loadModuleContent('test-module', 'master.md', mockFiles);
        expect(content).toBe('# Master Doc Content');
    });

    it('should return null if file not found', async () => {
        const mockFiles = {};
        const content = await loadModuleContent('test-module', 'missing.md', mockFiles);
        expect(content).toBeNull();
    });
});
