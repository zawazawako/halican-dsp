import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { productSchema, siteSchema } from './lib/schema';

// サイト全体の文章とリンク（content/site.yaml）
const site = defineCollection({
  loader: glob({ pattern: 'site.yaml', base: './src/content' }),
  schema: siteSchema,
});

// 製品。フォルダ 1 つが 1 製品で、フォルダ名が URL（slug）になる（content/apps/<slug>/product.yaml）
const apps = defineCollection({
  loader: glob({ pattern: '*/product.yaml', base: './src/content/apps', generateId: ({ entry }) => entry.split('/')[0] }),
  schema: productSchema,
});

export const collections = { site, apps };
