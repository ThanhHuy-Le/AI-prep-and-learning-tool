
import fs from 'fs-extra';
import path from 'path';
import { Logger } from '../../utils/logger.js';
import { getPaths, safeWriteFile, ensureDirs } from '../../utils/fileSystem.js';
import { buildSlide } from './slide.js';
import { buildQuiz } from './quiz.js';
import { parseQuiz } from '../../utils/quizParser.js';

const moduleId = process.argv[2];
if (!moduleId) {
    console.error('Usage: tsx scripts/agents/builder/index.ts <moduleId>');
    process.exit(1);
}

const logger = new Logger('Builder', moduleId);
const PATHS = getPaths(moduleId);

// --- Types (Mirrors src/data/modules/schema.ts) ---
interface Module {
    id: string;
    title: string;
    description: string;
    masterDoc?: string;
    sections: (ContentSection | QuizSection)[];
    metadata: {
        nextRecommendations: any[];
    };
}

interface ContentSection {
    type: 'content';
    id: string;
    title: string;
    content: Slide[];
}

interface QuizSection {
    type: 'quiz';
    id: string;
    title: string;
    questions: any[]; // Parsed from MD
    passingThreshold: number;
    explanation?: string;
}

interface Slide {
    id: string;
    type: 'content';
    title: string;
    content: any[]; // Inline content (empty usually)
    markdownFile?: string;
    notes?: string;
}

// --- Plan Parsing ---

interface PlanItem {
    type: 'slide' | 'quiz';
    id: string; // "1.1", "1.3"
    title: string;
    context: string;
    image?: string;
    sectionTitle: string;
}

const parsePlan = (planContent: string): { moduleTitle: string, items: PlanItem[] } => {
    const lines = planContent.split('\n');
    let moduleTitle = 'Untitled Module';
    let currentSection = 'Introduction';
    const items: PlanItem[] = [];

    for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('# Study Plan:')) {
            moduleTitle = trimmed.replace('# Study Plan:', '').trim();
        } else if (trimmed.startsWith('## Section')) {
            currentSection = trimmed.replace(/^## Section \d+:/, '').trim();
        } else if (/^- \**Slide/.test(trimmed) || /^- \**Quiz/.test(trimmed)) {
            const isSlide = /^- \**Slide/.test(trimmed);

            const firstColon = trimmed.indexOf(':');
            if (firstColon === -1) continue;

            const idPart = trimmed.substring(0, firstColon)
                .replace(/^- /, '')
                .replace(/\*/g, '')
                .replace('Slide', '')
                .replace('Quiz', '')
                .trim();
            let rest = trimmed.substring(firstColon + 1).trim();

            const imageRegex = /\[IMAGE:\s*([^\]]+)\]/gi;
            const images = [];
            let imgMatch;
            while ((imgMatch = imageRegex.exec(rest)) !== null) {
                images.push(imgMatch[1]);
            }

            rest = rest.replace(imageRegex, '').replace(/\*\*/g, '').trim();

            let context = '';
            const focusMatch = rest.match(/\(Focus:\s*([^)]+)\)/i);
            if (focusMatch) {
                context = focusMatch[1].trim();
                rest = rest.replace(focusMatch[0], '').trim();
            } else {
                const parenMatch = rest.match(/\(([^)]+)\)$/);
                if (parenMatch) {
                    context = parenMatch[1].trim();
                    rest = rest.replace(parenMatch[0], '').trim();
                }
            }

            items.push({
                type: isSlide ? 'slide' : 'quiz',
                id: idPart,
                title: rest.trim(),
                context,
                image: images.length > 0 ? images[0] : undefined,
                sectionTitle: currentSection
            });
        }
    }
    return { moduleTitle, items };
};

