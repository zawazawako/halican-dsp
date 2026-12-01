import { test } from 'node:test';
import assert from 'node:assert/strict';
import { phraseHtml, plainText } from '../src/lib/phrase.ts';
import { roseTrace, logoSvgDocument } from '../src/lib/logo.ts';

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
  const { segments, head } = roseTrace('hero');
  const widths = segments.map((s) => s.width);
  assert.equal(Math.max(...widths), widths[0]);
  assert.ok(Math.min(...widths) < widths[0] / 4);
  assert.ok(segments[0].opacity < 0.1);
  assert.equal(segments.at(-1)?.opacity, 1);
  assert.deepEqual([head.x, head.y], [59, 32]);
  assert.match(logoSvgDocument('icon'), /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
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
