import { describe, it, expect } from 'vitest';
import { generateMarkdownReport } from './report';
import { Analysis } from './schemas';

describe('generateMarkdownReport', () => {
    const mockAnalysis: Analysis = {
        matchScore: 85,
        strongMatches: ['React expertise', 'TypeScript knowledge', 'REST API experience'],
        missingSkills: ['GraphQL', 'Docker'],
        potentialConcerns: ['Less than 3 years with this framework', 'No enterprise experience'],
        coverLetter: 'I am very interested in this Senior React Developer position because of the opportunity to work with cutting-edge technologies.',
        recruiterAnswers: [
            {
                question: 'Why do you want to join our company?',
                answer: 'Your company is known for innovation and I want to be part of that.'
            },
            {
                question: 'What are your salary expectations?',
                answer: 'I am open to negotiation based on the role and benefits.'
            }
        ],
        risksToClarify: ['Leadership and mentoring experience', 'Scalability concerns with the stack']
    };

    it('should generate markdown report with all sections', () => {
        const report = generateMarkdownReport(mockAnalysis);

        expect(report).toContain('# Vacancy Analysis');
        expect(report).toContain('## Match score');
        expect(report).toContain('## Strong matches');
        expect(report).toContain('## Missing skills');
        expect(report).toContain('## Potential concerns');
        expect(report).toContain('## Risks to clarify');
        expect(report).toContain('## Suggested cover letter');
        expect(report).toContain('## Suggested recruiter answers');
    });

    it('should include match score percentage', () => {
        const report = generateMarkdownReport(mockAnalysis);
        expect(report).toContain('85%');
    });

    it('should format strong matches as bullet list', () => {
        const report = generateMarkdownReport(mockAnalysis);
        expect(report).toContain('- React expertise');
        expect(report).toContain('- TypeScript knowledge');
        expect(report).toContain('- REST API experience');
    });

    it('should format missing skills as bullet list', () => {
        const report = generateMarkdownReport(mockAnalysis);
        expect(report).toContain('- GraphQL');
        expect(report).toContain('- Docker');
    });

    it('should format potential concerns as bullet list', () => {
        const report = generateMarkdownReport(mockAnalysis);
        expect(report).toContain('- Less than 3 years with this framework');
        expect(report).toContain('- No enterprise experience');
    });

    it('should include cover letter in report', () => {
        const report = generateMarkdownReport(mockAnalysis);
        expect(report).toContain('I am very interested in this Senior React Developer position');
    });

    it('should format recruiter answers with questions as headers', () => {
        const report = generateMarkdownReport(mockAnalysis);
        expect(report).toContain('### Why do you want to join our company?');
        expect(report).toContain('Your company is known for innovation');
        expect(report).toContain('### What are your salary expectations?');
        expect(report).toContain('I am open to negotiation based on the role and benefits.');
    });

    it('should format risks to clarify as bullet list', () => {
        const report = generateMarkdownReport(mockAnalysis);
        expect(report).toContain('- Leadership and mentoring experience');
        expect(report).toContain('- Scalability concerns with the stack');
    });

    it('should work with empty arrays', () => {
        const emptyAnalysis: Analysis = {
            matchScore: 50,
            strongMatches: [],
            missingSkills: [],
            potentialConcerns: [],
            coverLetter: 'Cover letter',
            recruiterAnswers: [],
            risksToClarify: []
        };

        const report = generateMarkdownReport(emptyAnalysis);
        expect(report).toContain('# Vacancy Analysis');
        expect(report).toContain('50%');
    });

    it('should handle single item arrays correctly', () => {
        const singleItemAnalysis: Analysis = {
            matchScore: 75,
            strongMatches: ['React'],
            missingSkills: ['Node.js'],
            potentialConcerns: ['AWS knowledge'],
            coverLetter: 'I am interested',
            recruiterAnswers: [{ question: 'Question?', answer: 'Answer.' }],
            risksToClarify: ['Unclear requirement']
        };

        const report = generateMarkdownReport(singleItemAnalysis);
        expect(report).toContain('- React');
        expect(report).toContain('- Node.js');
        expect(report).toContain('### Question?');
    });

    it('should handle special characters in strings', () => {
        const specialAnalysis: Analysis = {
            matchScore: 60,
            strongMatches: ['C++ & C# experience', 'REST/GraphQL APIs'],
            missingSkills: ['Cloud (AWS/Azure)', '~2 years experience'],
            potentialConcerns: [],
            coverLetter: 'I am interested in the "Senior" position (if remote).',
            recruiterAnswers: [],
            risksToClarify: []
        };

        const report = generateMarkdownReport(specialAnalysis);
        expect(report).toContain('C++ & C# experience');
        expect(report).toContain('REST/GraphQL APIs');
        expect(report).toContain('Cloud (AWS/Azure)');
    });

    it('should maintain match score range', () => {
        const test0 = generateMarkdownReport({ ...mockAnalysis, matchScore: 0 });
        expect(test0).toContain('0%');

        const test100 = generateMarkdownReport({ ...mockAnalysis, matchScore: 100 });
        expect(test100).toContain('100%');

        const test50 = generateMarkdownReport({ ...mockAnalysis, matchScore: 50 });
        expect(test50).toContain('50%');
    });
});

