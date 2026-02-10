
import fs from 'fs-extra';
import path from 'path';

const targetDir = path.join(process.cwd(), 'public', 'content', 'foundations-and-frontiers-of-quantum-mechanics', 'slides');
const slug = 'foundations-and-frontiers-of-quantum-mechanics';

if (fs.existsSync(targetDir)) {
    const files = fs.readdirSync(targetDir);
    let count = 0;
    for (const file of files) {
        if (file.endsWith('.md')) {
            const filePath = path.join(targetDir, file);
            let content = fs.readFileSync(filePath, 'utf-8');
            if (content.includes('[module-slug]')) {
                content = content.replace(/\[module-slug\]/g, slug);
                fs.writeFileSync(filePath, content);
                count++;
            }
        }
    }
    console.log(`Fixed ${count} files.`);
} else {
    console.error('Directory not found:', targetDir);
}
