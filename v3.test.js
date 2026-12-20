const assert = require('node:assert/strict');
const test = require('node:test');
const {derive} = require('./v3.js');

test('v3 normative vectors', async () => {
  for (const [length, expected] of [
    [16, 'Yj4XXEzjEQrNT4q!'],
    [20, 'Yj4XXEzjEQrNT4qUnXK!'],
    [24, 'Yj4XXEzjEQrNT4qUnXKXvJJ!']
  ]) {
    assert.equal(await derive('test master v3', 'example.com', length), expected);
  }
});

test('site IDs and lengths change output; invalid inputs fail', async () => {
  assert.notEqual(await derive('test master v3', 'example.com', 24),
    await derive('test master v3', 'example.comv2', 24));
  await assert.rejects(derive('', 'example.com'));
  await assert.rejects(derive('test master v3', 'example.com', 17));
});
