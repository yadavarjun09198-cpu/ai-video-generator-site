# Naglok Video Rendering Pipeline — Design

## Intent
Turn the existing 30-minute Naglok storyboard into a production workflow that can submit scene prompts to a real video-rendering provider and track the resulting assets. The current site is a static React/Vite app and has no configured video provider; the feature must make that limitation explicit rather than pretend to render.

## Goals
- Add a server-side rendering API boundary so provider credentials never enter browser code.
- Validate a Naglok project before submitting render work: exactly 180 scenes, 10 seconds each, 16:9, required narration and visual/motion prompts.
- Represent render jobs with honest states: provider-not-configured, queued, processing, completed, failed.
- Keep provider-specific code behind a small adapter interface.
- Add a UI panel that reports provider readiness and job status, and explains the next required setup step.
- Keep the existing storyboard editor and JSON/CSV exports working.

## Non-goals
- Do not invent a provider, API key, generated clip, voice track, or MP4.
- Do not claim a 30-minute MP4 exists until a real provider returns assets and assembly succeeds.
- Do not place provider API secrets in localStorage, source code, Vite client variables, or browser requests.
- Require a server-only NAGLOK_RENDER_ACCESS_TOKEN before any configured provider can accept render requests; the UI holds the access token in memory only.
- Do not add payment/credit purchasing or auto-subscribe the user to a provider.

## Constraints
- Preserve the existing React 18 + Vite 5 + Node.js project.
- Prefer Node built-ins and avoid unnecessary dependencies.
- The user's Windows PC has limited RAM and no dedicated GPU; heavy rendering must be remote.
- A provider-specific adapter cannot be completed until a provider and its API credentials/contract are available.
- Local development should work without credentials and show a clear not-configured state.

## Proposed behavior
1. The browser sends a validated storyboard payload to a same-origin backend endpoint.
2. The backend checks server environment configuration and refuses submission with a clear provider_not_configured response if no adapter is configured.
3. When a real adapter is configured, the backend creates a job and delegates submission/status polling to that adapter.
4. The browser displays the actual state and returned asset links only; it never fabricates progress or outputs.

## Builder decisions
- Use a small Node HTTP server (no Express) and a Vite dev proxy for /api.
- Keep job state in memory for the first integration milestone; clearly label that jobs reset when the server restarts. Durable job storage and video stitching are separate later milestones.
- Define an adapter contract and a test-only fake adapter. Production startup defaults to no provider.
- Keep actual provider integration as a follow-up requiring a selected provider and its API schema.