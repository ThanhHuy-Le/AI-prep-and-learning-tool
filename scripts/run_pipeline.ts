
import { execSync } from 'child_process';
import fs from 'fs-extra';
import path from 'path';
import { Logger } from './utils/logger.js';
import dotenv from 'dotenv';

dotenv.config();

const logger = new Logger('Pipeline');
const TOPIC = process.argv[2];

if (!TOPIC) {
    logger.error('Please provide a topic. Usage: npx tsx scripts/run_pipeline.ts "Your Topic"');
    process.exit(1);
}

const runStep = (name: string, scriptPath: string, args: string[] = []) => {
    logger.info(`=== Starting Step: ${name} ===`);
    const start = Date.now();
    try {
        // Use npx tsx to run typescript files directly
        const command = `npx tsx ${scriptPath} ${args.map(a => `"${a}"`).join(' ')}`;
        logger.info(`Running: ${command}`);
        execSync(command, { stdio: 'inherit' });
        logger.info(`=== Step ${name} Compconsted (${((Date.now() - start) / 1000).toFixed(1)}s) ===`);
    } catch (error) {
        logger.error(`=== Step ${name} Failed ===`, error);
        process.exit(1);
    }
};

const main = async () => {
    logger.info(`Starting Content Factory Pipeline for Topic: "${TOPIC}"`);
    const totalStart = Date.now();

    // 1. Researcher
    runStep('Researcher', 'scripts/agents/researcher/index.ts', [TOPIC]);

    // 2. Visionary
    runStep('Visionary', 'scripts/agents/visionary/index.ts');

    // 3. Compiler (Not implemented yet? Skipping for now as Researcher feeds Master directly or via simple concatenation?)
    // In our plan, Compiler merges notes. If it doesn't exist, we might skip to Master if Master can read raw.
    // Checking file existence...
    if (fs.existsSync('scripts/agents/compiler/index.ts')) {
        runStep('Compiler', 'scripts/agents/compiler/index.ts');
    } else {
        logger.warn('Compiler agent not found, skipping. (Master agent must handle raw notes)');
    }

    // 4. Master
    runStep('Master', 'scripts/agents/master/index.ts');

    // 5. Planner
    runStep('Planner', 'scripts/agents/planner/index.ts');

    // 6. Builder (Generates Slides, Quizzes, and module.json)
    runStep('Builder', 'scripts/agents/builder/index.ts');

    // 7. Registry
    runStep('Registry', 'scripts/utils/update_registry.ts');

    logger.info(`=== PALELINE COMPLETED SUCCESSFULLY (${((Date.now() - totalStart) / 1000).toFixed(1)}s) ===`);
    logger.info(`Content and Registry updated. You can now refresh the app.`);
};

main();
