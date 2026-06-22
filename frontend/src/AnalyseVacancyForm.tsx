import { useMutation } from '@tanstack/react-query';
import { analyzeVacancy } from './api/analyzeVacancy';
import React, {useState} from "react";

/**
 * Form component for analyzing vacancies.
 */
export const AnalyseVacancyForm = () => {
    const [vacancyText, setVacancyText] = useState('');
    const [resumeText, setResumeText] = useState('');
    const [vacancyError, setVacancyError] = useState('');
    const [resumeError, setResumeError] = useState('');
    const mutation = useMutation({
        mutationFn: analyzeVacancy,
    });
    function handleSubmit() {
        let isError = false;
        if (!vacancyText.trim()) {
            setVacancyError('Vacancy cannot be empty');
            isError = true;
        }
        if (!resumeText.trim()) {
            setResumeError('Resume cannot be empty');
            isError = true;
        }
        if (isError) {
            return;
        }
        mutation.mutate({
            vacancyText,
            resumeText,
        });
    }
    const onVacancyChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setVacancyText(e.target.value);
        setVacancyError('');
    }
    const onResumeChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setResumeText(e.target.value);
        setResumeError('');
    }

    return (
        <div className="form-container">
            <p>Paste your vacancy and resume below to analyze</p>
            <div className="input-container">
                <div>
                    <p>Vacancy:</p>
                    <textarea
                        value={vacancyText}
                        rows={20}
                        onChange={onVacancyChange}
                    />
                    {vacancyError && <p className="error">{vacancyError}</p>}
                </div>
                <div>
                    <p>Resume:</p>
                    <textarea
                        value={resumeText}
                        rows={20}
                        onChange={onResumeChange}
                    />
                    {resumeError && <p className="error">{resumeError}</p>}
                </div>
            </div>
            <button onClick={handleSubmit} disabled={mutation.isPending}>
                {mutation.isPending ? 'Analyzing...' : 'Analyze'}
            </button>
            {mutation.error && <p className="error">Something went wrong: {mutation.error.message}</p>}
            {mutation.data && (
                <div className="result-container">
                    <h2>Match score: </h2><p>{mutation.data.matchScore}%</p>
                    <h2>Strong matches: </h2><p>{mutation.data.strongMatches.join(',')}</p>
                    <h2>Missing skills: </h2><p>{mutation.data.missingSkills.join(',')}</p>
                    <h2>Potential concerns: </h2><p>{mutation.data.potentialConcerns.join(',')}</p>
                    <h2>Risks to clarify: </h2><p>{mutation.data.risksToClarify.join(',')}</p>
                    <h2>Cover letter draft:</h2>
                    <p>{mutation.data.coverLetter}</p>
                    <h2>Recruiter answers:</h2>
                    {mutation.data.recruiterAnswers.map((qa, index) => (
                        <div key={index}>
                            <p><strong>Q:</strong> {qa.question}</p>
                            <p><strong>A:</strong> {qa.answer}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
