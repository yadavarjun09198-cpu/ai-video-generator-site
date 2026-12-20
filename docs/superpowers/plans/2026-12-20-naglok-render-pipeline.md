# Naglok Video Rendering Pipeline Implementation Plan

> For agentic workers: use the executing-plans skill to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Add a truthful, secure server-side render-job foundation to Naglok Studio without pretending that a real video provider is connected.

**Architecture:** Keep the existing React/Vite frontend and add a small Node HTTP API on the same origin. The API validates a 180-scene project, checks a server-only provider adapter, and exposes honest job states. The first milestone ships with no production provider configured and a test-only adapter for deterministic tests.

**Tech Stack:** React 18, Vite 5, Node.js built-in HTTP, node:test.

**Spec:** docs/superpowers/specs/2026-12-20-naglok-render-pipeline-design.md

## Global Constraints
- Provider secrets stay server-side and are never exposed through client-side environment variables.
- No provider configured means the API must return provider_not_configured.
- A configured provider must also have a server-side NAGLOK_RENDER_ACCESS_TOKEN; render submission and status polling require its Bearer token.
- No fake MP4, clip URL, or completed job may be shown.
- Keep current storyboard editing and JSON/CSV exports working.
- Heavy video rendering must be remote, not on the user's low-memory PC.

## Review Focus
- Malformed or partial project payloads: reject with a clear 400 response.
- Missing provider credentials: return not-configured, with no job created.
- Provider submission errors: return failed state and safe error text.
- Server restart: in-memory jobs are lost; UI/docs must disclose this.
- Secret leakage: API responses and browser bundle must never include provider keys.

---

### Task 1: Render job domain and validation

**Files:** Create src/renderJob.js; test tests/renderJob.test.js.

**Interfaces:** validateNaglokRenderRequest(project) returns { valid: boolean, errors: string[] }. createRenderJob(project, now = new Date()) returns a queued job with stable ID, scene count, duration, and timestamps.

- [ ] Write tests for valid 180-scene projects, missing scenes, wrong scene duration, and required prompt fields.
- [ ] Run npm test and confirm the new tests fail because the functions do not exist.
- [ ] Implement validation and job creation in src/renderJob.js.
- [ ] Run npm test and confirm all tests pass.

### Task 2: Provider adapter and HTTP API

**Files:** Create server/renderProvider.js, server/renderApi.js, server/index.js, tests/renderApi.test.js; modify package.json.

**Interfaces:** Provider adapter exposes isConfigured(), submit(project), and getStatus(providerJobId). API createRenderApi({ provider, jobs }) returns a request handler. POST /api/render-jobs validates project and submits only when provider is configured. GET /api/render-jobs/:id returns the stored job state.

- [ ] Write tests for no-provider response, invalid payload, successful adapter submission, status lookup, and provider failure.
- [ ] Run npm test and confirm the new tests fail.
- [ ] Implement the adapter contract, API handler, and Node server with an explicit no-provider default.
- [ ] Add npm run server and a Vite development proxy for /api.
- [ ] Run npm test and confirm all tests pass.

### Task 3: Naglok render UI

**Files:** Modify src/NaglokStudio.jsx and src/styles.css; extend tests/renderJob.test.js for the request payload contract.

- [ ] Add a Render panel with provider readiness, a submit button, and actual job status.
- [ ] Disable submission and explain provider setup when the API returns provider_not_configured.
- [ ] Submit the current storyboard JSON to POST /api/render-jobs; poll only a returned job ID.
- [ ] Add UI tests only if a supported test renderer is already available; otherwise verify the request contract in node:test and manually inspect the Vite build.
- [ ] Run npm test and npm run build.

### Task 4: Documentation and verification

**Files:** Modify README.md.

- [ ] Document local start commands, server-only environment variables, and the no-provider behavior.
- [ ] Explicitly state that actual rendering still needs a real provider adapter and credentials.
- [ ] Run npm test and npm run build; inspect the final diff and workflow configuration.
- [ ] Commit changes and open a pull request; do not merge or deploy without user authorization.