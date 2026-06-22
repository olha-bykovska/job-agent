import type { Analysis } from './schemas';

/**
 * Generates a markdown report from the analysis data.
 *
 * @param data The analysis data to include in the report.
 * @returns A markdown string representing the report.
 */
export function generateMarkdownReport(data: Analysis): string {
    return `
# Vacancy Analysis

## Match score
${data.matchScore}%

---

## Strong matches
${data.strongMatches.map(item => `- ${item}`).join('\n')}

---

## Missing skills
${data.missingSkills.map(item => `- ${item}`).join('\n')}

---

## Potential concerns
${data.potentialConcerns.map(item => `- ${item}`).join('\n')}

---

## Risks to clarify
${data.risksToClarify.map(item => `- ${item}`).join('\n')}

---

## Suggested cover letter

${data.coverLetter}

---

## Suggested recruiter answers

${data.recruiterAnswers
        .map(
            item => `
### ${item.question}

${item.answer}
`
        )
        .join('\n')}
`;
}
