# Resumind — AI Resume Analyzer

Compare a PDF resume with a job posting, see which requirements your resume covers, and get specific suggestions for your next draft.

[**Open the live app**](https://ai-resume-analyzer-mocha.vercel.app/) · [Run locally](#run-locally) · [How it works](#how-it-works)

![Resumind dashboard showing a saved Frontend Developer review with an overall score of 82 and an ATS score of 85](docs/images/dashboard.jpg)

*Dashboard preview using a synthetic resume and job description.*

## Review a resume

1. Sign in with Puter, select **New review**, and choose a PDF with selectable text. Enter the company, job title, and job description.
2. Select **Analyze resume**. Open **Tone & style**, **Content**, **Structure**, or **Skills** to see strengths and suggested edits. On mobile, tap **View resume** to check the PDF as you read.
3. Return to the **Dashboard** to compare scores. Search by role or company, sort by score or job title, or reopen a review to see the original job description and PDF.

The **overall score** reflects how clearly the resume communicates relevant experience. The **ATS score** estimates keyword coverage for the specific role. Applicant tracking systems vary, so this score cannot predict whether an employer will shortlist an application.

> [!IMPORTANT]
> On the Gemini free tier, use only synthetic or fully anonymized resumes and job descriptions. Remove personal, sensitive, and confidential information before submitting. See [Google’s Gemini API terms](https://ai.google.dev/gemini-api/terms).

## Run locally

Use Node.js 22.15 or later, npm, a Puter account, and a [Gemini API key](https://aistudio.google.com/apikey) with access to Gemini 3.5 Flash-Lite.

```sh
git clone https://github.com/Ashisswain77/AI-Resume-Analyzer.git
cd AI-Resume-Analyzer
npm ci
```

If you don’t have a local `.env` file, copy [`.env.example`](.env.example) to `.env`. Set the server key in that file.

```dotenv
GEMINI_API_KEY=your_gemini_api_key
```

Start the development server from the project directory.

```sh
npm run dev
```

Open the URL printed by Vite, usually [localhost:5173](http://localhost:5173/). The dashboard can load without a key, but new analyses require one. Restart the server after changing `.env`.

## How it works

| Stage | What happens |
| --- | --- |
| [PDF processing](app/lib/pdf2img.ts) | PDF.js extracts text in the browser. The upload accepts one PDF up to 20 MB. Scanned images need a text layer. |
| [Analysis](app/lib/analyze.server.ts) | The React Router endpoint `POST /api/analyze` sends the extracted text, job title, and description to `gemini-3.5-flash-lite`. Zod validates the scores and suggestions before the server returns them. |
| [Storage](app/routes/upload.tsx) | After analysis, Puter stores the original PDF, a first-page preview, and the review with its job details. |
| [Dashboard](app/routes/home.tsx) | React 19, TypeScript, and Tailwind CSS power the responsive interface. The dashboard reads saved reviews from Puter and calculates averages without calling Gemini again. |

The model receives up to 60,000 characters of resume text, 300 characters for the job title, and 30,000 characters for the description. Feedback is based on text, so the model cannot assess the PDF’s visual layout.

## Development

| Command | Purpose |
| --- | --- |
| `npm test` | Run the [API tests](tests/analyze.test.mjs) with mocked Gemini responses. No API key or credits are required. |
| `npm run typecheck` | Generate React Router types and check TypeScript. |
| `npm run build` | Build the browser and server bundles. |
| `npm start` | Serve the production build. |

### Deployment

Set `GEMINI_API_KEY` in the server environment. Keep `.env` out of Git and avoid a `VITE_` prefix for the key.

Puter sign-in runs in the browser. For a public deployment, add server-side authentication and rate limits to the [analysis route](app/routes/api.analyze.ts). Requests count against the configured Google project’s quota.

## License

MIT
