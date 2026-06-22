import {Analysis, AnalysisSchema} from "../shared/schemas";
import OpenAI from "openai";

const MAX_RETRIES = 3;
/**
 * Analyzes a vacancy using OpenAI's GPT model. The core business logic of the application.
 *
 * @param resumeText User's resume text to compare against the vacancy.
 * @param vacancyText Vacancy text to analyze.
 */
export const analyzeVacancy = async (
    resumeText: string,
    vacancyText: string
): Promise<Analysis> => {
    const client = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
    });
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
            return AnalysisSchema.parse(parsedJson);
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
    throw new Error('Failed to parse JSON');
};
