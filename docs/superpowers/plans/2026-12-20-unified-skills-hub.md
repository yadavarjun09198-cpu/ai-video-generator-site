# Unified Skills Hub Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a lightweight, searchable Skills Hub to the existing AR's AI Studio without breaking Naglok.

**Architecture:** Store skill metadata in a versioned JSON catalogue and render it through a React page with search and category filters. Mark entries as catalogue-only until a supported integration is actually configured; never imply that plugin code or credentials have been merged.

**Tech Stack:** React 18, Vite 6, Node.js, JSON, node:test.

**Spec:** `docs/superpowers/specs/unified-skills-hub-design.md`

## Global Constraints
- Preserve the existing Naglok studio and render API.
- No provider secrets in client code, JSON catalogue, or Git history.
- Catalogue entries do not imply callable integrations.
- No new runtime dependency unless required and justified.
- Keep UI lightweight for low-memory PCs.

## Review Focus
- Empty search and no-result states remain usable.
- Search is case-insensitive and matches names, categories, and summaries.
- Unknown categories do not crash the UI.
- Catalogue entries missing optional summaries render safely.
- A provider marked unconfigured is never presented as ready to execute.

---

### Task 1: Skill catalogue and tests

**Files:**
- Create: `src/skills/skillCatalog.js`
- Test: `src/skills/skillCatalog.test.js`

**Interfaces:**
- Export `skillCatalog` as an array of records with `id`, `name`, `category`, `summary`, `source`, and `status`.
- Export `filterSkills(skills, query, category)` returning a filtered array.
- Every record defaults to `status: "catalogue-only"`.

- [ ] Write tests for catalogue shape, case-insensitive search, category filtering, and empty results.
- [ ] Run `npm test` and confirm the new tests fail for the missing exports.
- [ ] Implement the catalogue and filter function.
- [ ] Run `npm test` and confirm all tests pass.

### Task 2: Skills Hub UI

**Files:**
- Create: `src/SkillsHub.jsx`
- Modify: `src/App.jsx`
- Modify: `src/styles.css`

**Interfaces:**
- `SkillsHub` imports `skillCatalog` and `filterSkills`.
- UI displays total count, search field, category filter, and skill cards with category and catalogue-only status.
- Add a Skills navigation entry without removing Naglok.

- [ ] Add a focused UI test if the repository's current test setup supports component rendering without new dependencies; otherwise verify through build and catalogue tests.
- [ ] Implement the page and navigation integration.
- [ ] Run `npm test` and `npm run build`.

### Task 3: Documentation and capability boundaries

**Files:**
- Modify: `README.md`
- Create: `docs/skills-hub.md`

- [ ] Document categories, search, catalogue refresh process, and the difference between skill metadata and live plugin execution.
- [ ] Confirm no secrets or tokens were added.
- [ ] Run `npm test` and `npm run build`.

### Task 4: Review and delivery

- [ ] Review the full diff for regressions and misleading capability claims.
- [ ] Verify all tests and build pass.
- [ ] Open a pull request targeting `main`; do not merge until review/approval.
