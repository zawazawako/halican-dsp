import { z } from 'astro/zod';

const text = z.string().trim().min(1);
const httpsUrl = z.url().refine((value) => value.startsWith('https://'), 'https:// の公開URLを指定してください');
const hexColor = z.string().regex(/^#[0-9A-Fa-f]{6}$/, '色は #RRGGBB で指定してください');

/** 固定ページやビルド生成物と URL が衝突する slug。 */
export const RESERVED_SLUGS = ['index', 'terms', '404', 'images', 'favicon.svg', '_astro'];

const identity = {
  slug: z.string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slugは半角英数字とハイフンで指定してください')
    .refine((slug) => !RESERVED_SLUGS.includes(slug), 'このslugは固定ページと重なるため使えません'),
  name: text,
  order: z.number().int().nonnegative(),
};

const comingSoon = z.strictObject({
  ...identity,
  status: z.literal('coming-soon'),
});

const released = z.strictObject({
  ...identity,
  status: z.literal('released'),
  /** 製品名の下の 1 行。改行させたい所に ​ を入れられる。 */
  tagline: text,
  version: text,
  platform: text,
  formats: text,
  /** 製品ページ冒頭の色面。onField は色面上の補足文字、buttonText はボタン文字、glyph は製品名横の飾り。 */
  theme: z.strictObject({ field: hexColor, onField: hexColor, buttonText: hexColor, glyph: hexColor }),
  image: z.strictObject({
    src: z.string().regex(/^\/images\/[a-zA-Z0-9/._-]+\.(png|jpe?g|webp|avif|svg)$/),
    alt: text,
    width: z.number().int().positive(),
    height: z.number().int().positive(),
  }).optional(),
  downloads: z.array(z.strictObject({ label: text, url: httpsUrl })).min(1),
  demo: z.strictObject({ label: text, url: httpsUrl }).optional(),
  sourceUrl: httpsUrl,
  /** 製品が選択済みになる Google フォームの URL。未設定ならサイト共通のフォームを使う。 */
  feedbackUrl: httpsUrl.optional(),
  install: z.array(z.strictObject({ label: text, text: text })).min(1),
  parameters: z.array(z.strictObject({
    title: text.optional(),
    items: z.array(z.strictObject({ name: text, description: text })).min(1),
  })).min(1),
  notes: z.array(text).default([]),
});

export const productSchema = z.discriminatedUnion('status', [comingSoon, released]);
export type Product = z.infer<typeof productSchema>;
export type ReleasedProduct = Extract<Product, { status: 'released' }>;

export const legalSchema = z.strictObject({
  ready: z.boolean(),
  summary: z.string().trim(),
});

export function validatePublication(
  products: { data: Product; body?: string }[],
  legal: { data: z.infer<typeof legalSchema>; body?: string },
): void {
  const slugs = new Set<string>();
  for (const product of products) {
    const { slug, status } = product.data;
    if (slugs.has(slug)) throw new Error(`製品slugが重複しています: ${slug}`);
    slugs.add(slug);
    if (product.body?.trim()) {
      throw new Error(`${slug}: 製品の情報はfrontmatterに書き、本文は空にしてください。未公開資料は公開リポジトリに置かないでください。`);
    }
    if (status === 'released' && (!legal.data.ready || !legal.data.summary || !legal.body?.trim())) {
      throw new Error(`${slug}: 公開前に共通免責のsummary・本文を確定し、ready: trueにしてください。`);
    }
  }
  if (!legal.data.ready && (legal.body?.trim() || legal.data.summary)) {
    throw new Error('免責がready: falseの間はsummaryと本文を空にしてください。');
  }
  if (legal.data.ready && (!legal.data.summary || !legal.body?.trim())) {
    throw new Error('免責がready: trueの場合はsummaryと本文が必要です。');
  }
}
