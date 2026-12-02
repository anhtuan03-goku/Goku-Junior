import test from 'node:test';
import assert from 'node:assert/strict';
import { createMockApi } from '../examples/javascript-core/mockApi.js';
import { fetchSequential, fetchParallel, loadDashboard } from '../examples/javascript-core/dashboard.js';
import { runEventLoop } from '../examples/javascript-core/eventLoop.js';
import { createCounter, compareLoopBindings } from '../examples/javascript-core/closure.js';

test('mock API returns fresh data and loadDashboard finishes loading on success and failure', async () => {
  const api = createMockApi({ delay: 0 });
  const first = await api.fetchPosts();
  first[0].title = 'Changed';
  assert.equal((await api.fetchPosts())[0].title, 'JavaScript Core');

  for (const failResource of [null, 'posts', 'users']) {
    const states = [];
    const result = await loadDashboard(
      createMockApi({ delay: 0, failResource }),
      (state) => states.push(state),
    );
    assert.deepEqual(states.map((state) => state.loading), [true, false]);
    assert.equal(states[0].data, null);
    if (failResource) {
      assert.equal(result.error, `Mock API: failed to fetch ${failResource}`);
      assert.equal(result.data, null);
    } else {
      assert.equal(result.data.users[0].name, 'Goku');
      assert.equal(result.error, null);
    }
  }
});

test('sequential requests wait for posts before starting users', async () => {
  const posts = Promise.withResolvers();
  const calls = [];
  const result = fetchSequential({
    fetchPosts: () => { calls.push('posts'); return posts.promise; },
    fetchUsers: async () => { calls.push('users'); return ['author']; },
  });
  assert.deepEqual(calls, ['posts']);
  posts.resolve(['article']);
  assert.deepEqual(await result, { posts: ['article'], users: ['author'] });
  assert.deepEqual(calls, ['posts', 'users']);
});

test('parallel requests start together and preserve results despite reverse completion', async () => {
  const posts = Promise.withResolvers();
  const users = Promise.withResolvers();
  const calls = [];
  const result = fetchParallel({
    fetchPosts: () => { calls.push('posts'); return posts.promise; },
    fetchUsers: () => { calls.push('users'); return users.promise; },
  });
  assert.deepEqual(calls, ['posts', 'users']);
  users.resolve(['author']);
  posts.resolve(['article']);
  assert.deepEqual(await result, { posts: ['article'], users: ['author'] });
});

test('Promise.all rejects without cancelling the other request', async () => {
  const users = Promise.withResolvers();
  let usersCompleted = false;
  const remainingRequest = users.promise.then(() => { usersCompleted = true; });
  const result = fetchParallel({
    fetchPosts: async () => { throw new Error('Posts failed'); },
    fetchUsers: () => remainingRequest,
  });
  await assert.rejects(result, /Posts failed/);
  assert.equal(usersCompleted, false);
  users.resolve();
  await remainingRequest;
  assert.equal(usersCompleted, true);
});

test('event loop runs synchronous logs, then microtasks, then the timer', async () => {
  const logs = [];
  await runEventLoop((line) => logs.push(line));
  assert.deepEqual(logs, [
    '1. sync start', '2. async before await', '3. sync end',
    '4. promise.then', '5. async after await', '6. timer',
  ]);
});

test('closures retain independent counters and demonstrate var vs let bindings', async () => {
  const first = createCounter();
  const second = createCounter(10);
  assert.deepEqual([first(), first(), second(), first(), second()], [1, 2, 11, 3, 12]);
  assert.deepEqual(await compareLoopBindings(), {
    varValues: [3, 3, 3], letValues: [0, 1, 2],
  });
});
