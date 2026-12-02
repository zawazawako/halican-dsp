import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fill, phraseHtml, plainText, splitLink } from '../src/lib/phrase.ts';
import { LOGO_VARIANTS, logoInnerSvg, logoSvgDocument, roseTrace, traceWidth } from '../src/lib/logo.ts';

test('phrases get break opportunities and parentheses stay together', () => {
  const html = phraseHtml('グレイン間隔の設定 (SYNCでDAWのBPMに同期可能)');
  assert.match(html, /<wbr>/);
  assert.match(html, / <span class="keep-together">\(SYNC.*同期可能\)<\/span>$/);
});

test('backtick-quoted text stays together and the backticks are not shown', () => {
  const html = phraseHtml('Stolon.vst3 を `C:\\Program Files\\Common Files\\VST3` にコピー');
  assert.match(html, / <span class="keep-together">C:\\Program Files\\Common Files\\VST3<\/span> /);
  assert.doesNotMatch(html, /`/);
  assert.equal(plainText('a `b` c'), 'a b c');
});

test('zero-width spaces become manual break points and disappear from plain text', () => {
  assert.equal(phraseHtml('ライブ演奏向け​軽量'), 'ライブ演奏向け<wbr>軽量');
  assert.equal(plainText('ライブ演奏向け​軽量'), 'ライブ演奏向け軽量');
});

test('copy is HTML-escaped', () => {
  assert.equal(phraseHtml('<script>'), '&lt;script&gt;');
});

test('logo trace is thick at the petal tips, thin through the centre, and ends at the beam head', () => {
  const { shades, head } = roseTrace('hero');
  assert.ok(Math.abs(traceWidth('hero', 0) - LOGO_VARIANTS.hero.widthMax) < 1e-9);
  assert.ok(Math.abs(traceWidth('hero', Math.PI / 10) - LOGO_VARIANTS.hero.widthMin) < 1e-9);
  assert.ok(shades[0].opacity < 0.1);
  assert.equal(shades.at(-1)?.opacity, 1);
  assert.deepEqual([head.x, head.y], [59, 32]);
  assert.match(logoSvgDocument('icon'), /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
});

test('logo trace is one filled shape shaded by an opaque mask, so its joints never show as dots', () => {
  for (const variant of ['hero', 'small'] as const) {
    const svg = logoInnerSvg(variant);
    // 半透明の線を重ねると継ぎ目が濃い点になる。透明度の指定は使わず、濃さはマスクの灰色で付ける
    assert.doesNotMatch(svg, /opacity/);
    assert.equal(svg.match(/fill="currentColor" mask="url\(#halican-logo-\w+\)"/g)?.length, 1);
    // マスクの帯は描き始めから順に濃くなる（後の帯が前の帯を上書きする）
    const opacities = roseTrace(variant).shades.map((s) => s.opacity);
    assert.deepEqual(opacities, [...opacities].sort((a, b) => a - b));
  }
  // ファビコンは濃淡なしなのでマスクも使わない
  assert.doesNotMatch(logoInnerSvg('icon'), /mask/);
});

test('English copy wraps between words and keeps only backtick-quoted text together', () => {
  assert.equal(
    phraseHtml('Copy Stolon.vst3 to `C:\Program Files\Common Files\VST3`', 'en'),
    'Copy Stolon.vst3 to <span class="keep-together">C:\Program Files\Common Files\VST3</span>',
  );
  assert.equal(phraseHtml('Grain spacing (SYNC locks it to the DAW tempo)', 'en'), 'Grain spacing (SYNC locks it to the DAW tempo)');
  assert.equal(phraseHtml('a <b>', 'en'), 'a &lt;b&gt;');
  assert.equal(phraseHtml('voices (1–8)', 'en'), 'voices (1⁠–⁠8)');
});

test('labels fill in their values, and the feedback line splits around its link', () => {
  assert.equal(fill('Free Download ({label})', { label: 'VST3' }), 'Free Download (VST3)');
  assert.equal(fill('Source code ({service})', {}), 'Source code ({service})');
  assert.deepEqual(splitLink('フィードバック・不具合報告は[フォーム]にお寄せください'), ['フィードバック・不具合報告は', 'フォーム', 'にお寄せください']);
  assert.deepEqual(splitLink('Send feedback and bug reports via the [form]'), ['Send feedback and bug reports via the ', 'form', '']);
});
