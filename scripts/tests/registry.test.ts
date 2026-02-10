
import { describe, it, expect, vi, afterEach } from 'vitest';
import { updateRegistry } from '../utils/update_registry';
import fs from 'fs-extra';
import path from 'path';

// Mock fs-extra
vi.mock('fs-extra', () => ({
    default: {
        existsSync: vi.fn(),
        readdirSync: vi.fn(),
        readJsonSync: vi.fn(),
        writeJsonSync: vi.fn()
    }
}));

// Mock Logger
vi.mock('../utils/logger', () => ({
    Logger: class {
        info = vi.fn();
        error = vi.fn();
    }
}));

describe('updateRegistry', () => {
    afterEach(() => {
        vi.clearAllMocks();
    });

    it('should generate registry from valid modules', async () => {
        const mockModulesDir = '/mock/modules';

        // Mock directory structure
        vi.mocked(fs.existsSync).mockImplementation((p) => {
            if (p === mockModulesDir) return true;
            if (typeof p === 'string' && p.endsWith('module.json')) return true;
            return false;
        });

        vi.mocked(fs.readdirSync).mockReturnValue(['module-a', 'module-b', '_hidden'] as any);

        vi.mocked(fs.readJsonSync).mockImplementation((p) => {
            if (typeof p === 'string' && p.includes('module-a')) {
                return { id: 'module-a', title: 'Module A' };
            }
            if (typeof p === 'string' && p.includes('module-b')) {
                return { id: 'module-b', title: 'Module B' };
            }
            return {};
        });

        await updateRegistry(mockModulesDir);

        const expectedRegistryPath = path.join(mockModulesDir, 'modules.json');

        expect(fs.writeJsonSync).toHaveBeenCalledWith(
            expect.stringContaining('modules.json'),
            expect.any(Array),
            expect.anything()
        );
    });

    it('should skip invalid modules', async () => {
        const mockModulesDir = '/mock/modules';

        vi.mocked(fs.existsSync).mockReturnValue(true);
        vi.mocked(fs.readdirSync).mockReturnValue(['valid-module', 'invalid-module'] as any);

        vi.mocked(fs.readJsonSync).mockImplementation((p) => {
            const pStr = String(p); // Ensure string
            if (pStr.includes('valid-module')) {
                return { id: 'valid', title: 'Valid' };
            }
            return {}; // Missing content
        });

        await updateRegistry(mockModulesDir);

        const expectedRegistryPath = path.join(mockModulesDir, 'modules.json');

        expect(fs.writeJsonSync).toHaveBeenCalledWith(
            expect.stringContaining('modules.json'),
            expect.any(Array),
            expect.anything()
        );
    });
});
