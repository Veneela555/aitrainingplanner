# Classroom Engagement Planner

A full-stack application to generate structured 1-hour session plans for technical training when the trainer is absent.

## Vercel Deployment

This application is **Vercel-friendly** and configured for a full-stack deployment.

### 1. Environment Variables

You **MUST** add the following environment variable in your Vercel Project Settings:

- `GEMINI_API_KEY`: Your Google Gemini API Key.

### 2. How it works

- **Frontend**: Built with React, Vite, and Tailwind CSS.
- **Backend**: Vercel Serverless Function (`api/generate.ts`) handles Gemini API calls securely, keeping your API key hidden from the browser.
- **Routing**: Vercel automatically exposes `/api/generate` as the backend endpoint and serves the React SPA from the static build.

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up your `.env` file with your `GEMINI_API_KEY`.

3. Start the local app:
   ```bash
   npm run dev
   ```

   Note: `npm run dev` only starts the Vite frontend. The `/api/generate` backend function is not available in plain Vite mode, so fetch requests will 404.

   To run the full backend + frontend locally, use:
   ```bash
   npm run dev:vercel
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Tech Stack

- **AI**: Google Gemini API (@google/genai)
- **Frontend**: React, Motion, Lucide Icons, Tailwind CSS
- **Backend**: Vercel Serverless Function (`api/generate.ts`)
- **Deploy**: Vercel ready
