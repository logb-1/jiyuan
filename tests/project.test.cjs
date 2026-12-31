const test = require('node:test');
const assert = require('node:assert/strict');

global.window = globalThis;
require('../rules.js');
require('../catalog.js');
require('../assets/art.js');
require('../share.js');
const { BlessingRules: rules, Catalog: catalog, Art: art, Share: share } = globalThis;
const example = require('../example.json');

test('the example matches the default card and survives the legacy envelope', () => {
  assert.deepEqual(example, rules.DEFAULTS);
  const data = {pageType: 224, content: JSON.stringify({slides: [example]})};
  assert.deepEqual(rules.normalize(rules.unwrapOriginal({data})), example);
  assert.throws(() => rules.unwrapOriginal({...data, pageType: 225}));
});

test('each illustration has a matching preset and every scene accepts every message', () => {
  assert.ok(art.paper.startsWith('data:image/webp;base64,'));
  for (const [theme, [name, , effect, group, label, finale]] of Object.entries(catalog.themes)) {
    assert.ok(art[theme]?.startsWith('data:image/webp;base64,'), name);
    assert.ok(catalog.words.some(w => w.label === label && w.group === group), name);
    if (group !== 2) assert.notEqual(finale, 'heart');
    for (const w of catalog.words) {
      const card = {...example, ...w.copy, theme, effect, finale};
      assert.deepEqual(rules.validate(card), [], name + ' / ' + w.label);
      assert.deepEqual(rules.normalize(card), card);
    }
  }
});

test('editor limits, graphemes and disallowed media URLs', () => {
  assert.equal(rules.units('👨‍👩‍👧‍👦'), 1);
  for (const wishes of [[], ['福'.repeat(13)], Array(25).fill('福')]) {
    assert.ok(rules.validate({...example, wishes}).some(e => e.field === 'wishes'));
  }
  assert.equal(rules.musicUrl('javascript:alert(1)'), '');
  assert.equal(rules.photoFields({bgImage: 'file:///photo.jpg'}).bgImage, '');
});

test('both current and plain share payloads preserve Chinese text', async () => {
  const card = {...example, to: '小满', from: '队友 ⚽'};
  assert.deepEqual(await share.decodeShare(await share.encodeShare(card)), card);
  const plain = 'j' + Buffer.from(JSON.stringify(card)).toString('base64url');
  assert.deepEqual(await share.decodeShare(plain), card);
});

