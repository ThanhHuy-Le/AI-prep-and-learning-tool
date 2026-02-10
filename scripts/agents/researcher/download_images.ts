
import fs from 'fs-extra';
import path from 'path';
import axios from 'axios';
import * as cheerio from 'cheerio';
import { PATHS, safeWriteFile, safeReadJSON, ensureDirs } from '../../utils/fileSystem.js';
import { Logger } from '../../utils/logger.js';
import crypto from 'crypto';

const logger = new Logger('ImageDownloader');

// Headers to mimic a browser
const HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
};

const downloadImage = async (url: string, destPath: string) => {
    try {
        const response = await axios({
            url,
            method: 'GET',
            responseType: 'stream'
        });

        const writer = fs.createWriteStream(destPath);
        response.data.pipe(writer);

        return new Promise((resolve, reject) => {
            writer.on('finish', resolve);
            writer.on('error', reject);
        });
    } catch (error) {
        throw new Error(`Failed to download ${url}: ${error.message}`);
    }
};

const run = async () => {
    logger.info('Starting Image Download...');
    ensureDirs();

    const linksData = safeReadJSON(`${PATHS.RAW}/links.json`);
    if (!linksData) {
        logger.error('No links.json found.');
        process.exit(1);
    }

    // Extract URLs
    let urls: string[] = [];

    // Handle various structures
    const links: any = linksData;
    const sources = links.webSearchSources || links.groundingMetadata?.webSearchSources || [];

    // Add from webSearchSources
    sources.forEach((source: any) => {
        if (source.uri && !urls.includes(source.uri)) {
            urls.push(source.uri);
        }
    });

    // Add from groundingChunks
    if (links.groundingChunks) {
        links.groundingChunks.forEach((chunk: any) => {
            if (chunk.web?.uri && !urls.includes(chunk.web.uri)) {
                urls.push(chunk.web.uri);
            }
        });
    }

    logger.info(`Found ${urls.length} source URLs.`);

    let downloadCount = 0;

    for (const url of urls) {
        try {
            logger.info(`Scraping: ${url}`);
            const { data } = await axios.get(url, { headers: HEADERS, timeout: 10000 });
            const $ = cheerio.load(data);

            const images: string[] = [];
            $('img').each((_, element) => {
                let src = $(element).attr('src');
                if (src) {
                    if (src.startsWith('//')) src = 'https:' + src;
                    else if (src.startsWith('/')) {
                        try {
                            src = new URL(src, url).href;
                        } catch (e) {
                            // ignore invalid relative urls
                        }
                    } else if (!src.startsWith('http')) {
                        try {
                            src = new URL(src, url).href;
                        } catch (e) {
                            // ignore
                        }
                    }

                    // Filter: Must be jpg/png/webp
                    if (src && src.match(/\.(jpeg|jpg|png|webp)(\?.*)?$/i)) {
                        if (!images.includes(src)) images.push(src);
                    }
                }
            });

            // Limit to top 5 images per page to avoid spam
            const topImages = images.slice(0, 5);

            for (const imgSrc of topImages) {
                try {
                    const hash = crypto.createHash('md5').update(imgSrc).digest('hex');
                    const ext = path.extname(new URL(imgSrc).pathname) || '.jpg';
                    const filename = `${hash}${ext}`;
                    const dest = path.join(PATHS.IMAGES, filename);

                    if (!fs.existsSync(dest)) {
                        await downloadImage(imgSrc, dest);
                        downloadCount++;
                    }
                } catch (err) {
                    // Ignore individual image failures
                }
            }

        } catch (error) {
            logger.warn(`Failed to scrape ${url}: ${error.message}`);
        }
    }

    logger.info(`Downloaded ${downloadCount} images.`);
};

run();
