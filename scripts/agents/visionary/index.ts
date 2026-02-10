
import fs from 'fs-extra';
import path from 'path';
import { generateWithMeta } from '../../utils/gemini.js';
import { Logger } from '../../utils/logger.js';
import { PATHS, safeWriteJSON, safeReadJSON, ensureDirs } from '../../utils/fileSystem.js';

const logger = new Logger('Visionary');

const analyzeImages = async () => {
    const startTime = Date.now();
    logger.info('Starting Image Analysis...');
    ensureDirs();

    const imagesDir = PATHS.IMAGES;
    if (!fs.existsSync(imagesDir)) {
        logger.error('No images directory found.');
        process.exit(1);
    }

    const files = fs.readdirSync(imagesDir).filter(f => /\.(jpg|jpeg|png|webp)$/i.test(f));
    logger.info(`Found ${files.length} images to analyze.`);

    const metadataPath = path.join(PATHS.RAW, '../01_images', 'metadata.json');
    const existingMetadata = safeReadJSON(metadataPath) || {};

    // Create 01_images dir
    fs.ensureDirSync(path.join(PATHS.RAW, '../01_images'));

    let processedCount = 0;
    let keptCount = 0;

    for (const file of files) {
        // Skip if already analyzed
        if (existingMetadata[file]) {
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
                'gemini-2.5-flash',
                [
                    { inlineData: { mimeType, data: base64 } },
                    { text: prompt }
                ]
            );

            let text = result.text || '';
            // Clean markdown code blocks if present
            text = text.replace(/```json/g, '').replace(/```/g, '').trim();

            const data = JSON.parse(text);

            logger.info(`Scores: ${data.score}/10 (${data.type}) - Keep: ${data.keep}`);

            if (data.keep) {
                existingMetadata[file] = data;
                keptCount++;
            } else {
                // Delete the file to save space? Or just ignore?
                // Plan said: "Discards irrelevant images"
                // Let's delete it.
                fs.removeSync(filePath);
                logger.info(`Deleted ${file} (Low Score)`);
            }

            processedCount++;

        } catch (error) {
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
