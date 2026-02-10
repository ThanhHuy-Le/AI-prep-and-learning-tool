
import fs from 'fs-extra';
import path from 'path';

const BASE_DIR = path.join(process.cwd(), 'source_material');

export const PATHS = {
    ROOT: BASE_DIR,
    RAW: path.join(BASE_DIR, '00_raw'),
    IMAGES: path.join(BASE_DIR, '00_raw', 'images'),
    COMPILED: path.join(BASE_DIR, '02_compiled'),
    MASTER: path.join(BASE_DIR, '03_master'),
    PLAN: path.join(BASE_DIR, '04_plan'),
    METRICS: path.join(BASE_DIR, 'metrics.json'),
};

export const ensureDirs = () => {
    Object.values(PATHS).forEach(p => {
        if (!p.endsWith('.json')) {
            fs.ensureDirSync(p);
        }
    });
};

export const safeWriteFile = (filePath: string, content: string) => {
    fs.ensureDirSync(path.dirname(filePath));
    fs.writeFileSync(filePath, content, 'utf-8');
};

export const safeWriteJSON = (filePath: string, data: any) => {
    fs.ensureDirSync(path.dirname(filePath));
    fs.writeJsonSync(filePath, data, { spaces: 2 });
};

export const safeReadJSON = (filePath: string) => {
    if (fs.existsSync(filePath)) {
        return fs.readJsonSync(filePath);
    }
    return null;
};
