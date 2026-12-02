import test from 'node:test';
import assert from 'node:assert/strict';
import * as api from '../src/services/api.js';

const baseUrl = 'https://jsonplaceholder.typicode.com';

test('API facade preserves exports, GET routes and pagination metadata', async (t) => {
  assert.deepEqual(Object.keys(api).sort(), [
    'createPostApi', 'deletePostApi', 'fetchPostComments', 'fetchPosts',
    'fetchPostsPaged', 'fetchUsers', 'updatePostApi',
  ]);
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url) => {
    calls.push(url);
    return Response.json([{ id: 1 }], { headers: { 'x-total-count': '23' } });
  });
  assert.deepEqual(await api.fetchPostsPaged(2, 9), {
    posts: [{ id: 1 }], totalCount: 23, page: 2, limit: 9, totalPages: 3,
  });
  for (const fetchData of [api.fetchPosts, api.fetchUsers, () => api.fetchPostComments(7)]) {
    assert.deepEqual(await fetchData(), [{ id: 1 }]);
  }
  assert.deepEqual(calls, [
    `${baseUrl}/posts?_page=2&_limit=9`, `${baseUrl}/posts`,
    `${baseUrl}/users`, `${baseUrl}/posts/7/comments`,
  ]);
});

test('pagination keeps the previous total-count fallback and default arguments', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => Response.json([]));
  assert.deepEqual(await api.fetchPostsPaged(), {
    posts: [], totalCount: 100, page: 1, limit: 9, totalPages: 12,
  });
});

test('create/update keep JSON payloads; delete accepts an empty 204 response', async (t) => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls.push({ url, options });
    return options.method === 'DELETE'
      ? new Response(null, { status: 204 })
      : Response.json({ ...JSON.parse(options.body), id: 7 });
  });
  const draft = { userId: 1, title: 'Core', body: 'ES6+' };
  const saved = { ...draft, id: 7 };
  assert.deepEqual(await api.createPostApi(draft), saved);
  assert.deepEqual(await api.updatePostApi(saved), saved);
  assert.deepEqual(await api.deletePostApi(7), { id: 7, success: true });
  assert.deepEqual(calls.map(({ url, options }) => [url, options.method]), [
    [`${baseUrl}/posts`, 'POST'], [`${baseUrl}/posts/7`, 'PUT'],
    [`${baseUrl}/posts/7`, 'DELETE'],
  ]);
  assert.equal(calls[0].options.body, JSON.stringify(draft));
  assert.equal(calls[1].options.body, JSON.stringify(saved));
  assert.equal(calls[0].options.headers['Content-Type'], 'application/json; charset=UTF-8');
});

test('HTTP errors retain messages and user/comment fallbacks', async (t) => {
  t.mock.method(console, 'error', () => {});
  t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 503 }));
  for (const [fetchData, message] of [
    [api.fetchPosts, 'Failed to fetch all articles'],
    [api.fetchPostsPaged, 'Failed to fetch articles'],
    [() => api.createPostApi({}), 'Failed to create article'],
    [() => api.updatePostApi({ id: 1 }), 'Failed to update article'],
    [() => api.deletePostApi(1), 'Failed to delete article'],
  ]) {
    await assert.rejects(fetchData, { message: `HTTP 503: ${message}` });
  }
  assert.deepEqual(await api.fetchUsers(), []);
  assert.deepEqual(await api.fetchPostComments(1), []);
});

test('network and JSON parse failures retain rejection/fallback behavior', async (t) => {
  t.mock.method(console, 'error', () => {});
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('Offline');
  });
  await assert.rejects(api.fetchPosts, /Offline/);
  assert.deepEqual(await api.fetchUsers(), []);
  assert.deepEqual(await api.fetchPostComments(1), []);

  fetchMock.mock.mockImplementation(async () => new Response('invalid JSON'));
  await assert.rejects(api.fetchPosts, SyntaxError);
  assert.deepEqual(await api.fetchUsers(), []);
  assert.deepEqual(await api.fetchPostComments(1), []);
});
