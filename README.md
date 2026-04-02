# NutriScan AI - Vercel Deployment Guide

This project is a React + Vite application using Gemini AI for food scanning.

## Deployment on Vercel

1.  **Connect to GitHub:** Push your code to a GitHub repository.
2.  **Import to Vercel:** Go to [Vercel](https://vercel.com) and import your repository.
3.  **Environment Variables:** In the Vercel project settings, add the following environment variable:
    *   `GEMINI_API_KEY`: Your Google Gemini API key (get it from [Google AI Studio](https://aistudio.google.com/app/apikey)).
4.  **Build Settings:**
    *   **Framework Preset:** `Vite`
    *   **Build Command:** `npm run build`
    *   **Output Directory:** `dist`
    *   **Install Command:** `npm install`
5.  **Deploy:** Click "Deploy".

## Local Development

1.  Install dependencies: `npm install`
2.  Create a `.env` file and add your `GEMINI_API_KEY`.
3.  Run the dev server: `npm run dev`
4.  Open `http://localhost:3000` in your browser.
