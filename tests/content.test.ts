import { test } from 'node:test';
import assert from 'node:assert/strict';
import { productSchema, validatePublication } from '../src/lib/product-schema.ts';

const pending = { slug: 'test', name: 'Test', order: 10, status: 'coming-soon' };
const release = {
  ...pending,
  status: 'released',
  tagline: { ja: 'テスト用の説明', en: 'Test tagline' },
  version: '1.0.0',
  platform: 'Windows 10 / 11 (64bit)',
  formats: 'VST3 / Standalone',
  theme: { field: '#24575E', onField: '#C9DCDD', buttonText: '#0F2E33', glyph: '#9CCBD0' },
  downloads: [{ label: 'VST3', url: 'https://example.com/test.zip' }],
  sourceUrl: 'https://example.com/source',
  install: [{ label: 'VST3', text: 'Copy the bundle' }],
  parameters: [{ items: [{ name: 'Gain', description: { ja: '音量', en: 'Level' } }] }],
};
const bothLanguages = (entry: { data: { ready: boolean; summary: string }; body: string }) => ({ ja: entry, en: entry });
const pendingLegal = bothLanguages({ data: { ready: false, summary: '' }, body: '' });
const readyLegal = bothLanguages({ data: { ready: true, summary: 'Summary' }, body: 'Terms' });

test('pre-release data cannot carry descriptions or private links', () => {
  assert.ok(productSchema.safeParse(pending).success);
  assert.equal(productSchema.safeParse({ ...pending, tagline: 'not public' }).success, false);
  assert.throws(() => validatePublication([{ data: productSchema.parse(pending), body: 'not public' }], pendingLegal), /本文は空/);
});

test('release requires every published field and safe URLs', () => {
  assert.ok(productSchema.safeParse(release).success);
  for (const key of ['tagline', 'version', 'platform', 'formats', 'theme', 'downloads', 'sourceUrl', 'install', 'parameters']) {
    const incomplete: Record<string, unknown> = { ...release };
    delete incomplete[key];
    assert.equal(productSchema.safeParse(incomplete).success, false, key);
  }
  assert.equal(productSchema.safeParse({ ...release, downloads: [] }).success, false);
  assert.equal(productSchema.safeParse({ ...release, sourceUrl: 'javascript:alert(1)' }).success, false);
  assert.equal(productSchema.safeParse({ ...release, sourceUrl: 'http://example.com/source' }).success, false);
  assert.equal(productSchema.safeParse({ ...release, demo: { label: 'YouTube', url: 'javascript:alert(1)' } }).success, false);
  assert.equal(productSchema.safeParse({ ...release, theme: { ...release.theme, field: 'teal' } }).success, false);
  assert.equal(productSchema.safeParse({ ...release, unknownField: 'x' }).success, false);
});

test('every Japanese text needs an English translation', () => {
  const parsed = productSchema.parse(release);
  assert.ok(parsed.status === 'released');
  // 日英共通の文字列は { ja, en } の両方に同じ値が入る
  assert.deepEqual(parsed.formats, { ja: 'VST3 / Standalone', en: 'VST3 / Standalone' });
  assert.deepEqual(parsed.tagline, { ja: 'テスト用の説明', en: 'Test tagline' });

  const untranslated = productSchema.safeParse({ ...release, tagline: 'ライブ演奏向け軽量' });
  assert.equal(untranslated.success, false);
  assert.match(JSON.stringify(untranslated.error?.issues), /英訳/);
  assert.equal(productSchema.safeParse({ ...release, tagline: { ja: 'テスト', en: 'テスト' } }).success, false);
  assert.equal(productSchema.safeParse({ ...release, tagline: { ja: 'テスト' } }).success, false);
  assert.equal(productSchema.safeParse({ ...release, notes: ['ベータ版です'] }).success, false);
  assert.equal(productSchema.safeParse({ ...release, version: '1.0.0（ベータ）' }).success, false);
});

test('slugs stay URL-safe and never shadow fixed pages', () => {
  assert.equal(productSchema.safeParse({ ...release, slug: '../other' }).success, false);
  for (const slug of ['terms', '404', 'images', 'index', 'en']) {
    assert.equal(productSchema.safeParse({ ...release, slug }).success, false, slug);
  }
});

test('release is blocked until the common disclaimer is ready in both languages', () => {
  const data = productSchema.parse(release);
  assert.throws(() => validatePublication([{ data, body: '' }], pendingLegal), /共通免責/);
  assert.throws(() => validatePublication([{ data, body: 'hidden text' }], readyLegal), /本文は空/);
  assert.doesNotThrow(() => validatePublication([{ data, body: '' }], readyLegal));
  assert.throws(() => validatePublication([{ data, body: '' }], { ja: readyLegal.ja, en: pendingLegal.en }), /英語版/);
});

test('duplicate routes and unfinished legal text fail validation', () => {
  const entry = { data: productSchema.parse(pending), body: '' };
  assert.throws(() => validatePublication([entry, entry], pendingLegal), /重複/);
  assert.throws(() => validatePublication([entry], bothLanguages({ ...pendingLegal.ja, body: 'Draft' })), /空/);
  assert.throws(() => validatePublication([entry], { ja: readyLegal.ja, en: pendingLegal.en }), /揃えて/);
});
