
import { execSync } from 'child_process';
import fs from 'fs-extra';
import path from 'path';
import { Logger } from './utils/logger.js';
import dotenv from 'dotenv';
import { MODELS } from './utils/config.js';

dotenv.config();

const logger = new Logger('Pipeline');
const args = process.argv.slice(2);
const qualityFlag = args.includes('--quality');
const TOPIC = args.find(a => !a.startsWith('--'));

if (!TOPIC) {
    logger.error('Usage: npx tsx scripts/run_pipeline.ts "Your Topic" [--quality]');
    process.exit(1);
}

if (qualityFlag) {
    process.env.PIPELINE_QUALITY = 'quality';
    logger.info(`Quality mode enabled: overridable agents will use ${MODELS.quality}`);
}

const runStep = (name: string, scriptPath: string, args: string[] = []) => {
    logger.info(`=== Starting Step: ${name} ===`);
    const start = Date.now();
    try {
        // Use npx tsx to run typescript files directly
        const command = `npx tsx ${scriptPath} ${args.map(a => `"${a}"`).join(' ')}`;
        logger.info(`Running: ${command}`);
        execSync(command, {
            stdio: 'inherit',
            env: { ...process.env, PIPELINE_QUALITY: qualityFlag ? 'quality' : '' }
        });
        logger.info(`=== Step ${name} Compconsted (${((Date.now() - start) / 1000).toFixed(1)}s) ===`);
    } catch (error) {
        logger.error(`=== Step ${name} Failed ===`, error);
        process.exit(1);
    }
};


const main = async () => {
    logger.info(`Starting Content Factory Pipeline for Topic: "${TOPIC}"`);
    const totalStart = Date.now();

    // Generate Module Slug
    const slug = TOPIC.toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

    logger.info(`Module Slug: "${slug}"`);

    // Pass slug to all agents as second argument

    // 1. Researcher
    runStep('Researcher', 'scripts/agents/researcher/index.ts', [TOPIC, slug]);

    // 2. Visionary
    runStep('Visionary', 'scripts/agents/visionary/index.ts', [slug]);

    // 3. Compiler
    if (fs.existsSync('scripts/agents/compiler/index.ts')) {
        runStep('Compiler', 'scripts/agents/compiler/index.ts', [slug]);
    } else {
        logger.warn('Compiler agent not found, skipping.');
    }

    // 4. Master
    runStep('Master', 'scripts/agents/master/index.ts', [slug]);

    // 5. Planner
    runStep('Planner', 'scripts/agents/planner/index.ts', [slug]);

    // 6. Builder (Generates Slides, Quizzes, and module.json)
    runStep('Builder', 'scripts/agents/builder/index.ts', [slug]);

    // 7. Registry
    runStep('Registry', 'scripts/utils/update_registry.ts'); // Registry scans all modules, no slug needed

    logger.info(`=== PIPELINE COMPLETED SUCCESSFULLY (${((Date.now() - totalStart) / 1000).toFixed(1)}s) ===`);
    logger.info(`Content and Registry updated for module: ${slug}`);
};

main();
