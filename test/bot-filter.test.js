import assert from 'node:assert/strict';
import test from 'node:test';
import { fullFetch } from '../src/lib/github.js';
import { buildQueryMatcher, suggestValues } from '../src/lib/query.js';

test('author:bot filters using the GitHub author type', async (t) => {
  const authors = [
    { login: 'dependabot', __typename: 'Bot' },
    { login: 'robotics-dev', __typename: 'User' },
    { login: 'bot', __typename: 'User' },
    null,
  ];
  const nodes = authors.map((author, index) => ({
    id: String(index),
    author,
    repository: { nameWithOwner: 'acme/api' },
  }));

  t.mock.method(globalThis, 'fetch', async (_url, { body }) => {
    const { query } = JSON.parse(body);
    assert.match(query, /author\s*\{[^}]*\b__typename\b/);
    return Response.json({
      data: {
        search: { issueCount: nodes.length, nodes, pageInfo: { hasNextPage: false } },
      },
    });
  });

  const { prs } = await fullFetch({ watchRepos: ['acme/api'] }, null, 'test-token');
  const logins = (query) => prs.filter(buildQueryMatcher(query)).map((pr) => pr.author);

  assert.deepEqual(logins('author:bot'), ['dependabot']);
  assert.deepEqual(logins('-author:BOT'), ['robotics-dev', 'bot', 'ghost']);
  assert.deepEqual(logins('author:dependabot'), ['dependabot']);
  assert.deepEqual(logins('author:~bot'), ['dependabot', 'robotics-dev', 'bot']);
  assert.deepEqual(suggestValues('author', []), ['bot']);
});
