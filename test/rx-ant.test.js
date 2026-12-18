'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { CivDriver } = require('../src/civ');
const { ControlServer } = require('../src/server/ws-server');

test('MK2 RX-ANT read is bare 12, writes carry selector and switch, and TX blocks changes', async () => {
  const port = new EventEmitter();
  const writes = [];
  let reply;
  port.write = (bytes, done) => {
    writes.push(bytes.toString('hex'));
    done();
    setImmediate(() => port.emit('data', Buffer.from('fefee0b6' + reply + 'fd', 'hex')));
  };
  const civ = new CivDriver({ path: 'stub', radioAddr: 0xb6, transport: port });
  await civ.open();
  await assert.rejects(civ.setRxAnt(true), /requires/);
  assert.equal(writes.length, 0);
  reply = '1900b6';
  await civ.identifyModel();
  const server = new ControlServer({ civ, port: 0 });
  const request = async (type, on) => {
    let result;
    await server._handleMessage({ send: (raw) => { result = JSON.parse(raw); } },
      Buffer.from(JSON.stringify({ id: 'rx', type, on })));
    return result;
  };
  reply = '120001';
  assert.deepEqual((await request('getRxAnt')).data, { on: true });
  assert.equal(writes.at(-1), 'fefeb6e012fd');
  reply = 'fb';
  for (const on of [false, true]) {
    assert.equal((await request('setRxAnt', on)).ok, true);
    assert.equal(writes.at(-1), 'fefeb6e012000' + Number(on) + 'fd');
  }
  const count = writes.length;
  assert.equal((await request('setRxAnt', 'false')).ok, false);
  server.state.ptt = true;
  assert.equal((await request('setRxAnt', false)).ok, false);
  assert.equal(writes.length, count);
  for (reply of ['fa', '120002', '120101', '1200', '12000101']) await assert.rejects(civ.getRxAnt());
  reply = '120000';
  assert.equal(await civ.getRxAnt(), false);
});
