# English Writing Master

A React + Tailwind student/teacher interface, Supabase schema, and secure server-side essay-analysis endpoint.

## Included
- Student dashboard, essay editor, AI feedback report, sentence-pattern practice, topic library, paragraph writing lesson, progress view.
- Teacher workspace shell with clearly labelled demonstration data.
- Express AI endpoint; OpenAI key stays server-side.
- Supabase schema with row-level security for private student essays.

## Run the frontend
1. Install Node.js 20+.
2. `npm install`
3. Copy `.env.example` to `.env` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. `npm run dev`

## Run the AI service
1. `cd server && npm install`
2. Configure server environment variables: `OPENAI_API_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, optionally `OPENAI_MODEL`, `APP_ORIGIN`, `PORT`.
3. `node index.js` (default port 8787).
4. Configure your development proxy or deployment routing so `/api/analyse` reaches port 8787.

The client currently falls back to a small, explicitly labelled demonstration pattern checker when the API is unavailable. For production, proxy `/api` to the server and pass the Supabase user's access token in the Authorization header. Add rate limiting, request logging without essay content, abuse controls, and retention policies before public launch.

## Supabase setup
Run `supabase/schema.sql` in the Supabase SQL editor. Enable email/password authentication. Create a profile row for each account. Teacher role assignment must be performed by a trusted administrator; do not expose role changes to students.

## Production work still required
This is a deployable application foundation, not a live hosted service. Before real students use it, complete authentication screens/session handling, teacher roster/class membership tables and scoped teacher policies, teacher assignment CRUD, authenticated token forwarding in the frontend, server rate limiting, consent/retention policy, and production hosting configuration. The teacher workspace is deliberately labelled as sample data until those controls are implemented. Do not treat demonstration scores or records as real student results.
