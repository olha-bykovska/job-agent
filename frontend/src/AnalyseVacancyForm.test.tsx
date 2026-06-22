import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import userEvent from '@testing-library/user-event';

vi.mock('@tanstack/react-query', () => ({
    useMutation: vi.fn(),
}));

import { useMutation as mockedUseMutation } from '@tanstack/react-query';
import { AnalyseVacancyForm } from './AnalyseVacancyForm';

type MockMutation = Partial<{
    mutate: (...args: any[]) => void;
    isPending: boolean;
    data: any;
    error: any;
}>;

function createMockMutation(overrides: MockMutation = {}) {
    return {
        mutate: vi.fn(),
        isPending: false,
        data: null,
        error: null,
        ...overrides,
    } as any;
}

describe('AnalyseVacancyForm', () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it('shows validation errors if fields are empty and does not call mutate', async () => {
        const mock = createMockMutation();
        (mockedUseMutation as any).mockReturnValue(mock);

        render(<AnalyseVacancyForm />);

        const user = userEvent.setup();
        const button = screen.getByRole('button', { name: /analyze/i });

        await user.click(button);

        expect(screen.getByText(/Vacancy cannot be empty/)).toBeTruthy();
        expect(screen.getByText(/Resume cannot be empty/)).toBeTruthy();
        expect(mock.mutate).not.toHaveBeenCalled();
    });

    it('calls mutate with vacancy and resume when both provided', async () => {
        const mock = createMockMutation();
        (mockedUseMutation as any).mockReturnValue(mock);

        render(<AnalyseVacancyForm />);

        const user = userEvent.setup();
        const [vacancyTextarea, resumeTextarea] = screen.getAllByRole('textbox');
        const button = screen.getByRole('button', { name: /analyze/i });

        await user.type(vacancyTextarea, 'Frontend Engineer');
        await user.type(resumeTextarea, 'My resume content');
        await user.click(button);

        expect(mock.mutate).toHaveBeenCalledWith({
            vacancyText: 'Frontend Engineer',
            resumeText: 'My resume content',
        });
    });

    it('shows analyzing state when isPending is true', () => {
        const mock = createMockMutation({ isPending: true });
        (mockedUseMutation as any).mockReturnValue(mock);

        render(<AnalyseVacancyForm />);

        const button = screen.getByRole('button', { name: /analyzing/i });
        expect(button).toBeDisabled();
    });

    it('renders results when mutation.data is present', () => {
        const data = {
            matchScore: 90,
            strongMatches: ['React', 'TypeScript'],
            missingSkills: ['Node.js'],
            potentialConcerns: ['Limited backend experience'],
            coverLetter: 'Cover letter content',
            recruiterAnswers: [{ question: 'Q1', answer: 'A1' }],
            risksToClarify: ['Risk1'],
        };

        const mock = createMockMutation({ data });
        (mockedUseMutation as any).mockReturnValue(mock);

        render(<AnalyseVacancyForm />);

        expect(screen.getByText(/Match score: 90%/i)).toBeTruthy();
        expect(screen.getByText(/React,TypeScript/)).toBeTruthy();
        expect(screen.getByText(/Cover letter content/)).toBeTruthy();
        expect(screen.getByText(/Q1/)).toBeTruthy();
        expect(screen.getByText(/A1/)).toBeTruthy();
    });

    it('shows error message when mutation.error is present', () => {
        const mock = createMockMutation({ error: new Error('Failed') });
        (mockedUseMutation as any).mockReturnValue(mock);

        render(<AnalyseVacancyForm />);

        expect(screen.getByText(/Something went wrong: Failed/)).toBeTruthy();
    });
});
