import test from 'node:test';
import assert from 'node:assert';
import { createSearch } from '../lib/search.js';

const search = createSearch([
  { repo: 'a/b', sha: 'x', path: 'auth.js', text: 'function verifyToken() {}' },
  { repo: 'a/b', sha: 'x', path: 'ui.js', text: 'function renderButton() {}' },
]);

test('ranks the matching file first and links its lines', () => {
  const [top] = search('verify token');
  assert.equal(top.path, 'auth.js');
  assert.match(top.url, /blob\/x\/auth\.js#L1-L1$/);
});

test('returns nothing for an unrelated query', () => assert.deepEqual(search('database'), []));
