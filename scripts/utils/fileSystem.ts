
import fs from 'fs-extra';
import path from 'path';


const BASE_CONTENT_DIR = path.join(process.cwd(), 'public', 'learning_modules');

export const getPaths = (moduleId: string) => {
    const base = path.join(BASE_CONTENT_DIR, moduleId);
    return {
        ROOT: base,
        RAW: path.join(base, '00_raw'),
        IMAGES: path.join(base, '00_raw', 'images'),
        COMPILED: path.join(base, '01_compiled'),
        MASTER: path.join(base, '02_master'),
        PLAN: path.join(base, '03_plan'),
        SLIDES: path.join(base, 'slides'),
        OUT_IMAGES: path.join(base, 'images'), // Final images
        METRICS: path.join(base, 'metrics.json'),
    };
};

export const ensureDirs = (moduleId: string) => {
    const paths = getPaths(moduleId);
    Object.values(paths).forEach(p => {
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
