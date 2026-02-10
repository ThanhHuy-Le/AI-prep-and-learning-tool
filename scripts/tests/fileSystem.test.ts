
import { describe, it, expect } from 'vitest';
import { getPaths } from '../utils/fileSystem';
import path from 'path';

describe('fileSystem', () => {
    describe('getPaths', () => {
        it('should generate correct paths for a given moduleId', () => {
            const moduleId = 'test-module';
            const paths = getPaths(moduleId);

            const expectedBase = path.join(process.cwd(), 'public', 'learning_modules', moduleId);

            expect(paths.ROOT).toBe(expectedBase);
            expect(paths.RAW).toBe(path.join(expectedBase, '00_raw'));
            expect(paths.IMAGES).toBe(path.join(expectedBase, '00_raw', 'images'));
            expect(paths.COMPILED).toBe(path.join(expectedBase, '01_compiled'));
            expect(paths.MASTER).toBe(path.join(expectedBase, '02_master'));
            expect(paths.PLAN).toBe(path.join(expectedBase, '03_plan'));
            expect(paths.SLIDES).toBe(path.join(expectedBase, 'slides'));
            expect(paths.OUT_IMAGES).toBe(path.join(expectedBase, 'images'));
            expect(paths.METRICS).toBe(path.join(expectedBase, 'metrics.json'));
        });
    });
});
