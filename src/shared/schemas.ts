import { z } from 'zod';

export const AnalysisSchema = z.object({
    matchScore: z.number().min(0).max(100),
    strongMatches: z.array(z.string()),
    missingSkills: z.array(z.string()),
    potentialConcerns: z.array(z.string()),
    coverLetter: z.string(),
    recruiterAnswers: z.array(
        z.object({
            question: z.string(),
            answer: z.string(),
        })
    ),
    risksToClarify: z.array(z.string()),
});

export type Analysis = z.infer<typeof AnalysisSchema>;