const runBuilder = async () => {
    const startTime = Date.now();
    logger.info(`Starting Content Build for module: ${moduleId}`);

    ensureDirs(moduleId);

    const planPath = path.join(PATHS.PLAN, 'study_plan.md');
    if (!fs.existsSync(planPath)) {
        logger.error('Missing study_plan.md.');
        process.exit(1);
    }

    const masterPath = path.join(PATHS.MASTER, 'master.md');
    const masterContent = fs.existsSync(masterPath) ? fs.readFileSync(masterPath, 'utf-8') : '';

    const planContent = fs.readFileSync(planPath, 'utf-8');
    const { moduleTitle, items } = parsePlan(planContent);

    // Use moduleId from CLI, but we can verify it matches slug
    // const slug = moduleTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const slug = moduleId;

    // Output is now directly in the Module Directory (ROOT)
    const outputDir = PATHS.ROOT;
    const slidesDir = PATHS.SLIDES;
    const imagesOutDir = PATHS.OUT_IMAGES;

    fs.ensureDirSync(slidesDir);
    fs.ensureDirSync(imagesOutDir);

    logger.info(`Building Module: "${moduleTitle}" (${slug})`);

    // --- Module Manifest Initialization ---
    const moduleManifest: Module = {
        id: slug,
        title: moduleTitle,
        description: 'Generated by AI Content Factory',
        masterDoc: '02_master/master.md', // Relative path from module root
        metadata: { nextRecommendations: [] },
        sections: []
    };

    // Group items by section
    const sectionsMap = new Map<string, PlanItem[]>();
    items.forEach(item => {
        if (!sectionsMap.has(item.sectionTitle)) sectionsMap.set(item.sectionTitle, []);
        sectionsMap.get(item.sectionTitle)!.push(item);
    });

    const getPreviousContext = (currentIndex: number) => {
        const prev = [];
        for (let i = Math.max(0, currentIndex - 3); i < currentIndex; i++) {
            if (items[i].type === 'slide') {
                try {
                    const prevPath = path.join(slidesDir, `slide-${items[i].id}.md`);
                    if (fs.existsSync(prevPath)) {
                        prev.push(fs.readFileSync(prevPath, 'utf-8'));
                    }
                } catch (e) { /* ignore */ }
            }
        }
        return prev.join('\n---\n');
    };

    let globalIndex = 0;
    let sectionCounter = 1;

    for (const [sectionTitle, sectionItems] of sectionsMap) {
        let currentSchemaSection: any = null;

        for (const item of sectionItems) {
            logger.info(`Building ${item.type} ${item.id}: ${item.title}`);
            const prevContext = getPreviousContext(globalIndex);

            if (item.type === 'slide') {
                if (!currentSchemaSection || currentSchemaSection.type !== 'content') {
                    if (currentSchemaSection) moduleManifest.sections.push(currentSchemaSection);
                    currentSchemaSection = {
                        type: 'content',
                        id: `section-${sectionCounter++}`,
                        title: sectionTitle,
                        content: []
                    } as ContentSection;
                }

                let content = await buildSlide(item, masterContent, prevContext);

                // Fix Slug - though we might not need this if we use relative paths? 
                // Actually, images might need the slug if we use absolute paths in markdown.
                // But simplified structure means we can refer to images relatively? 
                // "images/..."
                // But the app might expect /learning_modules/[slug]/images/...
                // Let's replace [module-slug] with the actual path prefix logic or keep it relative?
                // The SlideRenderer handles relative paths? 
                // Let's stick to /learning_modules/${slug}/images/... for safety in markdown
                content = content.replace(/\[module-slug\]/g, `learning_modules/${slug}`);

                const fileName = `slide-${item.id}.md`;
                const outFile = path.join(slidesDir, fileName);
                safeWriteFile(outFile, content);

                // Copy Image
                if (item.image) {
                    const srcImg = path.join(PATHS.IMAGES, item.image);
                    const destImg = path.join(imagesOutDir, item.image);
                    if (fs.existsSync(srcImg)) {
                        fs.copySync(srcImg, destImg);
                    }
                }

                (currentSchemaSection as ContentSection).content.push({
                    id: `slide-${item.id}`,
                    type: 'content',
                    title: item.title,
                    content: [],
                    markdownFile: `learning_modules/${slug}/slides/${fileName}`
                });

            } else {
                // QUIZ
                if (!currentSchemaSection || currentSchemaSection.type !== 'quiz') {
                    if (currentSchemaSection) moduleManifest.sections.push(currentSchemaSection);
                    currentSchemaSection = {
                        type: 'quiz',
                        id: `quiz-${item.id}`,
                        title: item.title,
                        questions: [],
                        passingThreshold: 0.7,
                        explanation: item.context
                    } as QuizSection;
                }

                let content = await buildQuiz(item, masterContent);
                const fileName = `quiz-${item.id}.md`;
                const outFile = path.join(slidesDir, fileName);
                safeWriteFile(outFile, content);

                const parsed = parseQuiz(content);
                (currentSchemaSection as QuizSection).questions = parsed.questions; // Assign parsed questions
            }
            globalIndex++;
        }
        if (currentSchemaSection) {
            moduleManifest.sections.push(currentSchemaSection);
        }
    }

    safeWriteFile(path.join(outputDir, 'module.json'), JSON.stringify(moduleManifest, null, 2));
    logger.info(`Generated module.json for ${slug}`);

    await logger.logMetric({
        agent: 'Builder',
        step: 'BuildAll',
        startTime,
        endTime: Date.now(),
        durationMs: Date.now() - startTime,
        success: true
    });
};

runBuilder();
