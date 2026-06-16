import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import {analyzeVacancy} from "../agent/analyzeVacancy";

const app = express();

app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.get('/health', (_req, res) => {
    res.json({ ok: true });
});

app.post('/analyze', async (req, res) => {
    const { vacancyText, resumeText } = req.body;

    if (!vacancyText || !resumeText) {
        return res.status(400).json({
            error: 'vacancyText and resumeText are required',
        });
    }
    const result = await analyzeVacancy(resumeText, vacancyText);
    return res.json(result);
});

app.listen(3001, () => {
    console.log('API server is running on http://localhost:3001');
});
