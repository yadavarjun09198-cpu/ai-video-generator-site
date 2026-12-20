import test from 'node:test';
import assert from 'node:assert/strict';
import { createNaglokScenes, buildNaglokProject } from '../src/naglokProject.js';
import { validateNaglokRenderRequest, createRenderJob } from '../src/renderJob.js';

function validProject() {
  return buildNaglokProject(createNaglokScenes());
}

test('accepts the complete 180-scene ten-second Naglok project', () => {
  const result = validateNaglokRenderRequest(validProject());
  assert.deepEqual(result, { valid: true, errors: [] });
});

test('rejects a project that does not contain 180 scenes', () => {
  const project = validProject();
  project.scenes = project.scenes.slice(1);
  const result = validateNaglokRenderRequest(project);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes('180')));
});

test('rejects scenes that are not ten seconds long', () => {
  const project = validProject();
  project.scenes[0].endSeconds = 9;
  const result = validateNaglokRenderRequest(project);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.toLowerCase().includes('10 seconds')));
});

test('rejects scenes with missing narration or motion prompts', () => {
  const project = validProject();
  project.scenes[0].narration = '';
  project.scenes[1].cameraMotion = ' ';
  const result = validateNaglokRenderRequest(project);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes('narration')));
  assert.ok(result.errors.some((error) => error.includes('cameraMotion')));
});

test('creates a queued job with scene count, duration and timestamps', () => {
  const now = new Date('2026-12-20T12:00:00.000Z');
  const job = createRenderJob(validProject(), now);
  assert.equal(job.status, 'queued');
  assert.equal(job.sceneCount, 180);
  assert.equal(job.durationSeconds, 1800);
  assert.equal(job.createdAt, now.toISOString());
  assert.equal(job.updatedAt, now.toISOString());
  assert.ok(typeof job.id === 'string' && job.id.length > 0);
});
