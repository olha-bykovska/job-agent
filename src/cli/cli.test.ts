import { describe, it, expect } from 'vitest';
import { parseCliArgs } from './cli';

describe('parseCliArgs', () => {
    describe('valid arguments', () => {
        it('should parse valid --vacancy and --resume arguments', () => {
            const result = parseCliArgs(['--vacancy', '/path/to/vacancy.txt', '--resume', '/path/to/resume.txt']);
            expect(result).toEqual({
                vacancyPath: '/path/to/vacancy.txt',
                resumePath: '/path/to/resume.txt'
            });
        });

        it('should handle arguments in any order', () => {
            const result = parseCliArgs(['--resume', '/path/to/resume.txt', '--vacancy', '/path/to/vacancy.txt']);
            expect(result).toEqual({
                vacancyPath: '/path/to/vacancy.txt',
                resumePath: '/path/to/resume.txt'
            });
        });

        it('should handle relative paths', () => {
            const result = parseCliArgs([
                '--vacancy', './vacancies/job.txt',
                '--resume', './resumes/cv.txt'
            ]);
            expect(result.vacancyPath).toBe('./vacancies/job.txt');
            expect(result.resumePath).toBe('./resumes/cv.txt');
        });

        it('should handle paths with spaces (quoted)', () => {
            const result = parseCliArgs([
                '--vacancy', '/path/with spaces/vacancy.txt',
                '--resume', '/path/with spaces/resume.txt'
            ]);
            expect(result.vacancyPath).toBe('/path/with spaces/vacancy.txt');
            expect(result.resumePath).toBe('/path/with spaces/resume.txt');
        });

        it('should allow extra arguments', () => {
            const result = parseCliArgs([
                '--verbose',
                '--vacancy', '/path/to/vacancy.txt',
                '--resume', '/path/to/resume.txt',
                '--output', '/path/to/output'
            ]);
            expect(result.vacancyPath).toBe('/path/to/vacancy.txt');
            expect(result.resumePath).toBe('/path/to/resume.txt');
        });

        it('should handle directory paths', () => {
            const result = parseCliArgs([
                '--vacancy', './vacancies',
                '--resume', './resumes'
            ]);
            expect(result.vacancyPath).toBe('./vacancies');
            expect(result.resumePath).toBe('./resumes');
        });
    });

    describe('missing --vacancy argument', () => {
        it('should throw error when --vacancy is missing', () => {
            expect(() => {
                parseCliArgs(['--resume', '/path/to/resume.txt']);
            }).toThrow('Missing required argument: --vacancy <path>');
        });

        it('should throw error when --vacancy is at end without value', () => {
            expect(() => {
                parseCliArgs(['--resume', '/path/to/resume.txt', '--vacancy']);
            }).toThrow('Missing required argument: --vacancy <path>');
        });

        it('should throw error with only --vacancy flag', () => {
            expect(() => {
                parseCliArgs(['--vacancy']);
            }).toThrow('Missing required argument: --vacancy <path>');
        });
    });

    describe('missing --resume argument', () => {
        it('should throw error when --resume is missing', () => {
            expect(() => {
                parseCliArgs(['--vacancy', '/path/to/vacancy.txt']);
            }).toThrow('Missing required argument: --resume <path>');
        });

        it('should throw error when --resume has no value', () => {
            expect(() => {
                parseCliArgs(['--vacancy', '/path/to/vacancy.txt', '--resume']);
            }).toThrow('Missing required argument: --resume <path>');
        });

        it('should throw error with only --resume flag', () => {
            expect(() => {
                parseCliArgs(['--resume']);
            }).toThrow('Missing required argument: --vacancy <path>');
        });
    });

    describe('edge cases', () => {
        it('should handle empty argv array', () => {
            expect(() => {
                parseCliArgs([]);
            }).toThrow('Missing required argument: --vacancy <path>');
        });

        it('should handle only unrelated flags', () => {
            expect(() => {
                parseCliArgs(['--verbose', '--debug', '--help']);
            }).toThrow('Missing required argument: --vacancy <path>');
        });

        it('should handle duplicate flags (uses first occurrence)', () => {
            const result = parseCliArgs([
                '--vacancy', '/first.txt',
                '--vacancy', '/second.txt',
                '--resume', '/path/to/resume.txt'
            ]);
            expect(result.vacancyPath).toBe('/first.txt');
        });

        it('should handle duplicate resume flags', () => {
            const result = parseCliArgs([
                '--vacancy', '/path/to/vacancy.txt',
                '--resume', '/first-resume.txt',
                '--resume', '/second-resume.txt'
            ]);
            expect(result.resumePath).toBe('/first-resume.txt');
        });

        it('should handle paths that look like flags', () => {
            const result = parseCliArgs([
                '--vacancy', '--should-be-path.txt',
                '--resume', '--another-path.txt'
            ]);
            expect(result.vacancyPath).toBe('--should-be-path.txt');
            expect(result.resumePath).toBe('--another-path.txt');
        });

        it('should handle empty values at edges', () => {
            expect(() => {
                parseCliArgs(['--vacancy', '', '--resume', '/path/to/resume.txt']);
            }).toThrow('Missing required argument: --vacancy <path>');
        });

        it('should treat equals-sign joined arguments as literal string values', () => {
            expect(() => {
                parseCliArgs([
                    '--vacancy=/path/to/vacancy.txt',
                    '--resume=/path/to/resume.txt'
                ]);
            }).toThrow('Missing required argument');
        });

        it('should handle very long paths', () => {
            const longPath = '/very/long/path/' + 'a/'.repeat(50) + 'file.txt';
            const result = parseCliArgs([
                '--vacancy', longPath,
                '--resume', longPath
            ]);
            expect(result.vacancyPath).toBe(longPath);
            expect(result.resumePath).toBe(longPath);
        });
    });

    describe('return type validation', () => {
        it('should return CliArgs object with correct properties', () => {
            const result = parseCliArgs([
                '--vacancy', '/path/vacancy.txt',
                '--resume', '/path/resume.txt'
            ]);
            expect('vacancyPath' in result).toBe(true);
            expect('resumePath' in result).toBe(true);
            expect(Object.keys(result).length).toBe(2);
        });

        it('should not have extra properties', () => {
            const result = parseCliArgs([
                '--vacancy', '/path/vacancy.txt',
                '--resume', '/path/resume.txt'
            ]);
            expect(Object.keys(result)).toEqual(['vacancyPath', 'resumePath']);
        });
    });
});

