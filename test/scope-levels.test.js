'use strict';

// Run with: node test/scope-levels.test.js
// RF waterfall colours (v178): SCOPE_S9_LEVEL and SCOPE_TOP_LEVEL, the raw
// scope sample values at S9 and S9+60 dB, and their place in the connect
// snapshot. The colours themselves are tested in scope-display.test.mjs.

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { EventEmitter } = require('node:events');
const WebSocket = require('ws');
const { ControlServer } = require('../src/server/ws-server');
const { DEFAULT_SCOPE_LEVELS, parseScopeLevels } = require('../src/server/scope-levels');

function parse(env) {
  const warnings = [];
  return { levels: parseScopeLevels(env, (m) => warnings.push(m)), warnings };
}

test('unset: S9 at 100, S9+60 at 160', () => {
  assert.deepEqual(parse({}), { levels: { s9: 100, top: 160 }, warnings: [] });
  assert.deepEqual(DEFAULT_SCOPE_LEVELS, { s9: 100, top: 160 });
});

test('set: used as given', () => {
  assert.deepEqual(parse({ SCOPE_S9_LEVEL: ' 72 ', SCOPE_TOP_LEVEL: '150' }), { levels: { s9: 72, top: 150 }, warnings: [] });
  assert.deepEqual(parse({ SCOPE_S9_LEVEL: '40' }).levels, { s9: 40, top: 160 }, 'only S9 set');
});

test('a bad value warns and uses that default', () => {
  for (const bad of ['0', '256', '12.5', 'high', '-3']) {
    const r = parse({ SCOPE_S9_LEVEL: bad });
    assert.deepEqual(r.levels, { s9: 100, top: 160 }, bad);
    assert.equal(r.warnings.length, 1, bad);
    assert.match(r.warnings[0], /SCOPE_S9_LEVEL/);
  }
});

test('the top must be above S9: otherwise both defaults, with a warning', () => {
  const r = parse({ SCOPE_S9_LEVEL: '120', SCOPE_TOP_LEVEL: '120' });
  assert.deepEqual(r.levels, { s9: 100, top: 160 });
  assert.match(r.warnings[0], /must be above/);
});

function snapshot(port) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`ws://127.0.0.1:${port}`);
    ws.on('message', (raw, isBinary) => {
      if (isBinary) return;
      const msg = JSON.parse(raw);
      if (msg.type === 'connected') {
        ws.close();
        resolve(msg.data);
      }
    });
    ws.on('error', reject);
  });
}

async function startServer(t, opts = {}) {
  const civ = new EventEmitter();
  civ.radioAddr = 0x94;
  const cs = new ControlServer({ civ, port: 0, heartbeatMs: 0, staticDir: path.join(__dirname, '..', 'src', 'client'), ...opts });
  const port = await cs.listen();
  t.after(() => cs.close());
  return port;
}

test('snapshot: scopeLevels default', async (t) => {
  assert.deepEqual((await snapshot(await startServer(t))).scopeLevels, { s9: 100, top: 160 });
});

test('snapshot: scopeLevels as set', async (t) => {
  assert.deepEqual((await snapshot(await startServer(t, { scopeLevels: { s9: 64, top: 140 } }))).scopeLevels, { s9: 64, top: 140 });
});
