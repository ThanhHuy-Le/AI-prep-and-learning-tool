
import fs from 'fs-extra';
import path from 'path';
import { generateText } from '../../utils/gemini.js';
import { Logger } from '../../utils/logger.js';
import { getModel } from '../../utils/config.js';
import { getPaths, safeWriteFile, ensureDirs } from '../../utils/fileSystem.js';

const moduleId = process.argv[2];
if (!moduleId) {
    console.error('Usage: tsx scripts/agents/master/index.ts <moduleId>');
    process.exit(1);
}

const logger = new Logger('Master', moduleId);
const PATHS = getPaths(moduleId);

const createMasterDoc = async () => {
    const startTime = Date.now();
    logger.info(`Starting Master Doc Generation for module: ${moduleId}`);
    ensureDirs(moduleId);

    // 1. Load Compiled Notes
    const compiledPath = path.join(PATHS.COMPILED, 'compiled_notes.md');
    if (!fs.existsSync(compiledPath)) {
        logger.error('Missing compiled_notes.md. Run Compiler first.');
        process.exit(1);
    }
    const compiledContent = fs.readFileSync(compiledPath, 'utf-8');

    // 2. Build Prompt
    const prompt = `
    You are the "Master Professor" for this course.
    
    ## INPUT
    The following are "Compiled Notes" gathered from various researches:
    ${compiledContent}

    ## TASK
    Rewrite these notes into a definitive **Master Document** used as the single source of truth for the entire course.
    
    ## REQUIREMENTS
    1. **Narrative Flow:** Write like a high-quality textbook. Connect concepts logically.
    2. **Tone:** Engaging, authoritative, and clear.
    3. **Sections:** Maintain the structure but refine titles and headers for clarity.
    4. **Image Placement:** Preserve the [RECOMMENDED IMAGE] tags from the input, placing them exactly where they best fit in the narrative.
    5. **Depth:** Do not simplify too much. Explain complex topics thoroughly.
    
    ## OUTPUT FORMAT
    Standard Markdown.
    `;

    try {
        const model = getModel('always-quality');
        logger.info(`Sending to ${model} for Master Doc generation...`);
        const response = await generateText(
            model,
            prompt
        );

        const outputPath = path.join(PATHS.MASTER, 'master.md');
        safeWriteFile(outputPath, response);
        logger.info(`Saved Master Doc to ${outputPath}`);

        await logger.logMetric({
            agent: 'Master',
            step: 'Create',
            startTime,
            endTime: Date.now(),
            durationMs: Date.now() - startTime,
            success: true
        });

    } catch (error) {
        logger.error('Master Doc generation failed', error);
        process.exit(1);
    }
};

createMasterDoc();
