<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Smart CV Architect 🧠

AI-powered CV generator built with React, TypeScript, and Google Gemini. Analyzes your CV and job vacancy, then generates a tailored, professional CV — in Georgian or English.

## ✨ Features

- 📄 Upload your existing CV (PDF/image) or paste text
- 💼 Upload job vacancy or paste description
- 🤖 AI generates a perfectly tailored CV via Gemini
- 📸 Professional headshot transformation
- 🌐 Georgian & English language support
- 📥 Export to PDF

## 🚀 Run Locally

**Prerequisites:** Node.js

1. **Clone the repo:**
   ```bash
   git clone https://github.com/your-username/smart-cv-architect.git
   cd smart-cv-architect
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up your API key:**
   ```bash
   cp .env.example .env
   ```
   Then open `.env` and replace `your_gemini_api_key_here` with your real key from [Google AI Studio](https://aistudio.google.com/app/apikey).

4. **Run the app:**
   ```bash
   npm run dev
   ```
   App runs at `http://localhost:3000`

## 🔐 Security Notes

- **Never commit your `.env` file** — it's already in `.gitignore`
- Your API key stays local and is never pushed to GitHub
- For public deployment (Vercel/Netlify), add `GEMINI_API_KEY` in your hosting platform's environment variables settings

## 🛠 Tech Stack

- React 19 + TypeScript
- Vite
- Google Gemini API (`@google/genai`)
- html2canvas + jsPDF (export)
- Lucide React (icons)
