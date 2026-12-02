import { getCollection, getEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { validatePublication, type ProductData, type SiteData } from './schema';

// 製品フォルダの画面写真と飾りは、ファイル名で見つける（product.yaml に書かなくてよい）
const screenshots = import.meta.glob<ImageMetadata>('/src/content/apps/*/screenshot.png', { eager: true, import: 'default' });
const glyphs = import.meta.glob<string>('/src/content/apps/*/glyph.svg', { eager: true, query: '?raw', import: 'default' });

export type Product = ProductData & {
  /** フォルダ名。URL になる。 */
  slug: string;
  /** 同じフォルダの screenshot.png。幅と高さは画像から読む。 */
  screenshot?: ImageMetadata;
  /** 同じフォルダの glyph.svg（製品名の横の飾り）。 */
  glyph?: string;
};
export type ReleasedProduct = Extract<Product, { status: 'released' }>;

/** content/ のデータをすべて読み、全体の整合を確かめてから返す。製品は order の小さい順。 */
export async function getSiteContent(): Promise<{ site: SiteData; products: Product[] }> {
  const [siteEntry, entries] = await Promise.all([getEntry('site', 'site'), getCollection('apps')]);
  if (!siteEntry) throw new Error('src/content/site.yaml がありません。');
  const products: Product[] = entries.map(({ id, data }) => ({
    ...data,
    slug: id,
    screenshot: screenshots[`/src/content/apps/${id}/screenshot.png`],
    glyph: glyphs[`/src/content/apps/${id}/glyph.svg`],
  }));
  validatePublication(products.map((product) => ({ slug: product.slug, data: product, screenshot: product.screenshot })), siteEntry.data);
  products.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
  return { site: siteEntry.data, products };
}
