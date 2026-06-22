export type AnalyzeVacancyRequest = {
    vacancyText: string;
    resumeText: string;
};

export type AnalyzeVacancyResponse = {
    matchScore: number;
    strongMatches: string[];
    missingSkills: string[];
    potentialConcerns: string[];
    coverLetter: string;
    recruiterAnswers: {
        question: string;
        answer: string;
    }[];
    risksToClarify: string[];
};

/**
 * Sends a request to the backend API to analyze a vacancy.
 *
 * @param payload Request payload containing the vacancy text and resume text.
 */
export async function analyzeVacancy(
    payload: AnalyzeVacancyRequest
): Promise<AnalyzeVacancyResponse> {
    const response = await fetch('http://localhost:3001/analyze', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        throw new Error('Failed to analyze vacancy');
    }

    return response.json();
}
