import 'dotenv/config';
import fs from 'node:fs/promises';
import {generateMarkdownReport} from "../shared/report";
import {parseCliArgs} from "./cli";
import {saveReport} from "../shared/saveReport";
import path from "node:path";
import {getVacancyFiles} from "./files";
import {analyzeVacancy} from "../agent/analyzeVacancy";

async function main() {
    const {vacancyPath, resumePath} = parseCliArgs(process.argv.slice(2));

    const vacancyFiles = await getVacancyFiles(vacancyPath);
    const resumeText = await fs.readFile(resumePath, 'utf-8');

    for (const vacancyFile of vacancyFiles) {
        const vacancyText = await fs.readFile(vacancyFile, 'utf-8');
        try {
            const result = await analyzeVacancy(resumeText, vacancyText);
            await saveReport(result, vacancyText);
        } catch (e) {
            console.error(`Error analyzing vacancy ${vacancyFile}:`, e);
        }
    }
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
