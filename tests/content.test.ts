import { test } from 'node:test';
import assert from 'node:assert/strict';
import { productSchema, siteSchema, validatePublication, type SiteData } from '../src/lib/schema.ts';

const pending = { name: 'Test', order: 10, status: 'coming-soon' };
const release = {
  ...pending,
  status: 'released',
  tagline: { ja: 'テスト用の説明', en: 'Test tagline' },
  version: '1.0.0',
  platform: 'Windows 10 / 11 (64bit)',
  formats: 'VST3 / Standalone',
  theme: { field: '#24575E', onField: '#C9DCDD', buttonText: '#0F2E33', glyph: '#9CCBD0' },
  screenshotAlt: { ja: 'テストの操作画面', en: 'Test user interface' },
  downloads: [{ label: 'VST3', url: 'https://example.com/v{version}/test-v{version}.zip' }],
  sourceUrl: 'https://example.com/source',
  install: [{ label: 'VST3', text: 'Copy the bundle' }],
  parameters: [{ items: [{ name: 'Gain', description: { ja: '音量', en: 'Level' } }] }],
};

const site = {
  name: 'Halican DSP',
  feedbackUrl: 'https://example.com/form',
  description: { ja: '説明', en: 'Description' },
  layout: { skipLink: { ja: '本文へ移動', en: 'Skip' }, mainNav: 'Main', footerNav: 'Footer', about: 'About', feedback: 'Feedback', terms: { ja: '免責事項', en: 'Disclaimer' } },
  about: { lines: [{ ja: '紹介', en: 'Intro' }], feedback: { ja: '報告は[フォーム]へ', en: 'Use the [form]' }, products: 'Products' },
  product: { download: 'Free Download ({label})', demo: 'Demo ({label})', source: 'Source code ({service})', install: 'Install', readme: 'README', parameters: 'Parameters', notes: { ja: '注意', en: 'Notes' }, comingSoon: 'Coming soon' },
  terms: { ready: true, pending: 'Pending', summary: { ja: '要約', en: 'Summary' }, sections: [{ heading: 'Heading', text: { ja: '本文', en: 'Body' } }] },
  notFound: { title: 'Not found', text: 'Missing', back: 'Back' },
};
const readySite: SiteData = siteSchema.parse(site);
const pendingSite: SiteData = siteSchema.parse({ ...site, terms: { ready: false, pending: 'Pending' } });

test('pre-release data cannot carry descriptions', () => {
  assert.ok(productSchema.safeParse(pending).success);
  assert.equal(productSchema.safeParse({ ...pending, tagline: 'not public' }).success, false);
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
  assert.equal(productSchema.safeParse({ ...release, slug: 'test' }).success, false, 'slug はフォルダ名から決まるので書けない');
});

test('download URLs take the version from the version field', () => {
  const parsed = productSchema.parse(release);
  assert.ok(parsed.status === 'released');
  assert.equal(parsed.downloads[0].url, 'https://example.com/v1.0.0/test-v1.0.0.zip');
});

test('every Japanese text needs a translation for every language', () => {
  const parsed = productSchema.parse(release);
  assert.ok(parsed.status === 'released');
  // どの言語でも同じ文字列は、全言語に同じ値が入る
  assert.deepEqual(parsed.formats, { ja: 'VST3 / Standalone', en: 'VST3 / Standalone' });
  assert.deepEqual(parsed.tagline, { ja: 'テスト用の説明', en: 'Test tagline' });

  const untranslated = productSchema.safeParse({ ...release, tagline: 'ライブ演奏向け軽量' });
  assert.equal(untranslated.success, false);
  assert.match(JSON.stringify(untranslated.error?.issues), /言語ごとに/);
  const missing = productSchema.safeParse({ ...release, tagline: { ja: 'テスト' } });
  assert.match(JSON.stringify(missing.error?.issues), /en の文章がありません/);
  assert.equal(productSchema.safeParse({ ...release, tagline: { ja: 'テスト', en: 'テスト' } }).success, false);
  assert.equal(productSchema.safeParse({ ...release, tagline: { ja: 'テスト', en: 'Test', de: 'Test' } }).success, false);
  assert.equal(productSchema.safeParse({ ...release, notes: ['ベータ版です'] }).success, false);
  assert.equal(productSchema.safeParse({ ...release, version: '1.0.0（ベータ）' }).success, false);
  assert.equal(siteSchema.safeParse({ ...site, about: { ...site.about, products: '製品' } }).success, false);
});

test('the feedback line marks exactly one link with brackets', () => {
  assert.ok(siteSchema.safeParse(site).success);
  assert.equal(siteSchema.safeParse({ ...site, about: { ...site.about, feedback: { ja: '報告はフォームへ', en: 'Use the [form]' } } }).success, false);
  assert.equal(siteSchema.safeParse({ ...site, about: { ...site.about, feedback: { ja: '[報告]は[フォーム]へ', en: 'Use the [form]' } } }).success, false);
});

test('folder names stay URL-safe and never shadow fixed pages or languages', () => {
  const data = productSchema.parse(release);
  assert.doesNotThrow(() => validatePublication([{ slug: 'test', data, screenshot: {} }], readySite));
  for (const slug of ['../other', 'Test', 'terms', '404', 'index', 'en', 'ja', '_astro']) {
    assert.throws(() => validatePublication([{ slug, data, screenshot: {} }], readySite), /フォルダ名/, slug);
  }
});

test('release is blocked until the disclaimer is ready, and the terms text follows ready', () => {
  const data = productSchema.parse(release);
  assert.throws(() => validatePublication([{ slug: 'test', data, screenshot: {} }], pendingSite), /terms/);
  assert.doesNotThrow(() => validatePublication([{ slug: 'test', data: productSchema.parse(pending) }], pendingSite));
  assert.equal(siteSchema.safeParse({ ...site, terms: { ...site.terms, summary: undefined } }).success, false);
  assert.equal(siteSchema.safeParse({ ...site, terms: { ...site.terms, ready: false } }).success, false);
});

test('screenshots go with their description, and never with unreleased products', () => {
  const data = productSchema.parse(release);
  assert.throws(() => validatePublication([{ slug: 'test', data }], readySite), /screenshot/);
  const { screenshotAlt: _, ...withoutAlt } = release;
  assert.throws(() => validatePublication([{ slug: 'test', data: productSchema.parse(withoutAlt), screenshot: {} }], readySite), /screenshot/);
  assert.throws(() => validatePublication([{ slug: 'test', data: productSchema.parse(pending), screenshot: {} }], readySite), /公開前/);
});
