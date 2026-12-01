// templates/released-app.md から仮の 3 製品目を作り、隔離した ignored ディレクトリでビルドして、
// 製品の追加だけでページ・ナビゲーション・About の一覧が揃うことを確かめる。本番の内容と dist/ は変更しない。
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';

const root = resolve('.');
const fixture = resolve('.verification/release-site');
rmSync(fixture, { recursive: true, force: true });
mkdirSync(fixture, { recursive: true });
for (const name of ['src', 'public', 'astro.config.mjs', 'tsconfig.json', 'package.json']) {
  cpSync(join(root, name), join(fixture, name), { recursive: true, force: true });
}
const markdown = readFileSync('templates/released-app.md', 'utf8')
  .replace(/\r\n/g, '\n') // Windows の Git が改行を CRLF にしていても同じ置換が効くように
  .replace('slug: new-product', 'slug: verification-product')
  .replace('name: New product', 'name: Verification product')
  .replace('# image:\n#   src: /images/apps/new-product-1.0.0.png\n#   alt: "New productの操作画面"\n#   width: 960\n#   height: 600',
    'image:\n  src: /images/apps/verification.svg\n  alt: "検証専用の画像"\n  width: 1200\n  height: 600');
assert.ok(markdown.includes('src: /images/apps/verification.svg'), 'テンプレートの image の書式が変わったら、このスクリプトも合わせてください');
writeFileSync(join(fixture, 'public/images/apps/verification.svg'), '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="600"><rect width="1200" height="600" fill="#dadada"/><text x="64" y="100" font-size="32" fill="#1e1e1e">Layout verification image</text></svg>');
writeFileSync(join(fixture, 'src/content/apps/verification-product.md'), markdown);
const build = spawnSync(process.execPath, [join(root, 'node_modules/astro/bin/astro.mjs'), 'build'], {
  cwd: fixture, stdio: 'inherit', env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
});
if (build.status !== 0) process.exit(build.status || 1);

const page = readFileSync(join(fixture, 'dist/verification-product/index.html'), 'utf8');
for (const expected of ['Verification product', 'Free Download (VST3)', 'Free Download (Standalone)', 'https://example.com/replace-with-release-asset-vst3.zip', 'Install', 'Parameters', '注意', '検証専用の画像']) {
  assert.ok(page.includes(expected), `製品ページに必要な内容がありません: ${expected}`);
}
const about = readFileSync(join(fixture, 'dist/index.html'), 'utf8');
assert.ok(about.includes('/halican-dsp/verification-product/'), '追加した製品が About とナビゲーションに出ていません');
console.log('テンプレートからの製品追加、製品ページ、About の一覧とナビゲーションを確認しました。');
