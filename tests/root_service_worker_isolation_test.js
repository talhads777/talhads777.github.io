'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
const listeners = {};
const deleted = [];
const cacheWrites = [];
const cacheStore = new Map();
const cacheApi = {
  async keys() { return ['gojo-web-v1.1', 'gojo-web-v1.2', 'gojo-frontier-pwa-shell-2.6.1', 'unrelated-cache']; },
  async delete(key) { deleted.push(key); return true; },
  async open(name) {
    if (!cacheStore.has(name)) cacheStore.set(name, {
      async addAll(items) { this.items = items; },
      async put(req, response) { cacheWrites.push(new URL(req.url).pathname); },
      async match() { return undefined; }
    });
    return cacheStore.get(name);
  }
};
const sandbox = {
  URL,
  caches: cacheApi,
  fetch: async () => ({ ok: true, clone() { return this; } }),
  self: {
    location: { origin: 'https://talhads777.github.io', href: 'https://talhads777.github.io/sw.js' },
    registration: { scope: 'https://talhads777.github.io/' },
    clients: { async claim() {} },
    async skipWaiting() {},
    addEventListener(type, callback) { listeners[type] = callback; }
  }
};
vm.runInNewContext(source, sandbox, { filename: 'sw.js' });

(async () => {
  let installPromise;
  listeners.install({ waitUntil(p) { installPromise = p; } });
  await installPromise;
  let activatePromise;
  listeners.activate({ waitUntil(p) { activatePromise = p; } });
  await activatePromise;
  assert.deepEqual(deleted, ['gojo-web-v1.1'], 'root worker deletes only its own previous cache');

  let intercepted = false;
  listeners.fetch({
    request: { method: 'GET', url: 'https://talhads777.github.io/gojo-frontier/index.html', mode: 'navigate' },
    respondWith() { intercepted = true; }
  });
  assert.equal(intercepted, false, 'root worker must not intercept the subpath PWA');

  listeners.fetch({
    request: { method: 'GET', url: 'https://talhads777.github.io/index.html', mode: 'navigate' },
    respondWith(p) { intercepted = true; return p; }
  });
  assert.equal(intercepted, true, 'root app shell remains service-worker controlled');

  intercepted = false;
  listeners.fetch({
    request: { method: 'GET', url: 'https://talhads777.github.io/api/status', mode: 'cors' },
    respondWith() { intercepted = true; }
  });
  assert.equal(intercepted, false, 'root worker does not cache API responses');
  console.log('PASS root service worker: owned cache only, PWA subpath isolated, shell-only cache');
})().catch(error => { console.error(error); process.exitCode = 1; });
