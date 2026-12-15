import test from 'node:test';
import assert from 'node:assert/strict';
import { RECIPES, build, aligned, lengthOf, sample } from '../src/recipes.js';

const example = (k) => Object.fromEntries(RECIPES[k].fields.map(([id, , ph]) => [id, ph]));

for (const k of ['producto', 'promo', 'tips']) {
  test(`${k}: one scene per phrase, every scene has a format`, () => {
    const p = build(k, example(k));
    assert.ok(aligned(p), `${p.board.length} scenes`);
    assert.ok(p.board.every((s) => s.show));
    assert.ok(p.times.length === p.board.length);
    assert.ok(lengthOf(p) >= 10 && lengthOf(p) <= 60, `${lengthOf(p)} s`);
    assert.ok(p.score);
  });
}

test('a period inside a field does not split the scene', () => {
  const p = build('promo', { ...example('promo'), donde: 'Av. Hidalgo 210. Centro' });
  assert.ok(aligned(p));
});

test('producto with a photo uses the foto format on the photo scene', () => {
  const p = build('producto', example('producto'), { photo: {} });
  assert.equal(p.board[p.photoAt].show, 'foto');
});

test('viral sample is aligned and cites its source', () => {
  const p = sample({ cuenta: '@x' });
  assert.ok(aligned(p));
  assert.ok(p.refs[0].doi);
  assert.match(p.cta, /@x/);
});
