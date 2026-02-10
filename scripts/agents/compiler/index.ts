
import fs from 'fs-extra';
import path from 'path';
import { generateText } from '../../utils/gemini.js'; // Use generateText for simple text output
import { Logger } from '../../utils/logger.js';
import { PATHS, safeWriteFile, safeReadJSON, ensureDirs } from '../../utils/fileSystem.js';

const logger = new Logger('Compiler');

const compileNotes = async () => {
    const startTime = Date.now();
    logger.info('Starting Compilation...');
    ensureDirs();

    // 1. Load Inputs
    const summaryPath = path.join(PATHS.RAW, 'research_summary.md');
    if (!fs.existsSync(summaryPath)) {
        logger.error('Missing research_summary.md. Run Researcher first.');
        process.exit(1);
    }
    const researchContent = fs.readFileSync(summaryPath, 'utf-8');

    const metadataPath = path.join(PATHS.RAW, '../01_images', 'metadata.json');
    const imageMetadata = safeReadJSON(metadataPath) || {};

    // Format Image Context
    let imageContext = "No images available.";
    const availableImages = Object.entries(imageMetadata).filter(([_, data]: [string, any]) => data.keep);

    if (availableImages.length > 0) {
        imageContext = availableImages.map(([filename, data]: [string, any]) => {
            return `- File: ${filename}\n  Type: ${data.type}\n  Score: ${data.score}\n  Description: ${data.description}`;
        }).join('\n\n');
    }

    // 2. Build Prompt
    const prompt = `
    You are a Master Librarian and Expert Curriculum Designer.
    
    ## INPUTS
    
    ### 1. Research Material
    ${researchContent}

    ### 2. Available Visual Assets
    ${imageContext}

    ## TASK
    Synthesize the Research Material into a single, comprehensive, and well-structured document called "Compiled Master Notes".
    
    ## REQUIREMENTS
    1. **Structure:** Organize the content into logical Sections and Sub-sections (e.g., Core Concepts, History, Applications).
    2. **De-duplication:** Merge repetitive information into concise, dense paragraphs.
    3. **Visual Integration:** For EACH section or sub-section, check the "Available Visual Assets". If an image is relevant, explicitly recommend it using this format:
       > **[RECOMMENDED IMAGE: filename]** *reason for recommendation*
    4. **Tone:** Academic, objective, and educational.
    5. **Completeness:** Do not leave out any key technical details (equations, dates, names) from the source material.

    Output the result in clean Markdown.
    `;

    try {
        logger.info('Sending to Gemini 3.0 for compilation...');
        const response = await generateText(
            'gemini-3-flash-preview',
            prompt
        );

        const outputPath = path.join(PATHS.COMPILED, 'compiled_notes.md');
        safeWriteFile(outputPath, response);
        logger.info(`Saved compiled notes to ${outputPath}`);

        await logger.logMetric({
            agent: 'Compiler',
            step: 'Compile',
            startTime,
            endTime: Date.now(),
            durationMs: Date.now() - startTime,
            success: true
        });

    } catch (error) {
        logger.error('Compilation failed', error);
        process.exit(1);
    }
};

compileNotes();
