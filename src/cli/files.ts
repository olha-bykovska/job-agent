import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Gets the vacancy files from the specified path.
 * If the path is a directory, it returns an array with the file paths it contains.
 *
 * @param inputPath The path to the vacancy file or directory.
 * @returns A promise resolving to an array of vacancy file paths.
 */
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
