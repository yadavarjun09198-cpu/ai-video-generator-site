# Naglok 30-Minute Studio Implementation Plan

> **For agentic workers:** Use the plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Add a Naglok production planner to AR's AI Studio that creates an editable 180-scene Hindi 3D mythology storyboard and exports JSON/CSV.

**Architecture:** Keep the React + Vite application. Put deterministic scene data and serialization in a pure JavaScript module, test it with Node's built-in test runner, and build a dedicated React component for editing and exporting.

**Tech Stack:** React 18, Vite 5, plain CSS, Node.js built-in `node:test`.

**Spec:** `docs/superpowers/specs/2026-12-20-naglok-30min-studio-design.md`

## Global Constraints
- Exactly 180 scenes × 10 seconds = 30 minutes.
- Project aspect ratio is 16:9.
- Narration is Hindi; visual prompts are English.
- Each scene contains narration, visual prompt, character motion, camera motion, and background motion.
- Export is a production pack only; do not represent it as an MP4.
- Preserve existing VideoStudio behavior.

## Review Focus
- Hindi text containing commas, quotes, or newlines must be correctly escaped in CSV.
- Scene edits must be reflected in exports, not stale seed data.
- A filter must not mutate or delete the underlying scene collection.
- All scene IDs and timecodes must remain stable after edits.
- Empty user edits must not crash the UI or export.

---

### Task 1: Pure scene model and export serializers

**Files:**
- Create: `src/naglokProject.js`
- Create: `tests/naglokProject.test.js`
- Modify: `package.json`

**Interfaces:**
- `createNaglokScenes() -> Array<Scene>`, returns 180 ordered scene objects with stable IDs, chapter, startSeconds, endSeconds, narration, visualPrompt, characterMotion, cameraMotion, backgroundMotion, and ready=false.
- `buildNaglokProject(scenes) -> ProjectExport`, wraps project metadata and supplied edited scenes.
- `scenesToCsv(scenes) -> string`, emits a header and correctly escaped values.

- [ ] Write failing tests for exactly 180 scenes, 10-second contiguous timecodes, required non-empty fields, and CSV quote/newline escaping.
- [ ] Run `node --test tests/naglokProject.test.js` and confirm the tests fail because the module is absent.
- [ ] Implement the smallest scene data/generator and serializers that satisfy the tests.
- [ ] Run the test file and confirm it passes.
- [ ] Add `"test": "node --test"` to package scripts and run `npm test`.

### Task 2: Naglok Studio interface

**Files:**
- Create: `src/NaglokStudio.jsx`
- Modify: `src/styles.css`

**Interfaces:**
- Component receives no props and uses `createNaglokScenes`, `buildNaglokProject`, and `scenesToCsv`.
- State owns edited scene records, selected chapter, selected scene, and ready flags.
- Export handlers serialize the current state and download JSON/CSV.

- [ ] Add a component test strategy or a manual verification checklist for the scene list, editing controls, chapter filter, and downloads.
- [ ] Implement responsive project summary, chapter navigation, scene cards, editable Hindi narration and prompt fields, and ready toggles.
- [ ] Include explicit copy that AI rendering is not connected and exports are production plans only.
- [ ] Run `npm test` and `npm run build`.

### Task 3: Integrate without changing existing workflows

**Files:**
- Modify: `src/App.jsx`
- Modify: `README.md`

- [ ] Add a navigation link and a dedicated Naglok Studio section to the home page.
- [ ] Document the 180-scene export workflow and external-renderer requirement.
- [ ] Run `npm test` and `npm run build`.
- [ ] Review the final diff for accidental edits to existing VideoStudio behavior.
