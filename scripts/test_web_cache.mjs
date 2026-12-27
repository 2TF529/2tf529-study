import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import vm from 'node:vm';

const origin = 'https://local.test';
const worker = await readFile(new URL('../public/sw.js', import.meta.url), 'utf8');

function setup() {
  const events = new Map();
  const deleted = [];
  const entries = new Map();
  const caches = {
    keys: async () => ['2tf529-data-old', 'stu-static-v48', '2tf529-pinned-exams-v1', 'other-app'],
    delete: async name => { deleted.push(name); },
    open: async name => ({
      match: async key => entries.get(name)?.get(key.url || key),
      keys: async () => [],
    })
  };
  vm.runInNewContext(worker, {
    self: {
      location: new URL('/sw.js', origin),
      clients: { claim: async () => {} },
      addEventListener: (name, callback) => events.set(name, callback)
    },
    caches,
    URL,
    Response,
    Promise,
    fetch: async () => { throw new TypeError('offline'); }
  });
  function fetchEvent(path, mode = 'cors') {
    let result;
    events.get('fetch')({
      request: { url: new URL(path, origin).href, mode, method: 'GET' },
      respondWith: promise => { result = promise; }
    });
    return result;
  }
  return { events, deleted, entries, fetchEvent };
}

test('worker update retains pinned and unrelated caches', async () => {
  const { events, deleted } = setup();
  await new Promise(resolve => events.get('activate')({ waitUntil: promise => promise.then(resolve) }));
  assert.deepEqual(deleted.sort(), ['2tf529-data-old', 'stu-static-v48']);
});

test('offline JSON is either the pinned exam or a JSON error', async () => {
  const { entries, fetchEvent } = setup();
  const pinned = '/data/l12/li/totnghiep/known.json';
  entries.set('2tf529-pinned-exams-v1', new Map([[origin + pinned, Response.json({ id: 'known' })]]));
  assert.deepEqual(await (await fetchEvent(pinned)).json(), { id: 'known' });
  const missing = await fetchEvent('/data/unknown.json');
  assert.equal(missing.status, 503);
  assert.deepEqual(await missing.json(), { error: 'offline' });
});

test('offline clean routes reuse the cached HTML even with query parameters', async () => {
  const { entries, fetchEvent } = setup();
  const shell = '2tf529-shell-' + worker.match(/const VERSION = '([^']+)'/)[1];
  for (const route of ['/labs', '/math-space', '/may-tinh', '/nuot-ngoai-ngu/toeic']) {
    entries.set(shell, new Map([[origin + route + '.html', new Response(route)]]));
    assert.equal(await (await fetchEvent(route + '?tab=words', 'navigate')).text(), route);
  }
});
