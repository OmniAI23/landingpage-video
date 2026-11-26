# FilmDirector Frontend

Standalone Next.js (App Router) frontend for FilmDirector, configured for deployment on **AWS Amplify Hosting** via GitHub.

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables by copying `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

   Set your values:
   - `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase anon/public key
   - `NEXT_PUBLIC_API_URL` — Base URL of your deployed backend API (optional; leave empty to use the built-in `/api/*` fallback routes)

3. Run the development server:
   ```bash
   npm run dev
   ```

## Deploying to AWS Amplify via GitHub

1. Push this repository to GitHub.
2. Open the **AWS Amplify Console** and choose **Create new app** → **GitHub**.
3. Select the repository and branch. Amplify will automatically detect Next.js (SSR / `WEB_COMPUTE`) and use the root `amplify.yml` build specification.
4. Under **App settings → Environment variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_API_URL` (your backend API URL, e.g. `https://api.example.com`)
   - `GEMINI_API_KEY` (optional, only if using the built-in Next.js `/api/generate-storyboard` route)
5. Deploy. Note that your backend CORS (`CLIENT_URL`) and Supabase Auth redirect URLs (`https://<your-amplify-domain>/app`) should include your Amplify app URL.
