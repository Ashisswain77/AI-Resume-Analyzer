# 🧠 AI Resume Analyzer

Compare your PDF resume with a job description. React Router runs the analysis on the server using Google Gemini 3.5 Flash-Lite. Puter.js handles sign-in and storage.

🔗 [Live Demo](https://ai-resume-analyzer-mocha.vercel.app/)

---

## 🚀 Features

This AI-powered tool allows you to:

- 📄 Upload your resume, tailored to a specific **Company** and **Job Description**
- 🤖 Get targeted suggestions from **Gemini 3.5 Flash-Lite**
- 📊 See estimated ATS keyword coverage, writing feedback and skills alignment

## Local setup

1. Use Node.js 22.15 or later and run `npm ci`.
2. If you don't already have a local `.env`, copy `.env.example` to `.env`. Set `GEMINI_API_KEY` in that file using your key from [Google AI Studio](https://aistudio.google.com/apikey). Keep it out of source control and never use a `VITE_` prefix for the key.
3. Run `npm run dev` and open the local URL printed by Vite. Restart the server after changing the key.
4. Sign in with Puter and select a PDF with readable text. Use a synthetic or fully anonymized resume and job description on the free tier. The app can start without a key, but analysis requires one.

Run `npm test` for mocked API tests, `npm run typecheck` for type checking and `npm run build` for a production build. Tests do not make billable requests.

## How the analysis works

The browser extracts text from the PDF. The server route `/api/analyze` sends the extracted text, job title and description to [Gemini's generateContent API](https://ai.google.dev/gemini-api/docs/generate-content/structured-output) using `gemini-3.5-flash-lite`. The server validates the structured feedback with Zod before returning it. Puter stores the original PDF, preview and completed review.

[Google's unpaid service terms](https://ai.google.dev/gemini-api/terms) prohibit submitting personal, sensitive or confidential information. Remove such information from both the document and the job details before using the free tier.

Set `GEMINI_API_KEY` at runtime when deploying. Usage counts against the server's Google project quota. Before public deployment, add server-side authentication and usage limits to the analysis route. The existing Puter sign-in runs in the browser.

---

## 🌐 Try It Out

👉 [AI Resume Analyzer (Live App)](https://ai-resume-analyzer-mocha.vercel.app/)

1. Create a free sample account
2. Log in with your **Puter username**
3. Upload your resume and job details
4. Get your AI-powered evaluation instantly!

---

## 🛠 Tech Stack

- React
- React Router
- Puter.js (Auth, KV, Storage)
- Google Gemini 3.5 Flash-Lite and Zod
- Vite + TailwindCSS

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).

---

## 🙌 Credits

- Built using [Puter.js](https://docs.puter.com/)
- Resume feedback powered by Gemini 3.5 Flash-Lite

---

Feel free to fork, use, and contribute to this project. Pull requests and feedback are always welcome!
