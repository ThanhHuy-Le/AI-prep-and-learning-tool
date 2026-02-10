
import { describe, it, expect, vi, afterEach } from 'vitest';
import { Logger } from '../utils/logger';
import fs from 'fs';
import path from 'path';

// Mock fs
vi.mock('fs', () => ({
    default: {
        existsSync: vi.fn(),
        mkdirSync: vi.fn(),
        appendFileSync: vi.fn(),
        writeFileSync: vi.fn(),
        readFileSync: vi.fn()
    }
}));

describe('Logger', () => {
    afterEach(() => {
        vi.clearAllMocks();
    });

    it('should initialize correctly with a moduleId', () => {
        const agentName = 'TestAgent';
        const moduleId = 'test-module';
        new Logger(agentName, moduleId);

        const expectedDir = path.join(process.cwd(), 'public', 'learning_modules', moduleId);
        expect(fs.existsSync).toHaveBeenCalledWith(expectedDir);
        expect(fs.mkdirSync).toHaveBeenCalledWith(expectedDir, { recursive: true });
    });

    it('should initialize correctly without a moduleId', () => {
        const agentName = 'GlobalAgent';
        new Logger(agentName);

        const expectedDir = path.join(process.cwd(), 'public', 'learning_modules', '_logs');
        expect(fs.existsSync).toHaveBeenCalledWith(expectedDir);
        expect(fs.mkdirSync).toHaveBeenCalledWith(expectedDir, { recursive: true });
    });

    it('should write logs to the correct file', () => {
        const agentName = 'TestAgent';
        const moduleId = 'test-module';
        const logger = new Logger(agentName, moduleId);

        logger.info('Test message');

        const expectedLogFile = path.join(process.cwd(), 'public', 'learning_modules', moduleId, 'execution.log');
        expect(fs.appendFileSync).toHaveBeenCalledWith(
            expectedLogFile,
            expect.stringContaining('"message":"Test message"')
        );
    });
});
