import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createReportFileName, saveReport } from './saveReport';
import { Analysis } from './schemas';
import fs from 'node:fs/promises';

// Mock fs module
vi.mock('node:fs/promises');

describe('saveReport', () => {
    describe('createReportFileName', () => {
        it('should create a filename from the first line of vacancy text', () => {
            const vacancyText = 'Senior React Native Developer\nWith experience in TypeScript';
            const fileName = createReportFileName(vacancyText);
            expect(fileName).toMatch(/^senior-react-native-developer-\d{4}-\d{2}-\d{2}\.md$/);
        });

        it('should handle vacancy text with line breaks', () => {
            const vacancyText = '\n\nFrontend Engineer\n\nWith experience';
            const fileName = createReportFileName(vacancyText);
            expect(fileName).toMatch(/^frontend-engineer-\d{4}-\d{2}-\d{2}\.md$/);
        });

        it('should sanitize special characters', () => {
            const vacancyText = 'Senior React Native / TypeScript Developer & AI Expert!';
            const fileName = createReportFileName(vacancyText);
            expect(fileName).toMatch(/^senior-react-native-typescript-developer-ai-expert-\d{4}-\d{2}-\d{2}\.md$/);
        });

        it('should limit filename length to 60 characters (plus date)', () => {
            const vacancyText = 'This is a very long vacancy title that should be truncated to avoid filesystem issues because it is too long for a filename';
            const fileName = createReportFileName(vacancyText);
            const slugPart = fileName.replace(/-\d{4}-\d{2}-\d{2}\.md$/, '');
            expect(slugPart.length).toBeLessThanOrEqual(60);
        });

        it('should use default name when vacancy text is empty', () => {
            const vacancyText = '\n\n   \n';
            const fileName = createReportFileName(vacancyText);
            expect(fileName).toMatch(/^vacancy-analysis-\d{4}-\d{2}-\d{2}\.md$/);
        });

        it('should remove leading and trailing dashes', () => {
            const vacancyText = '---Special Title---';
            const fileName = createReportFileName(vacancyText);
            expect(fileName).toMatch(/^special-title-\d{4}-\d{2}-\d{2}\.md$/);
            expect(fileName).not.toMatch(/^-/);
        });

        it('should convert to lowercase', () => {
            const vacancyText = 'SENIOR TYPESCRIPT ENGINEER';
            const fileName = createReportFileName(vacancyText);
            expect(fileName).toMatch(/^senior-typescript-engineer-\d{4}-\d{2}-\d{2}\.md$/);
        });
    });

    describe('saveReport', () => {
        const mockAnalysis: Analysis = {
            matchScore: 85,
            strongMatches: ['React', 'TypeScript'],
            missingSkills: ['Node.js'],
            potentialConcerns: ['New framework'],
            coverLetter: 'I am interested in this position',
            recruiterAnswers: [
                { question: 'Why do you want this job?', answer: 'I am passionate about React' }
            ],
            risksToClarify: ['Experience with this specific tech stack']
        };

        beforeEach(() => {
            vi.clearAllMocks();
        });

        afterEach(() => {
            vi.restoreAllMocks();
        });

        it('should create outputs directory if it does not exist', async () => {
            vi.mocked(fs.mkdir).mockResolvedValue(undefined);
            vi.mocked(fs.writeFile).mockResolvedValue(undefined);

            await saveReport(mockAnalysis, 'Senior React Developer');

            expect(fs.mkdir).toHaveBeenCalledWith('outputs', { recursive: true });
        });

        it('should write markdown content to file', async () => {
            const vacancyText = 'Frontend Engineer';
            vi.mocked(fs.mkdir).mockResolvedValue(undefined);
            vi.mocked(fs.writeFile).mockResolvedValue(undefined);

            await saveReport(mockAnalysis, vacancyText);

            expect(fs.writeFile).toHaveBeenCalled();
            const call = vi.mocked(fs.writeFile).mock.calls[0];
            expect(call[1]).toContain('Vacancy Analysis');
            expect(call[1]).toContain('85%');
            expect(call[1]).toContain('React');
        });

        it('should return the output path', async () => {
            const vacancyText = 'Senior React Native Developer';
            vi.mocked(fs.mkdir).mockResolvedValue(undefined);
            vi.mocked(fs.writeFile).mockResolvedValue(undefined);

            const result = await saveReport(mockAnalysis, vacancyText);

            expect(result).toMatch(/^outputs\/senior-react-native-developer-\d{4}-\d{2}-\d{2}\.md$/);
        });

        it('should write file with utf-8 encoding', async () => {
            vi.mocked(fs.mkdir).mockResolvedValue(undefined);
            vi.mocked(fs.writeFile).mockResolvedValue(undefined);

            await saveReport(mockAnalysis, 'Test Vacancy');

            expect(fs.writeFile).toHaveBeenCalledWith(
                expect.any(String),
                expect.any(String),
                'utf-8'
            );
        });
    });
});

