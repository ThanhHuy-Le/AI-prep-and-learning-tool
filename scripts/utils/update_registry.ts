
import fs from 'fs-extra';
import path from 'path';
import { Logger } from './logger.js';

const logger = new Logger('Registry');
const MODULES_DIR = path.join(process.cwd(), 'public', 'learning_modules');


export const updateRegistry = async (modulesDir = MODULES_DIR) => {
    logger.info('Updating Module Registry...');

    if (!fs.existsSync(modulesDir)) {
        logger.error(`Modules directory not found at ${modulesDir}`);
        return;
    }

    const modules = [];
    const dirs = fs.readdirSync(modulesDir);

    for (const dir of dirs) {
        // Skip logs or hidden dirs
        if (dir.startsWith('_') || dir.startsWith('.')) continue;

        const modulePath = path.join(modulesDir, dir, 'module.json');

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

    const registryPath = path.join(modulesDir, 'modules.json');
    fs.writeJsonSync(registryPath, modules, { spaces: 2 });
    logger.info(`Registry updated with ${modules.length} modules at ${registryPath}`);
};

import { fileURLToPath } from 'url';
if (process.argv[1] === fileURLToPath(import.meta.url)) {
    updateRegistry();
}
