import { getCollection, getEntry } from 'astro:content';
import { validatePublication } from './product-schema';

export async function getSiteContent() {
  const [products, ja, en] = await Promise.all([
    getCollection('apps'),
    getEntry('legal', 'disclaimer-ja'),
    getEntry('legal', 'disclaimer-en'),
  ]);
  if (!ja || !en) throw new Error('src/content/legal/ に disclaimer-ja.md と disclaimer-en.md が必要です。');
  const legal = { ja, en };
  validatePublication(products, legal);
  products.sort((a, b) => a.data.order - b.data.order || a.data.slug.localeCompare(b.data.slug));
  return { products, legal };
}
