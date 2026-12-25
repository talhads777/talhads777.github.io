const fs = require('fs');
const { JSDOM } = require('jsdom');
const html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace('<script type="module">', '<script>');
const URLBASE = 'https://talhads777.github.io/gojo-web/';
const CORE = 'https://core.test', CLOUD = 'https://api.groq.com/openai/v1', CUSTOM = 'https://custom.test/v1';
const KEY = 'k'.repeat(43);
const calls = []; const approvals = [{ id: 'abc123def4', action: 'write_file', detail: '/sdcard/x', created: Date.now() / 1000, status: 'pending' }];
let decided = null;

function resp(status, text, ctype = 'application/json') {
  return { ok: status >= 200 && status < 300, status,
    headers: { get: k => (k.toLowerCase() === 'content-type' ? ctype : null) },
    text: async () => text, json: async () => JSON.parse(text),
    body: { getReader() { let done = false; const enc = new TextEncoder();
      return { read: async () => done ? { done: true } : (done = true, { done: false, value: enc.encode(text) }) }; } } };
}
function sse(words) { return words.map(w => 'data: ' + JSON.stringify({ choices: [{ delta: { content: w } }] }) + '\n\n').join('') + 'data: [DONE]\n\n'; }

function makeFetch(opts) {
  return async (url, init = {}) => {
    const method = (init.method || 'GET').toUpperCase();
    calls.push({ url, method, body: init.body ? JSON.parse(init.body) : null });
    if (url === CORE + '/health') return resp(200, '{"ok":true}');
    if (url === CORE + '/v1/status') return resp(200, JSON.stringify({ version: '1.3', server: 'oneplus', uptime_s: 5, requests: 1, avg_latency_ms: 10, throttled: 0, pending_approvals: approvals.length, guard: { ok: true, reason: 'ok', temp_c: null, battery: null }, models: [], decisions: { server_primary: 'oneplus', servers: ['oneplus', 'tecno'], approvals_http_decide: true, approvals_execute: 'none', cloud_allow_fallback: false } }));
    if (url === CORE + '/v1/models') return resp(200, '{"data":[{"id":"gojo-local"}]}');
    if (url === CORE + '/v1/approvals' && method === 'GET') return resp(200, JSON.stringify({ data: approvals.filter(a => a.status === 'pending') }));
    if (url.startsWith(CORE + '/v1/approvals/') && url.endsWith('/decide')) { decided = JSON.parse(init.body).verdict; return resp(200, '{"status":"' + decided + '"}'); }
    if (url === CORE + '/v1/chat/completions') return resp(200, sse(['Hello ', 'from ', 'Core.']), 'text/event-stream');
    if (url === CLOUD + '/chat/completions') { await new Promise(r => setTimeout(r, opts.cloudDelay || 0)); return resp(200, sse(['Hello ', 'from ', 'cloud.']), 'text/event-stream'); }
    if (url === CUSTOM + '/chat/completions') return resp(200, sse(['Hello ', 'from ', 'custom.']), 'text/event-stream');
    return resp(404, '{"error":"no route in test"}');
  };
}

async function run(name, settings, fn) {
  calls.length = 0; decided = null;
  const dom = new JSDOM(html, { url: URLBASE, runScripts: 'dangerously', pretendToBeVisual: true,
    beforeParse(w) {
      w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} });
      w.confirm = () => true; w.alert = () => {};
      w.fetch = makeFetch({ cloudDelay: settings.cloudDelay }); w.TextDecoder = TextDecoder; w.TextEncoder = TextEncoder;
      const base = { mode: 'omni', allowCloud: false, core: { url: CORE, key: KEY }, keys: { groq: 'gsk_test_key_value_1234567890' },
        cloudProvider: 'groq', cloudModel: 'llama-3.3-70b-versatile', custom: { url: '', model: '', key: '' }, notes: '', agent: 'captain', depth: 'balanced', format: 'auto', tts: false, theme: 'midnight' };
      w.localStorage.setItem('gojo.settings.v5', JSON.stringify({ ...base, ...settings.s }));
      w.localStorage.setItem('gojo.library.v1', JSON.stringify(settings.lib || []));
    } });
  const w = dom.window; const $ = s => w.document.querySelector(s);
  await new Promise(r => setTimeout(r, 60));
  const send = async text => { $('#input').value = text; $('#act').click();
    for (let i = 0; i < 200; i++) { await new Promise(r => setTimeout(r, 20)); if ($('#act').textContent === 'Send') break; }
    await new Promise(r => setTimeout(r, 30)); };
  const lastAssistant = () => [...w.document.querySelectorAll('.msg.assistant')].pop()?.textContent || '';
  const chatCalls = () => calls.filter(c => c.url.endsWith('/chat/completions'));
  let result;
  try { result = await fn({ w, $, send, lastAssistant, chatCalls }); console.log('PASS', name, result === undefined ? '' : JSON.stringify(result).slice(0, 120)); }
  catch (e) { console.log('FAIL', name, '-', e.message); }
  w.close();
}
const ok = (c, msg) => { if (!c) throw new Error(msg); };

