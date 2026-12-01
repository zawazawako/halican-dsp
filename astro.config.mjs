import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://zawazawako.github.io',
  base: '/halican-dsp',
  trailingSlash: 'always',
  output: 'static',
  devToolbar: { enabled: false },
});
