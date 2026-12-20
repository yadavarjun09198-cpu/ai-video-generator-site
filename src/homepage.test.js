import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('./App.jsx', import.meta.url), 'utf8');

test('homepage presents a clear hero and primary studio action', () => {
  assert.match(app, /aria-labelledby="home-title"/);
  assert.match(app, /id="home-title"/);
  assert.match(app, /href="#ai-video-studio"/);
  assert.match(app, /Start Creating/);
});

test('homepage gives direct navigation to the major workspaces', () => {
  for (const section of ['ai-video-studio', 'naglok-studio', 'skills-hub', 'tools-library', 'earn-credits']) {
    assert.match(app, new RegExp('href="#' + section + '"'));
  }
});

test('homepage includes responsive quick-start creation modes', () => {
  assert.match(app, /aria-label="Quick start creation modes"/);
  assert.match(app, /modes\.map/);
});
