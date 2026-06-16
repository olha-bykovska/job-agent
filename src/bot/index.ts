import 'dotenv/config';
import { Telegraf } from 'telegraf';
import { analyzeVacancy } from '../agent/analyzeVacancy';
import fs from "node:fs/promises";
import { message } from 'telegraf/filters';
import {saveReport} from "../shared/saveReport";

const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) {
    throw new Error('TELEGRAM_BOT_TOKEN is missing');
}

const bot = new Telegraf(token);

bot.start((ctx) => {
    ctx.reply(
        'Hi! Send me a vacancy text, and I will analyze it against your resume.'
    );
});

bot.on(message('text'), async (ctx) => {
    const vacancyText = ctx.message.text;

    await ctx.reply('Analyzing vacancy...');

    try {
        const resumePath = 'resumes/example-resume.txt';
        const resumeText = await fs.readFile(resumePath, 'utf-8');

        const result = await analyzeVacancy(
            resumeText,
            vacancyText,
        );
        const outputPath = await saveReport(result, vacancyText);
        await ctx.reply(
            [
                `Match score: ${result.matchScore}%`,
                '',
                'Strong matches:',
                ...result.strongMatches.map(item => `- ${item}`),
                '',
                'Missing skills:',
                ...result.missingSkills.map(item => `- ${item}`),
                '',
            ].join('\n').slice(0, 4096)
        );
        await ctx.replyWithDocument({
            source: outputPath,
        });
    } catch (error) {
        console.error(error);
        await ctx.reply('Sorry, something went wrong while analyzing the vacancy.');
    }
});

bot.launch();
process.once('SIGINT', () => bot.stop('SIGINT'))
process.once('SIGTERM', () => bot.stop('SIGTERM'))
