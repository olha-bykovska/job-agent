import type { Analysis } from './schemas';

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
