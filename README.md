# ai-video-generator-site
AI video generator landing page and demo website

## Unified Skills Hub

Open **Skills Hub** in the main navigation to search and browse the installed skill catalogue, with filters for video/story, image/design, audio/voice, coding/GitHub, automation, documents/research, and other tools. The catalogue is for discovery only: external plugin execution still requires a separately configured and authorized integration. See [Skills Hub documentation](docs/skills-hub.md).

## Naglok 30-minute storyboard studio

Open the **Naglok** link in the app to edit a Hindi mythology production plan containing 180 scenes of 10 seconds each (30:00 total), in 16:9 format. Each scene includes Hindi narration, a cinematic 3D visual prompt, character motion, camera motion, and background motion.

Use chapter filters and search to review scenes, edit the narration/prompts, and mark production-ready scenes. Export the current project as JSON or CSV.

## Naglok render API foundation

The project now includes a same-origin Node API and a provider adapter contract. Vite and the local API bind to 127.0.0.1 by default; do not expose the development server to an untrusted network. Start it locally in two terminals:

1. Run `npm install`.
2. Terminal 1: `npm run server` (starts the API on port 8787).
3. Terminal 2: `npm run dev` (starts Vite on port 3000 and proxies `/api` to the API).
4. Open the local Vite URL and visit the Naglok section.

The API validates the 180-scene project and exposes provider readiness and render-job status endpoints. Before a provider can be enabled, set a strong server-only NAGLOK_RENDER_ACCESS_TOKEN. The UI asks for that access token at render time and keeps it in memory only; provider API secrets must remain on the server and must never be placed in client-side environment variables or browser storage.

**Important:** the production default is deliberately an unavailable provider. Until a real video provider adapter and its server-side credentials are configured, the UI reports that rendering is unavailable and no MP4 is generated. A test adapter is used only in automated tests. The first milestone keeps jobs in memory, so restarting the API server clears job status.

For production hosting, deploy the Node API and frontend behind the same origin or configure a reverse proxy for `/api`. A static-only GitHub Pages deployment cannot run the Node render API by itself.

Run checks with `npm test` and `npm run build`.
