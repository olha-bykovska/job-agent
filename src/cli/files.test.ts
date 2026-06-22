import { describe, it, expect, beforeEach, vi } from 'vitest';
import { getVacancyFiles } from './files';
import fs from 'node:fs/promises';

vi.mock('node:fs/promises');

describe('getVacancyFiles', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('with single file', () => {
        it('should return single file path when given a file', async () => {
            vi.mocked(fs.stat).mockResolvedValue({
                isFile: () => true,
                isDirectory: () => false,
            } as any);

            const result = await getVacancyFiles('/path/to/file.txt');
            expect(result).toEqual(['/path/to/file.txt']);
        });
    });

    describe('with directory', () => {
        it('should return all .txt files in directory', async () => {
            vi.mocked(fs.stat).mockResolvedValue({
                isFile: () => false,
                isDirectory: () => true,
            } as any);

            vi.mocked(fs.readdir).mockResolvedValue([
                'vacancy1.txt',
                'vacancy2.txt',
                'vacancy3.txt',
            ] as any);

            const result = await getVacancyFiles('/path/to/vacancies');
            expect(result).toContain('/path/to/vacancies/vacancy1.txt');
            expect(result).toContain('/path/to/vacancies/vacancy2.txt');
            expect(result).toContain('/path/to/vacancies/vacancy3.txt');
            expect(result.length).toBe(3);
        });

        it('should filter out non-.txt files', async () => {
            vi.mocked(fs.stat).mockResolvedValue({
                isFile: () => false,
                isDirectory: () => true,
            } as any);

            vi.mocked(fs.readdir).mockResolvedValue([
                'vacancy1.txt',
                'readme.md',
                'resume.pdf',
                'notes.txt',
                'data.json',
            ] as any);

            const result = await getVacancyFiles('/path/to/files');
            expect(result).toContain('/path/to/files/vacancy1.txt');
            expect(result).toContain('/path/to/files/notes.txt');
            expect(result).not.toContain('/path/to/files/readme.md');
            expect(result).not.toContain('/path/to/files/resume.pdf');
            expect(result).not.toContain('/path/to/files/data.json');
            expect(result.length).toBe(2);
        });

        it('should return empty array when no .txt files', async () => {
            vi.mocked(fs.stat).mockResolvedValue({
                isFile: () => false,
                isDirectory: () => true,
            } as any);

            vi.mocked(fs.readdir).mockResolvedValue([
                'readme.md',
                'data.json',
            ] as any);

            const result = await getVacancyFiles('/path/to/files');
            expect(result).toEqual([]);
        });

        it('should return empty array for empty directory', async () => {
            vi.mocked(fs.stat).mockResolvedValue({
                isFile: () => false,
                isDirectory: () => true,
            } as any);

            vi.mocked(fs.readdir).mockResolvedValue([] as any);

            const result = await getVacancyFiles('/path/to/empty');
            expect(result).toEqual([]);
        });

        it('should join paths correctly', async () => {
            vi.mocked(fs.stat).mockResolvedValue({
                isFile: () => false,
                isDirectory: () => true,
            } as any);

            vi.mocked(fs.readdir).mockResolvedValue([
                'file1.txt',
                'file2.txt',
            ] as any);

            const result = await getVacancyFiles('/vacancies');
            expect(result[0]).toMatch(/\/vacancies\/file[12]\.txt/);
        });

        it('should handle .TXT uppercase extension', async () => {
            vi.mocked(fs.stat).mockResolvedValue({
                isFile: () => false,
                isDirectory: () => true,
            } as any);

            vi.mocked(fs.readdir).mockResolvedValue([
                'VACANCY.TXT',
                'notes.txt',
            ] as any);

            const result = await getVacancyFiles('/path');
            expect(result).toContain('/path/notes.txt');
            expect(result).toContain('/path/VACANCY.TXT');
            expect(result.length).toBe(2);
        });

        it('should handle mixed case filenames', async () => {
            vi.mocked(fs.stat).mockResolvedValue({
                isFile: () => false,
                isDirectory: () => true,
            } as any);

            vi.mocked(fs.readdir).mockResolvedValue([
                'Vacancy1.txt',
                'VACANCY2.txt',
                'Vacancy3.TXT',
                'vacancy4.txt',
            ] as any);

            const result = await getVacancyFiles('/path');
            // Only true .txt files are included
            expect(result).toContain('/path/Vacancy1.txt');
            expect(result).toContain('/path/VACANCY2.txt');
            expect(result).toContain('/path/Vacancy3.TXT');
            expect(result).toContain('/path/vacancy4.txt');
        });
    });

    describe('error handling', () => {
        it('should throw error for unsupported path type', async () => {
            vi.mocked(fs.stat).mockResolvedValue({
                isFile: () => false,
                isDirectory: () => false,
                isSymbolicLink: () => true,
            } as any);

            await expect(getVacancyFiles('/path/to/symlink')).rejects.toThrow(
                'Unsupported vacancy path'
            );
        });

        it('should propagate stat errors', async () => {
            const error = new Error('Permission denied');
            vi.mocked(fs.stat).mockRejectedValue(error);

            await expect(getVacancyFiles('/restricted/path')).rejects.toThrow(
                'Permission denied'
            );
        });

        it('should propagate readdir errors', async () => {
            vi.mocked(fs.stat).mockResolvedValue({
                isFile: () => false,
                isDirectory: () => true,
            } as any);

            const error = new Error('Cannot read directory');
            vi.mocked(fs.readdir).mockRejectedValue(error);

            await expect(getVacancyFiles('/path/to/dir')).rejects.toThrow(
                'Cannot read directory'
            );
        });
    });

    describe('integration-like scenarios', () => {
        it('should handle vacancies directory with mixed content', async () => {
            vi.mocked(fs.stat).mockResolvedValue({
                isFile: () => false,
                isDirectory: () => true,
            } as any);

            vi.mocked(fs.readdir).mockResolvedValue([
                'vacancy1.txt',
                'vacancy2.txt',
                'vacancy3.txt',
                '.gitignore',
                'README.md',
                'nested_dir',
                'data.csv',
            ] as any);

            const result = await getVacancyFiles('./vacancies');
            expect(result.length).toBe(3);
            expect(result.every(f => f.endsWith('.txt'))).toBe(true);
        });

        it('should handle single file among directories', async () => {
            vi.mocked(fs.stat).mockResolvedValue({
                isFile: () => true,
                isDirectory: () => false,
            } as any);

            const result = await getVacancyFiles('./single-vacancy.txt');
            expect(result.length).toBe(1);
            expect(result[0]).toBe('./single-vacancy.txt');
        });
    });
});

