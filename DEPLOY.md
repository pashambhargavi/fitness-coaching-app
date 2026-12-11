# Deploying FitPulse Coaching (24/7 Cloud Hosting)

## 1. Push `fitness-coaching-app` to its own GitHub repository
```powershell
cd d:\BHARGAVI\agency-agents\fitness-coaching-app
git init
git add .
git commit -m "Initial FitPulse Coaching Platform"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/fitpulse-coaching.git
git push -u origin main
```

## 2. Deploy on Render (Free Tier / Blueprint)
1. Go to [render.com](https://render.com) -> **New +** -> **Blueprint** (or **Web Service**).
2. Connect your `fitpulse-coaching` GitHub repository.
3. Render automatically reads `render.yaml`:
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npx prisma db push --skip-generate && npx tsx prisma/seed.ts && npm run start -- -H 0.0.0.0 -p $PORT`
   - **Env Vars:** `DATABASE_URL=file:./dev.db`, `JWT_SECRET` (auto-generated).
4. Optional: Set `GEMINI_API_KEY` in Render Environment Variables to enable live Gemini AI eBook generation (works with built-in smart templates even without it).
5. Once deployed, share your `https://fitpulse-coaching.onrender.com` link with the client!

> **Note on Persistence:** On Render's free tier, the filesystem resets on redeploy/sleep (demo accounts auto-reseed on boot). To persist client uploads and database changes across restarts, upgrade to a Render Starter service with a Disk mounted at `/var/data` and set `DATABASE_URL=file:/var/data/dev.db`, or deploy on **Railway** with a Volume.
