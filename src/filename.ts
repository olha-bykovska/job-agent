export function createReportFileName(vacancyText: string): string {
    const firstLine = vacancyText
        .split('\n')
        .find(line => line.trim().length > 0) ?? 'vacancy-analysis';

    const slug = firstLine
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 60);

    const date = new Date().toISOString().slice(0, 10);

    return `${slug || 'vacancy-analysis'}-${date}.md`;
}
