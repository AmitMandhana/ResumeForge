# ResumeForge AI

AI-powered resume transformation engine. Upload any resume → get a fully rewritten, ATS-optimized version that matches your master LaTeX template format exactly.

## Tech Stack

- **Frontend**: React 18 + Vite (JSX)
- **Styling**: Tailwind CSS
- **AI**: Google Gemini 2.5 Pro (user-provided API key)
- **PDF Parsing**: pdfjs-dist (runs in browser)
- **DOCX Parsing**: mammoth.js (runs in browser)
- **Routing**: React Router v6

## Architecture

This is a **100% frontend** application. No backend server required.

- PDF/DOCX parsing runs in the browser
- Gemini API called directly from browser using **your own API key**
- LaTeX generation runs entirely in browser
- Your API key is never stored anywhere

## Setup

### 1. Install dependencies

```bash
cd resume-forge
npm install
```

### 2. Run development server

```bash
npm run dev
```

Open http://localhost:5173

### 3. Get your free Gemini API key

1. Go to https://aistudio.google.com
2. Sign in with Google
3. Click "Get API Key" → "Create API Key"
4. Copy the key

### 4. Use the app

1. Paste your Gemini API key in the Upload page
2. Upload your resume (PDF or DOCX)
3. Optionally add target role, job description, and instructions
4. Click "Generate My Transformed Resume"
5. Wait 15–30 seconds for Gemini to process
6. Download the `.tex` file

## Getting Your PDF

The app generates a `.tex` (LaTeX) file. To compile it into a PDF:

1. Go to [overleaf.com](https://www.overleaf.com) (free account)
2. Click **New Project** → **Upload Project**
3. Upload the downloaded `.tex` file
4. Click **Compile**
5. Download the PDF

## Master Template

The master LaTeX template is locked. The app uses it as the absolute source of truth for:
- Document layout and margins
- Font sizes and weights  
- Section styling (dark blue headers, titlerule)
- Bullet formatting (circle markers)
- Typography and spacing

Only **content** changes. The **design never changes**.

## Production Build

```bash
npm run build
```

Deploy the `dist/` folder to Vercel, Netlify, or GitHub Pages.
