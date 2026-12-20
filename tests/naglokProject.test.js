import test from 'node:test';
import assert from 'node:assert/strict';
import { createNaglokScenes, scenesToCsv, buildNaglokProject } from '../src/naglokProject.js';

test('creates exactly 180 ordered ten-second scenes spanning thirty minutes', () => {
  const scenes = createNaglokScenes();
  assert.equal(scenes.length, 180);
  assert.equal(scenes[0].startSeconds, 0);
  assert.equal(scenes.at(-1).endSeconds, 1800);
  scenes.forEach((scene, index) => {
    assert.equal(scene.id, index + 1);
    assert.equal(scene.startSeconds, index * 10);
    assert.equal(scene.endSeconds, (index + 1) * 10);
  });
});

test('every scene contains Hindi narration and all required motion prompt fields', () => {
  for (const scene of createNaglokScenes()) {
    for (const field of ['chapter', 'narration', 'visualPrompt', 'characterMotion', 'cameraMotion', 'backgroundMotion']) {
      assert.equal(typeof scene[field], 'string', field);
      assert.ok(scene[field].trim().length > 0, field);
    }
    assert.equal(scene.ready, false);
  }
});

test('CSV escapes commas, quotes, and newlines in edited scene values', () => {
  const csv = scenesToCsv([{
    id: 1, chapter: 'नागलोक, रहस्य', startSeconds: 0, endSeconds: 10,
    narration: 'उसने कहा, "नागमणि"\nऔर आगे बढ़ा', visualPrompt: 'A, B',
    characterMotion: 'turns', cameraMotion: 'push in', backgroundMotion: 'mist', ready: true,
  }]);
  assert.match(csv, /"नागलोक, रहस्य"/);
  assert.match(csv, /"उसने कहा, ""नागमणि""\nऔर आगे बढ़ा"/);
  assert.match(csv, /,true$/);
});

test('project export preserves edited scene values and declares plan-only status', () => {
  const edited = [{ ...createNaglokScenes()[0], narration: 'संशोधित नैरेशन', ready: true }];
  const project = buildNaglokProject(edited);
  assert.equal(project.scenes[0].narration, 'संशोधित नैरेशन');
  assert.equal(project.scenes[0].ready, true);
  assert.equal(project.metadata.totalDurationSeconds, 1800);
  assert.equal(project.metadata.renderedVideo, false);
});
