import { test } from 'node:test';
import assert from 'node:assert/strict';
import { productSchema, validatePublication } from '../src/lib/product-schema.ts';

const pending = { slug: 'test', name: 'Test', order: 10, status: 'coming-soon' };
const release = {
  ...pending,
  status: 'released',
  tagline: 'Test tagline',
  version: '1.0.0',
  platform: 'Windows 10 / 11 (64bit)',
  formats: 'VST3 / Standalone',
  theme: { field: '#24575E', onField: '#C9DCDD', buttonText: '#0F2E33', glyph: '#9CCBD0' },
  downloads: [{ label: 'VST3', url: 'https://example.com/test.zip' }],
  sourceUrl: 'https://example.com/source',
  install: [{ label: 'VST3', text: 'Copy the bundle' }],
  parameters: [{ items: [{ name: 'Gain', description: 'Level' }] }],
};
const pendingLegal = { data: { ready: false, summary: '' }, body: '' };
const readyLegal = { data: { ready: true, summary: 'Summary' }, body: 'Terms' };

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

test('slugs stay URL-safe and never shadow fixed pages', () => {
  assert.equal(productSchema.safeParse({ ...release, slug: '../other' }).success, false);
  for (const slug of ['terms', '404', 'images', 'index']) {
    assert.equal(productSchema.safeParse({ ...release, slug }).success, false, slug);
  }
});

test('release is blocked until the common disclaimer is ready', () => {
  const data = productSchema.parse(release);
  assert.throws(() => validatePublication([{ data, body: '' }], pendingLegal), /共通免責/);
  assert.throws(() => validatePublication([{ data, body: 'hidden text' }], readyLegal), /本文は空/);
  assert.doesNotThrow(() => validatePublication([{ data, body: '' }], readyLegal));
});

test('duplicate routes and unfinished legal text fail validation', () => {
  const entry = { data: productSchema.parse(pending), body: '' };
  assert.throws(() => validatePublication([entry, entry], pendingLegal), /重複/);
  assert.throws(() => validatePublication([entry], { ...pendingLegal, body: 'Draft' }), /空/);
});
