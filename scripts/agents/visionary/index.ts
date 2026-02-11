
import fs from 'fs-extra';
import path from 'path';
import { generateWithMeta } from '../../utils/gemini.js';
import { Logger } from '../../utils/logger.js';
import { getModel } from '../../utils/config.js';
import { getPaths, safeWriteJSON, safeReadJSON, ensureDirs } from '../../utils/fileSystem.js';

const moduleId = process.argv[2];
if (!moduleId) {
    console.error('Usage: tsx scripts/agents/visionary/index.ts <moduleId>');
    process.exit(1);
}

const logger = new Logger('Visionary', moduleId);
const PATHS = getPaths(moduleId);

const analyzeImages = async () => {
    const startTime = Date.now();
    logger.info(`Starting Image Analysis for module: ${moduleId}`);
    ensureDirs(moduleId);

    const imagesDir = PATHS.IMAGES;
    if (!fs.existsSync(imagesDir)) {
        logger.error(`No images directory found at ${imagesDir}`);
        process.exit(1);
    }

    const files = fs.readdirSync(imagesDir).filter(f => /\.(jpg|jpeg|png|webp)$/i.test(f));
    logger.info(`Found ${files.length} images to analyze.`);

    // Metadata lives in 00_raw/images.json or we can put it in 01_compiled
    // Let's keep it in 01_compiled/images_metadata.json for clean separation? 
    // Plan said 01_images/metadata.json but we changed structure. 
    // Let's put it in 01_compiled/images_metadata.json
    const metadataPath = path.join(PATHS.COMPILED, 'images_metadata.json');
    const existingMetadata = safeReadJSON(metadataPath) || {};

    let processedCount = 0;
    let keptCount = 0;

    for (const file of files) {
        // Skip if already analyzed
        if (existingMetadata[file]) {
            const data = existingMetadata[file];
            if (data.keep) keptCount++;
            continue;
        }

        logger.info(`Analyzing: ${file}`);
        const filePath = path.join(imagesDir, file);
        const buffer = fs.readFileSync(filePath);
        const base64 = buffer.toString('base64');
        const mimeType = file.endsWith('.png') ? 'image/png' : 'image/jpeg'; // naive mime

        const prompt = `
        Analyze this image for an educational course.
        
        Output a JSON object with this structure:
        {
            "description": "Detailed visual description of the image content.",
            "type": "diagram" | "photo" | "screenshot" | "icon" | "other",
            "score": number, // 1-10 based on educational value. High score for clear diagrams/charts. Low for generic stock photos/icons.
            "text_content": "Any readable text in the image",
            "keep": boolean // true if score >= 7
        }
        
        Return ONLY the raw JSON string.
        `;

        try {
            const result = await generateWithMeta(
                getModel('always-fast'),
                [
                    { text: prompt },
                    { inlineData: { mimeType, data: base64 } }
                ]
            );

            let text = result.text || '';
            // Clean markdown code blocks if present
            text = text.replace(/```json/g, '').replace(/```/g, '').trim();

            const data = JSON.parse(text);

            logger.info(`Scores: ${data.score}/10 (${data.type}) - Keep: ${data.keep}`);

            existingMetadata[file] = data;

            if (data.keep) {
                keptCount++;
            } else {
                // Delete the file to save space? Or just ignore?
                // Plan said: "Discards irrelevant images"
                // Let's delete it.
                fs.removeSync(filePath);
                logger.info(`Deleted ${file} (Low Score)`);
                delete existingMetadata[file]; // Don't keep metadata for deleted files
            }

            processedCount++;

        } catch (error) {
            // @ts-ignore
            logger.error(`Failed to analyze ${file}: ${error.message}`);
        }
    }

    safeWriteJSON(metadataPath, existingMetadata);
    logger.info(`Analysis Complete. Processed: ${processedCount}, Kept: ${keptCount}.`);

    await logger.logMetric({
        agent: 'Visionary',
        step: 'Analyze',
        startTime,
        endTime: Date.now(),
        durationMs: Date.now() - startTime,
        success: true
    });
};

analyzeImages();
