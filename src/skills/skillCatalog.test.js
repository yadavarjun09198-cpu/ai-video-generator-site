import test from 'node:test';
import assert from 'node:assert/strict';
import { skillCatalog, filterSkills } from './skillCatalog.js';

test('catalogue entries have stable metadata and safe capability status', () => {
  assert.ok(skillCatalog.length > 0);
  for (const skill of skillCatalog) {
    assert.equal(typeof skill.id, 'string');
    assert.equal(typeof skill.name, 'string');
    assert.equal(typeof skill.category, 'string');
    assert.equal(typeof skill.summary, 'string');
    assert.equal(typeof skill.source, 'string');
    assert.equal(skill.status, 'catalogue-only');
  }
});

test('search matches names and summaries without case sensitivity', () => {
  assert.ok(filterSkills(skillCatalog, 'YOUTUBE').some(skill => /youtube/i.test(skill.name + skill.summary)));
});

test('category filter narrows the catalogue', () => {
  const categories = [...new Set(skillCatalog.map(skill => skill.category))];
  assert.ok(categories.length > 1);
  assert.ok(filterSkills(skillCatalog, '', categories[0]).every(skill => skill.category === categories[0]));
});

test('empty query returns all skills and unmatched query returns none', () => {
  assert.equal(filterSkills(skillCatalog, '', 'All').length, skillCatalog.length);
  assert.deepEqual(filterSkills(skillCatalog, 'no-such-skill-xyz', 'All'), []);
});
