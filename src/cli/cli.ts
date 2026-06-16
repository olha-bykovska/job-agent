export type CliArgs = {
    vacancyPath: string;
    resumePath: string;
};

export function parseCliArgs(argv: string[]): CliArgs {
    const vacancyIndex = argv.indexOf('--vacancy');
    const resumeIndex = argv.indexOf('--resume');

    const vacancyPath = argv[vacancyIndex + 1];
    const resumePath = argv[resumeIndex + 1];

    if (vacancyIndex === -1 || !vacancyPath) {
        throw new Error('Missing required argument: --vacancy <path>');
    }

    if (resumeIndex === -1 || !resumePath) {
        throw new Error('Missing required argument: --resume <path>');
    }

    return { vacancyPath, resumePath };
}
