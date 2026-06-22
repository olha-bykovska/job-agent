# job-agent
AI-powered job application assistant built with React, Node.js, TypeScript and OpenAI API. Analyzes vacancies, matches them against resumes and generates cover letters.


## Features
- Vacancy analysis
- Resume matching
- Cover letter generation
- Telegram bot integration
- Markdown report generation

## Tech stack
- TypeScript
- Node.js
- Express
- OpenAI API
- Zod
- Telegraf
- React frontend
- Vite
- React
- TanStack Query
- Vitest

## How to run
Run `npm install` to install dependencies.  
Copy .env.example to .env and fill in OPENAI_API_KEY value.  
Do not commit real resumes or API keys.
### CLI mode:
1. Run from the root directory:  
`npm run cli -- --resume resumes/example-resume.txt --vacancy vacancies/example-vacancy.txt`  
2. See the report in the outputs directory.  

### Telegram bot mode:
1. Create a bot using [BotFather](https://t.me/BotFather) and get the bot token.
2. Set the `TELEGRAM_BOT_TOKEN` environment variable with your bot token.
3. Run the bot: `npm run bot`
4. Send the bot a message with the vacancy text. Your resume must be in resumes/example-resume.txt file.
5. See the attached report in the Telegram chat.  
![Telegram Bot](docs/screenshots/tg_screenshot.png)

### Web UI mode:
1. Run the backend: `npm run api`
2. Run the frontend: `cd frontend && npm run dev`
3. Open http://localhost:5173/ in your browser.
4. Paste your resume and vacancy text into the textareas and click 'Analyze'.
5. See the output in your browser.  
![Web UI](docs/screenshots/web_ui_screenshot.png)

## Data flow:
                                   +----------------+    +----------------+
                                   |       CLI      |    |   React UI     |
                                   +----------------+    +----------------+
                                            |                   |
                                            v                   v
             +---------------+     +----------------+     +--------------+
             | Telegram Bot  | --> |     AI Agent   | <-- | Express API  |
             +---------------+     +----------------+     +--------------+
                                           |                    
                                           v
                                    +-------------+
                                    | OpenAI API  |
                                    +-------------+
