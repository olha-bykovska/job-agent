import 'dotenv/config';
import fs from 'node:fs/promises';
import OpenAI from 'openai';
import {AnalysisSchema} from "./schemas";
import {generateMarkdownReport} from "./report";
import {parseCliArgs} from "./cli";
import {createReportFileName} from "./filename";
import path from "node:path";
import {getVacancyFiles} from "./files";

const MAX_RETRIES = 3;

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

async function main() {
    const {vacancyPath, resumePath} = parseCliArgs(process.argv.slice(2));

    const vacancyFiles = await getVacancyFiles(vacancyPath);
    const resumeText = await fs.readFile(resumePath, 'utf-8');

    for (const vacancyFile of vacancyFiles) {
        const vacancyText = await fs.readFile(vacancyFile, 'utf-8');
        let initialInput = `
You are a job application assistant for a Senior React Native / React / TypeScript engineer.

Analyze this vacancy and return:
1. Match score from 0 to 100
2. Strong matches
3. Missing or weak skills
4. Suggested short cover letter
5. Suggested answers to recruiter questions
6. Risky points to clarify before interview
Return ONLY valid JSON with this structure:
{
  "matchScore": number,
  "strongMatches": string[],
  "missingSkills": string[],
  "potentialConcerns": string[],
  "coverLetter": string,
  "recruiterAnswers": [
    { "question": string, "answer": string }
  ],
  "risksToClarify": string[]
}

Resume:
${resumeText}

Vacancy:
${vacancyText}
`;

        let input = initialInput;
        for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
            const response = await client.responses.create({
                model: 'gpt-5.2',
                input: input,
            });
            try {
                const parsedJson = JSON.parse(response.output_text);
                const analysis = AnalysisSchema.parse(parsedJson);
                const markdown = generateMarkdownReport(analysis);
                await fs.mkdir('outputs', {recursive: true});
                const fileName = createReportFileName(vacancyText);
                const outputPath = path.join('outputs', fileName);
                await fs.writeFile(
                    outputPath,
                    markdown,
                    'utf-8'
                );
                console.log(`Report saved: ${outputPath}`);
                break;
            } catch (error) {
                console.error(error);
                input = initialInput + `
Your previous response did not match the required JSON schema.
Validation error:
${error}

Please return corrected JSON only.
            `;
            }
        }
    }
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
