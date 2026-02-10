
import fs from 'fs-extra';
import path from 'path';
import { Logger } from './logger.js';

const logger = new Logger('Registry');
const MODULES_DIR = path.join(process.cwd(), 'public', 'learning_modules');

const updateRegistry = async () => {
    logger.info('Updating Module Registry...');

    if (!fs.existsSync(MODULES_DIR)) {
        logger.error(`Modules directory not found at ${MODULES_DIR}`);
        return;
    }

    const modules = [];
    const dirs = fs.readdirSync(MODULES_DIR);

    for (const dir of dirs) {
        // Skip logs or hidden dirs
        if (dir.startsWith('_') || dir.startsWith('.')) continue;

        const modulePath = path.join(MODULES_DIR, dir, 'module.json');

        if (fs.existsSync(modulePath)) {
            try {
                const moduleData = fs.readJsonSync(modulePath);
                // Validate minimal fields
                if (moduleData.id && moduleData.title) {
                    modules.push(moduleData);
                    logger.info(`Added module: ${moduleData.title} (${moduleData.id})`);
                }
            } catch (e) {
                logger.error(`Failed to parse ${modulePath}`, e);
            }
        }
    }

    const registryPath = path.join(MODULES_DIR, 'modules.json');
    fs.writeJsonSync(registryPath, modules, { spaces: 2 });
    logger.info(`Registry updated with ${modules.length} modules at ${registryPath}`);
};

updateRegistry();
