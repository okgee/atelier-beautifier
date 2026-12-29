// Core guarantees of Atelier, expressed as tests. Zero dependencies: node --test test/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyze } from '../src/design.js';
import { render } from '../src/render.js';
import { compileEdit, applyEdit, diffSpecs, getPath } from '../src/edit.js';
import { readFileSync } from 'node:fs';

const samples = JSON.parse(readFileSync(new URL('../samples.json', import.meta.url), 'utf8'));
const xianxia = samples.xianxia;
const cyberpunk = samples.cyberpunk;

test('analyze: every genre yields a complete, renderable DesignSpec', () => {
  for (const [key, work] of Object.entries(samples)) {
    const spec = analyze(work);
    for (const field of ['title', 'genre', 'palette', 'fonts', 'layout', 'stats', 'statsValue']) {
      assert.ok(spec[field] !== undefined, `${key}: missing ${field}`);
    }
    const html = render(spec);
    assert.ok(html.length > 1000 && html.includes('<html'), `${key}: render produced no document`);
  }
});

test('analyze: genre detection is explicit, not defaulted', () => {
  assert.equal(analyze(xianxia).genre, 'xianxia');
  assert.equal(analyze(cyberpunk).genre, 'cyberpunk');
  assert.notEqual(analyze(xianxia).layout, analyze(cyberpunk).layout, 'different genres must pick different layouts');
});

test('edits: each of the 8 client instructions touches exactly one spec path', () => {
  const EDITS = ['把状态栏改成顶部横排', '标题换成衬线体', '把灵力调到 20', '标题改成「剑与雾」', '去掉颗粒纹理', '紧凑一点', '圆角大一点', '把主角改成「顾青」'];
  const spec = analyze(xianxia);
  const touched = [];
  for (const text of EDITS) {
    const before = JSON.parse(JSON.stringify(spec));
    const e = compileEdit(spec, text);
    assert.ok(e, `instruction not understood: ${text}`);
    assert.ok(e.why, `missing rationale for: ${text}`);
    applyEdit(spec, e.patch);
    const changed = diffSpecs(before, spec).map((d) => d.path);
    assert.equal(changed.length, 1, `"${text}" touched ${changed.length} paths: ${changed.join(', ')}`);
    touched.push(changed[0]);
  }
  // The acceptance doc promises these exact paths.
  assert.deepEqual(touched, ['layout', 'fonts.display', 'statsValue.qi', 'title', 'texture.grain', 'density', 'radius', 'protagonist']);
});

test('undo: inverse patch restores the spec byte-for-byte', () => {
  const spec = analyze(xianxia);
  const snapshot = JSON.stringify(spec);
  const e = compileEdit(spec, '把灵力调到 20');
  const inv = applyEdit(spec, e.patch);
  assert.notEqual(JSON.stringify(spec), snapshot, 'edit must change something');
  applyEdit(spec, inv);
  assert.equal(JSON.stringify(spec), snapshot, 'undo must restore exactly');
});

test('unknown instruction returns null instead of guessing', () => {
  const spec = analyze(xianxia);
  assert.equal(compileEdit(spec, '把整个界面改成巴洛克风格并加一只猫'), null);
});

test('render is a pure function of spec (same spec → same HTML)', () => {
  const a = render(analyze(cyberpunk));
  const b = render(analyze(cyberpunk));
  assert.equal(a, b);
});

test('getPath resolves nested paths and returns undefined for missing ones', () => {
  const spec = analyze(xianxia);
  assert.equal(typeof getPath(spec, 'palette.bg'), 'string');
  assert.equal(getPath(spec, 'does.not.exist'), undefined);
});

test('addStat requires an explicit stat context — "加一只猫" must not create a stat', () => {
  const spec = analyze(xianxia);
  assert.equal(compileEdit(spec, '加一只猫'), null, 'a quantifier phrase is not a stat');
  assert.equal(compileEdit(spec, '加个猫'), null);
  const ok = compileEdit(spec, '添加状态「心情」');
  assert.ok(ok, 'explicit 添加状态 must work');
  assert.ok(Object.keys(ok.patch).some((k) => k.startsWith('statsValue.')));
});

test('addStat keys are deterministic and idempotent', () => {
  const a = compileEdit(analyze(xianxia), '添加状态「心情」');
  const b = compileEdit(analyze(xianxia), '添加状态「心情」');
  assert.deepEqual(Object.keys(a.patch), Object.keys(b.patch), 'same instruction → same key');
  const spec = analyze(xianxia);
  applyEdit(spec, a.patch);
  const again = compileEdit(spec, '添加状态「心情」');
  assert.notEqual(Object.keys(again.patch)[1], Object.keys(a.patch)[1], 'adding same label twice must not collide');
});

test('analyze is deterministic: same work → identical spec (no Math.random)', () => {
  assert.deepEqual(analyze(cyberpunk), analyze(cyberpunk));
});
