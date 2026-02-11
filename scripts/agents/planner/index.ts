
import fs from 'fs-extra';
import path from 'path';
import { generateText } from '../../utils/gemini.js';
import { Logger } from '../../utils/logger.js';
import { getModel } from '../../utils/config.js';
import { getPaths, safeWriteFile, ensureDirs } from '../../utils/fileSystem.js';

const moduleId = process.argv[2];
if (!moduleId) {
    console.error('Usage: tsx scripts/agents/planner/index.ts <moduleId>');
    process.exit(1);
}

const logger = new Logger('Planner', moduleId);
const PATHS = getPaths(moduleId);

const createStudyPlan = async () => {
    const startTime = Date.now();
    logger.info(`Starting Study Plan Generation for module: ${moduleId}`);
    ensureDirs(moduleId);

    // 1. Load Master Doc
    const masterPath = path.join(PATHS.MASTER, 'master.md');
    if (!fs.existsSync(masterPath)) {
        logger.error('Missing master.md. Run Master Agent first.');
        process.exit(1);
    }
    const masterContent = fs.readFileSync(masterPath, 'utf-8');

    // 2. Build Prompt
    const prompt = `
    You are an Expert Instructional Designer.
    
    ## INPUT
    Master Document:
    ${masterContent}

    ## TASK
    Break this Master Document into a detailed **Study Plan** for an interactive modular course.
    
    ## STRUCTURE
    - **Sections:** Groups of related concepts.
    - **Slides:** Individual screens. Each slide should cover ONE specific concept (~200 words).
    - **Quizzes:** Checkpoints to verify understanding. 
    
    ## RULES
    1. **Granularity:** Do not dump too much text on one slide. Break it down.
    2. **Visuals:** If the Master Doc mentions [RECOMMENDED IMAGE: ...], assign that image to the specific slide covering that content.
    3. **Quizzes:** Insert a Quiz Section after every major concept (every 3-5 slides).
    4. **Naming:** Use "Slide X.Y: Title" and "Quiz X.Y: Title".
    
    ## OUTPUT FORMAT
    Provide a Markdown list:
    
    # Study Plan: [Module Title]
    
    ## Section 1: [Title]
    - Slide 1.1: [Title] (Focus: [Brief description of content source])
    - Slide 1.2: [Title] (Focus: ...) [IMAGE: filename]
    - Quiz 1.3: [Title] (Focus: [What to test])
    
    ## Section 2: ...
    `;

    try {
        const model = getModel('always-quality');
        logger.info(`Sending to ${model} for Planning...`);
        const response = await generateText(
            model,
            prompt
        );

        const outputPath = path.join(PATHS.PLAN, 'study_plan.md');
        safeWriteFile(outputPath, response);
        logger.info(`Saved Study Plan to ${outputPath}`);

        await logger.logMetric({
            agent: 'Planner',
            step: 'Plan',
            startTime,
            endTime: Date.now(),
            durationMs: Date.now() - startTime,
            success: true
        });

    } catch (error) {
        logger.error('Planning failed', error);
        process.exit(1);
    }
};

createStudyPlan();
