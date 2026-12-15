# Deploying FitPulse Coaching on Vercel (PostgreSQL)

## 1. Create a Free PostgreSQL Database
1. Go to [neon.tech](https://neon.tech) (or [supabase.com](https://supabase.com)) and create a free PostgreSQL project.
2. Copy the PostgreSQL connection string (`postgresql://...`).

## 2. Add Environment Variables in Vercel
1. Open your project (`fitness-coaching-app`) in [vercel.com](https://vercel.com) -> **Settings** -> **Environment Variables**.
2. Add:
   - `DATABASE_URL` = your PostgreSQL connection string (`postgresql://...`)
   - `JWT_SECRET` = any long random secret string (e.g., 32+ characters)
   - *(Optional)* `GEMINI_API_KEY` = your Gemini API key for live AI eBook generation

## 3. Push & Redeploy
`vercel.json` automatically runs `prisma generate && prisma db push && tsx prisma/seed.ts && next build` during deployment, creating all tables and seeding the 4 demo accounts (`Password123!`).
