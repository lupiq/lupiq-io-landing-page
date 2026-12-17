import assert from 'node:assert/strict';
import test from 'node:test';
import {changelog, parseCommit, preview} from '../src/release.ts';

test('requires a Conventional Commit subject and keeps scope, casing and details', () => {
  for (const message of ['', 'Missing type', 'fix:', 'fix:no space', 'feat:   \n\nbody']) {
    assert.equal(parseCommit(message), null);
  }
  assert.deepEqual(parseCommit('Fix(search): Handle empty queries\r\n\r\nReturn an empty list.'), {
    type: 'fix',
    scope: 'search',
    subject: 'Fix(search): Handle empty queries',
    description: 'Handle empty queries',
    body: 'Return an empty list.',
    breaking: false,
  });
});

test('the largest bump is applied once to the last release', () => {
  const version = (...messages) => preview('1.2.3', messages.map(parseCommit))?.version;
  assert.equal(version(), undefined);
  assert.equal(version('docs: Explain search', 'chore: Move tests'), undefined);
  assert.equal(version('fix: Handle spaces', 'fix: Skip blanks'), '1.2.4');
  assert.equal(version('fix: Handle spaces', 'feat: Add filters', 'fix: Skip blanks'), '1.3.0');
  assert.equal(version('feat(api)!: Remove search v1', 'feat: Add filters'), '2.0.0');
  assert.equal(version('refactor: Change response\n\nBREAKING CHANGE: Return an object'), '2.0.0');
  assert.equal(version('fix: Update response\n\nBREAKING-CHANGE: Drop ids'), '2.0.0');
  assert.equal(version('fix: BREAKING CHANGE: just a subject'), '1.2.4');
  assert.equal(preview('2.9.8', [parseCommit('feat: Add an endpoint')]).version, '2.10.0');
});

test('changelog groups every commit exactly once, with breaking changes first', () => {
  const commits = [
    'docs: New guide',
    'fix: Repair pagination',
    'feat(api): Search',
    'fix: Show totals',
    'feat!: Drop v1',
    'ops: Update',
  ].map(parseCommit);
  assert.deepEqual(changelog(commits), [
    ['Breaking changes', [commits[4]]],
    ['Features', [commits[2]]],
    ['Bug fixes', [commits[1], commits[3]]],
    ['Documentation', [commits[0]]],
    ['Other changes', [commits[5]]],
  ]);
});
