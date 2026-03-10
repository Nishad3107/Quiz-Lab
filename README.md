# QuizLab

AI-powered quiz creation and performance analytics for teachers and students.

## Stack
- Next.js 14 (App Router)
- TailwindCSS + Framer Motion
- Three.js + React Three Fiber
- Supabase
- Google Gemini API

## Getting started
1. Copy `.env.example` to `.env.local` and add your keys.
2. Install dependencies: `npm install`
3. Run the dev server: `npm run dev`

## Key routes
- `/` Home
- `/dashboard` Teacher console
- `/quiz/[id]` Student quiz
- `/api/generate` Gemini quiz generation
- `/api/submit` Student submissions