(async () => {
  await run('omni answers from core', { s: { mode: 'omni' } }, async ({ send, lastAssistant, chatCalls, $ }) => {
    await send('hello there');
    ok(lastAssistant().includes('Hello from Core.'), 'expected core reply, got: ' + lastAssistant());
    ok(chatCalls().length === 1 && chatCalls()[0].url === CORE + '/v1/chat/completions', 'expected only core call');
  });
  await run('omni never uses cloud unless allowed', { s: { mode: 'omni', core: { url: '', key: '' }, allowCloud: false } }, async ({ send, lastAssistant, chatCalls }) => {
    await send('what is the capital of France');
    ok(!chatCalls().some(c => c.url.startsWith(CLOUD)), 'cloud was called without permission');
  });
  await run('omni uses cloud when allowed (core offline)', { s: { mode: 'omni', core: { url: '', key: '' }, allowCloud: true } }, async ({ send, lastAssistant, chatCalls }) => {
    await send('what is the capital of France');
    ok(lastAssistant().includes('Hello from cloud.'), 'expected cloud reply, got: ' + lastAssistant());
  });
  await run('sensitive text never reaches cloud (omni, allowed)', { s: { mode: 'omni', core: { url: '', key: '' }, allowCloud: true } }, async ({ send, lastAssistant, chatCalls }) => {
    await send('my password is hunter2, remember it');
    ok(!chatCalls().some(c => c.url.startsWith(CLOUD)), 'SENSITIVE message reached cloud');
    ok(lastAssistant().length > 0, 'expected a local answer or error, got nothing');
  });
  await run('cloud-only mode blocks sensitive text with a clear message', { s: { mode: 'cloud' } }, async ({ send, lastAssistant, chatCalls }) => {
    await send('here is my api key abc');
    ok(chatCalls().length === 0, 'a request was sent');
    ok(lastAssistant().includes('Kept on device'), 'expected Kept on device, got: ' + lastAssistant());
  });
  await run('nine race: first answer wins', { s: { mode: 'nine' }, cloudDelay: 300 }, async ({ send, lastAssistant, chatCalls }) => {
    await send('compare two options');
    ok(chatCalls().length === 2, 'expected core and cloud both called, got ' + chatCalls().length);
    ok(lastAssistant().includes('Hello from Core.'), 'expected core to win, got: ' + lastAssistant());
  });
  await run('free mode uses core then device, never omni cloud rules', { s: { mode: 'free' } }, async ({ send, chatCalls, lastAssistant }) => {
    await send('free please');
    ok(lastAssistant().includes('Hello from Core.'), 'free: expected core reply');
  });
  await run('custom endpoint mode', { s: { mode: 'custom', custom: { url: CUSTOM, model: 'm1', key: '' } } }, async ({ send, lastAssistant, chatCalls }) => {
    await send('hi');
    ok(lastAssistant().includes('Hello from custom.'), 'expected custom reply, got: ' + lastAssistant());
  });
  await run('auto agent routes code wording to Builder', { s: { mode: 'core', agent: 'auto' } }, async ({ send, chatCalls }) => {
    await send('there is a bug in my python function');
    const sys = chatCalls()[0].body.messages[0].content;
    ok(sys.includes('complete, runnable code') || sys.includes('Write correct, complete code'), 'builder prompt missing');
  });
  await run('auto agent routes review wording to Reviewer', { s: { mode: 'core', agent: 'auto' } }, async ({ send, chatCalls }) => {
    await send('please review this plan critically');
    const sys = chatCalls()[0].body.messages[0].content;
    ok(sys.includes('Review critically'), 'reviewer prompt missing');
  });
  await run('unified chat gets memory notes; solo does not', { s: { mode: 'core', notes: 'PREFERS-SHORT-ANSWERS' } }, async ({ send, chatCalls, $, w }) => {
    await send('hello');
    ok(chatCalls()[0].body.messages[0].content.includes('PREFERS-SHORT-ANSWERS'), 'unified chat missing notes');
  });
  await run('solo chat does not get memory notes', { s: { mode: 'core', notes: 'PREFERS-SHORT-ANSWERS', curId: 'solo1' }, lib: [{ id: 'solo1', title: 'x', created: 1, updated: 1, scope: 'solo', messages: [] }] }, async ({ send, chatCalls, $, w }) => {
    // open the solo chat via the library list, then send
    await send('hello');
    ok(!chatCalls()[0].body.messages[0].content.includes('PREFERS-SHORT-ANSWERS'), 'solo chat leaked notes');
  });
  await run('approvals list and approve', { s: { mode: 'core' } }, async ({ $, w, lastAssistant }) => {
    w.document.querySelector('#tabs button[data-tab="network"]').click();
    await new Promise(r => setTimeout(r, 300));
    const txt = $('#apprList').textContent;
    ok(txt.includes('write_file'), 'approval not listed: ' + txt.slice(0, 120));
    $('#apprList [data-v="approved"]').click();
    await new Promise(r => setTimeout(r, 300));
    ok(decided === 'approved', 'decision not sent');
    return decided;
  });
  await run('fork chat uses a frozen snapshot of notes', { s: { mode: 'core', notes: 'FORK-NEW', curId: 'f1' }, lib: [{ id: 'f1', title: 'x', created: 1, updated: 1, scope: 'fork', forkNotes: 'FORK-OLD', messages: [] }], }, async ({ send, chatCalls, w }) => {
    await send('hello');
    const sys = chatCalls()[0].body.messages[0].content;
    ok(sys.includes('FORK-OLD') && !sys.includes('FORK-NEW'), 'fork did not use its snapshot');
  });
  await run('hybrid chat reads notes', { s: { mode: 'core', notes: 'HYB-NOTE', curId: 'h1' }, lib: [{ id: 'h1', title: 'x', created: 1, updated: 1, scope: 'hybrid', messages: [] }] }, async ({ send, chatCalls }) => {
    await send('hello');
    ok(chatCalls()[0].body.messages[0].content.includes('HYB-NOTE'), 'hybrid did not read notes');
  });
  await run('creator recognition is in the system prompt', { s: { mode: 'core' } }, async ({ send, chatCalls }) => {
    await send('who made you');
    ok(chatCalls()[0].body.messages[0].content.includes('created by TALHA'), 'creator line missing');
  });
  await run('provider preset fills the custom address', { s: { mode: 'core' } }, async ({ w, $ }) => {
    const sel = $('#custPreset'); sel.value = 'https://api.cerebras.ai/v1';
    sel.dispatchEvent(new w.Event('change'));
    ok($('#custUrl').value === 'https://api.cerebras.ai/v1', 'preset did not fill URL');
  });
  await run('network shows server decisions from status', { s: { mode: 'core' } }, async ({ $, w }) => {
    w.document.querySelector('#tabs button[data-tab="network"]').click();
    await new Promise(r => setTimeout(r, 300));
    const t = $('#decList').textContent;
    ok(t.includes('Serving now') && t.includes('oneplus') && t.includes('none (record only)'), 'decisions not shown: ' + t.slice(0, 120));
  });
  console.log('done');
})().catch(e => { console.error('HARNESS ERROR', e); process.exit(1); });
