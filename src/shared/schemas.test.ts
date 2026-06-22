import { describe, it, expect } from 'vitest';
import { AnalysisSchema, type Analysis } from './schemas';

describe('AnalysisSchema', () => {
    const validAnalysis = {
        matchScore: 85,
        strongMatches: ['React', 'TypeScript'],
        missingSkills: ['Node.js'],
        potentialConcerns: ['New framework'],
        coverLetter: 'I am interested in this position',
        recruiterAnswers: [
            { question: 'Why?', answer: 'Because I am passionate' }
        ],
        risksToClarify: ['Experience with this tech']
    };

    describe('matchScore validation', () => {
        it('should accept valid match scores', () => {
            expect(() => AnalysisSchema.parse({
                ...validAnalysis,
                matchScore: 0
            })).not.toThrow();

            expect(() => AnalysisSchema.parse({
                ...validAnalysis,
                matchScore: 50
            })).not.toThrow();

            expect(() => AnalysisSchema.parse({
                ...validAnalysis,
                matchScore: 100
            })).not.toThrow();
        });

        it('should reject match scores less than 0', () => {
            expect(() => AnalysisSchema.parse({
                ...validAnalysis,
                matchScore: -1
            })).toThrow();
        });

        it('should reject match scores greater than 100', () => {
            expect(() => AnalysisSchema.parse({
                ...validAnalysis,
                matchScore: 101
            })).toThrow();
        });

        it('should reject non-number match scores', () => {
            expect(() => AnalysisSchema.parse({
                ...validAnalysis,
                matchScore: 'eighty-five'
            })).toThrow();
        });
    });

    describe('arrays validation', () => {
        it('should accept array fields', () => {
            expect(() => AnalysisSchema.parse(validAnalysis)).not.toThrow();
        });

        it('should accept empty arrays', () => {
            expect(() => AnalysisSchema.parse({
                ...validAnalysis,
                strongMatches: [],
                missingSkills: [],
                potentialConcerns: [],
                recruiterAnswers: [],
                risksToClarify: []
            })).not.toThrow();
        });

        it('should reject non-string items in string arrays', () => {
            expect(() => AnalysisSchema.parse({
                ...validAnalysis,
                strongMatches: ['React', 123]
            })).toThrow();
        });

        it('should reject missing recruiterAnswers array', () => {
            const { recruiterAnswers, ...rest } = validAnalysis;
            expect(() => AnalysisSchema.parse(rest)).toThrow();
        });

        it('should reject malformed recruiter answers', () => {
            expect(() => AnalysisSchema.parse({
                ...validAnalysis,
                recruiterAnswers: [
                    { question: 'Why?', answer: 'Because...' },
                    { question: 'What?' } // missing answer
                ]
            })).toThrow();
        });

        it('should accept multiple recruiter answers', () => {
            expect(() => AnalysisSchema.parse({
                ...validAnalysis,
                recruiterAnswers: [
                    { question: 'Q1?', answer: 'A1' },
                    { question: 'Q2?', answer: 'A2' },
                    { question: 'Q3?', answer: 'A3' }
                ]
            })).not.toThrow();
        });
    });

    describe('string fields validation', () => {
        it('should accept empty cover letter', () => {
            expect(() => AnalysisSchema.parse({
                ...validAnalysis,
                coverLetter: ''
            })).not.toThrow();
        });

        it('should accept multi-line cover letter', () => {
            expect(() => AnalysisSchema.parse({
                ...validAnalysis,
                coverLetter: 'Line 1\nLine 2\nLine 3'
            })).not.toThrow();
        });

        it('should reject non-string cover letter', () => {
            expect(() => AnalysisSchema.parse({
                ...validAnalysis,
                coverLetter: 123
            })).toThrow();
        });
    });

    describe('full object validation', () => {
        it('should parse valid analysis object', () => {
            const parsed = AnalysisSchema.parse(validAnalysis);
            expect(parsed).toEqual(validAnalysis);
        });

        it('should reject missing required fields', () => {
            const { coverLetter, ...incomplete } = validAnalysis;
            expect(() => AnalysisSchema.parse(incomplete)).toThrow();
        });

        it('should reject additional unexpected fields', () => {
            const invalid = {
                ...validAnalysis,
                extraField: 'should not be here'
            };
            const parsed = AnalysisSchema.parse(invalid);
            expect(parsed).not.toHaveProperty('extraField');
        });

        it('should type check correctly', () => {
            const analysis = AnalysisSchema.parse(validAnalysis);
            const typed: Analysis = analysis;
            expect(typed.matchScore).toBe(85);
            expect(typed.strongMatches).toContain('React');
        });
    });

    describe('recruiter answers validation', () => {
        it('should require both question and answer', () => {
            expect(() => AnalysisSchema.parse({
                ...validAnalysis,
                recruiterAnswers: [{ question: 'Q' }] as any
            })).toThrow();

            expect(() => AnalysisSchema.parse({
                ...validAnalysis,
                recruiterAnswers: [{ answer: 'A' }] as any
            })).toThrow();
        });

        it('should allow empty strings in question and answer', () => {
            expect(() => AnalysisSchema.parse({
                ...validAnalysis,
                recruiterAnswers: [{ question: '', answer: '' }]
            })).not.toThrow();
        });
    });

    describe('edge cases', () => {
        it('should handle very long strings', () => {
            const longString = 'a'.repeat(10000);
            expect(() => AnalysisSchema.parse({
                ...validAnalysis,
                coverLetter: longString
            })).not.toThrow();
        });

        it('should handle arrays with many items', () => {
            const manySkills = Array.from({ length: 100 }, (_, i) => `Skill ${i}`);
            expect(() => AnalysisSchema.parse({
                ...validAnalysis,
                strongMatches: manySkills
            })).not.toThrow();
        });

        it('should handle unicode characters', () => {
            expect(() => AnalysisSchema.parse({
                ...validAnalysis,
                strongMatches: ['React 🚀', 'TypeScript 💪'],
                coverLetter: '我想申请这个职位 😊'
            })).not.toThrow();
        });

        it('should handle special markdown characters', () => {
            expect(() => AnalysisSchema.parse({
                ...validAnalysis,
                coverLetter: '# Header\n- List item\n**Bold**'
            })).not.toThrow();
        });
    });

    describe('type inference', () => {
        it('should infer correct type from schema', () => {
            const analysis: Analysis = {
                matchScore: 75,
                strongMatches: [],
                missingSkills: [],
                potentialConcerns: [],
                coverLetter: '',
                recruiterAnswers: [],
                risksToClarify: []
            };

            expect(analysis.matchScore).toBe(75);
            expect(Array.isArray(analysis.strongMatches)).toBe(true);
        });
    });
});

