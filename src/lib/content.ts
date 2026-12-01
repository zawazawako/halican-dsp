import { getCollection, getEntry } from 'astro:content';
import { validatePublication } from './product-schema';

export async function getSiteContent() {
  const [products, legal] = await Promise.all([
    getCollection('apps'),
    getEntry('legal', 'disclaimer'),
  ]);
  if (!legal) throw new Error('src/content/legal/disclaimer.mdが必要です。');
  validatePublication(products, legal);
  products.sort((a, b) => a.data.order - b.data.order || a.data.slug.localeCompare(b.data.slug));
  return { products, legal };
}
