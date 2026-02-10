
import fs from 'fs-extra';
import path from 'path';
import { Logger } from './logger.js';

const logger = new Logger('Registry');
const CONTENT_DIR = path.join(process.cwd(), 'public', 'content');

const updateRegistry = async () => {
    logger.info('Updating Module Registry...');

    if (!fs.existsSync(CONTENT_DIR)) {
        logger.error('Content directory not found.');
        return;
    }

    const modules = [];
    const dirs = fs.readdirSync(CONTENT_DIR);

    for (const dir of dirs) {
        const modulePath = path.join(CONTENT_DIR, dir, 'module.json');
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

    const registryPath = path.join(CONTENT_DIR, 'modules.json');
    fs.writeJsonSync(registryPath, modules, { spaces: 2 });
    logger.info(`Registry updated with ${modules.length} modules.`);
};

updateRegistry();
