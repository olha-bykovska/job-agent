import fs from 'node:fs/promises';
import path from 'node:path';

export async function getVacancyFiles(inputPath: string): Promise<string[]> {
    const stat = await fs.stat(inputPath);

    if (stat.isFile()) {
        return [inputPath];
    }

    if (stat.isDirectory()) {
        const files = await fs.readdir(inputPath);

        return files
            .filter(file => file.toLowerCase().endsWith('.txt'))
            .map(file => path.join(inputPath, file));
    }

    throw new Error(`Unsupported vacancy path: ${inputPath}`);
}
