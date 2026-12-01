import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { productSchema, legalSchema } from './lib/product-schema';

const apps = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/apps' }),
  schema: productSchema,
});
const legal = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/legal' }),
  schema: legalSchema,
});

export const collections = { apps, legal };
