// templates/new-app/ から仮の 3 製品目を作り、隔離した ignored ディレクトリでビルドして、
// 製品フォルダを足すだけでページ・ナビゲーション・About の一覧が全言語に揃うことを確かめる。本番の内容と dist/ は変更しない。
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';

const root = resolve('.');
const fixture = resolve('.verification/release-site');
rmSync(fixture, { recursive: true, force: true });
mkdirSync(fixture, { recursive: true });
for (const name of ['src', 'astro.config.mjs', 'tsconfig.json', 'package.json']) {
  cpSync(join(root, name), join(fixture, name), { recursive: true, force: true });
}

const product = join(fixture, 'src/content/apps/verification-product');
cpSync('templates/new-app', product, { recursive: true });
const yaml = readFileSync(join(product, 'product.yaml'), 'utf8')
  .replace(/\r\n/g, '\n') // Windows の Git が改行を CRLF にしていても同じ置換が効くように
  .replace('name: New product', 'name: Verification product')
  .replace('# screenshotAlt:\n#   ja: "New productの操作画面"\n#   en: "New product user interface"',
    'screenshotAlt:\n  ja: "検証専用の画像"\n  en: "Verification-only image"');
assert.ok(yaml.includes('en: "Verification-only image"'), 'テンプレートの screenshotAlt の書式が変わったら、このスクリプトも合わせてください');
writeFileSync(join(product, 'product.yaml'), yaml);
cpSync('src/content/apps/stolon/screenshot.png', join(product, 'screenshot.png'));

const build = spawnSync(process.execPath, [join(root, 'node_modules/astro/bin/astro.mjs'), 'build'], {
  cwd: fixture, stdio: 'inherit', env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
});
if (build.status !== 0) process.exit(build.status || 1);

// 日本語版と英語版（/en/）の両方に、製品ページと About の一覧が揃うこと
const versions = [
  { dir: '', notes: '注意', alt: '検証専用の画像' },
  { dir: 'en/', notes: 'Notes', alt: 'Verification-only image' },
];
for (const { dir, notes, alt } of versions) {
  const page = readFileSync(join(fixture, `dist/${dir}verification-product/index.html`), 'utf8');
  const expected = [
    'Verification product', 'Free Download (VST3)', 'Free Download (Standalone)',
    // URL の {version} が version に置き換わること
    'https://example.com/replace-with-release-asset-v1.0.0-vst3.zip',
    'Install', 'Parameters', notes, alt, 'class="product-glyph',
  ];
  for (const text of expected) {
    assert.ok(page.includes(text), `製品ページ（/${dir}）に必要な内容がありません: ${text}`);
  }
  const about = readFileSync(join(fixture, `dist/${dir}index.html`), 'utf8');
  assert.ok(about.includes(`/halican-dsp/${dir}verification-product/`), `追加した製品が About（/${dir}）とナビゲーションに出ていません`);
}
console.log('テンプレートからの製品追加、日英の製品ページ、About の一覧とナビゲーションを確認しました。');
