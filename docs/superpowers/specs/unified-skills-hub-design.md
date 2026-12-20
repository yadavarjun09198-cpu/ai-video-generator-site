# Unified Skills Hub — Design

## Intent
Create one discoverable control center inside AR's AI Studio for the skills available in this ChatGPT workspace, so the user can find the right capability without switching between separate skill names.

## Goals
- Inventory the currently installed skill catalogue (300 entries observed at design time).
- Group skills into understandable work areas: video/story, image/design, audio/voice, YouTube/marketing, coding/GitHub, automation, documents/research, and other utilities.
- Provide search and category filters, plus a clear description of each capability.
- Clearly distinguish a skill catalogue entry from a callable integration: a listed skill is not proof that its external app is connected or that an operation can run from the website.
- Keep provider credentials out of the browser; do not expose tokens or copy secrets into the repository.
- Preserve the existing Naglok 180-scene studio and render API.

## Non-goals
- Do not copy proprietary skill instructions or plugin source code into the repository.
- Do not claim the website can invoke ChatGPT plugins directly. External plugin execution requires supported server-side integrations and authorization.
- Do not invent API keys, provider access, pricing, or rendering capability.
- Do not replace the existing Naglok workflow.

## Constraints
- Existing stack is React 18 + Vite 6 + Node API.
- User targets Windows and low-resource hardware; UI should stay lightweight and cloud-provider-ready.
- Catalogue entries are metadata only; any executable provider must be explicitly configured server-side.
- Existing tests and production build must remain green.

## Architecture
Add a static, versioned skill catalogue and a lightweight React Skill Hub. Entries include stable id, display name, category, summary, source family, and capability status (catalogue-only unless a real integration is configured). Add search/category filtering and a detail view. Document that "merge skills" means unifying discovery and workflow entry points, not embedding plugin internals.
