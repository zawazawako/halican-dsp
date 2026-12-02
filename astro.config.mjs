import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://zawazawako.github.io',
  base: '/halican-dsp',
  trailingSlash: 'always',
  output: 'static',
  devToolbar: { enabled: false },
  // 各ファイルの <style> をそのファイルだけに効かせる方式。:where() を使い、CSS の優先度を上げない
  scopedStyleStrategy: 'where',
});
