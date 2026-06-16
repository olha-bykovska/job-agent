import {generateMarkdownReport} from "./report";
import fs from "node:fs/promises";
import path from "node:path";
import {Analysis} from "./schemas";

export function createReportFileName(vacancyText: string): string {
    const firstLine = vacancyText
        .split('\n')
        .find(line => line.trim().length > 0) ?? 'vacancy-analysis';

    const slug = firstLine
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 60);

    const date = new Date().toISOString().slice(0, 10);

    return `${slug || 'vacancy-analysis'}-${date}.md`;
}

export async function saveReport(analysisResult: Analysis, vacancyText: string): Promise<string> {
    const markdown = generateMarkdownReport(analysisResult);
    await fs.mkdir('outputs', {recursive: true});
    const fileName = createReportFileName(vacancyText);
    const outputPath = path.join('outputs', fileName);
    await fs.writeFile(
        outputPath,
        markdown,
        'utf-8'
    );
    console.log(`Report saved: ${outputPath}`);
    return outputPath;
}
