import { z } from 'astro/zod';

const text = z.string().trim().min(1);
const httpsUrl = z.url().refine((value) => value.startsWith('https://'), 'https:// の公開URLを指定してください');
const hexColor = z.string().regex(/^#[0-9A-Fa-f]{6}$/, '色は #RRGGBB で指定してください');

/** ひらがな・カタカナ・漢字・和文の記号（、。〜 など）・全角英数。 */
const JAPANESE = /[　-ヿ㐀-䶿一-鿿！-｠]/;

/** 日本語版と英語版で同じ文字列（製品名、バージョン、ボタンの形式名など）。 */
const shared = text.refine((value) => !JAPANESE.test(value), '日英共通の項目なので日本語は使えません');

/**
 * ページに出す文章。日英で同じなら文字列のまま書き、違うなら { ja: …, en: … } で書く。
 * 日本語を含む文字列をそのまま書くと英語版にも日本語が出てしまうので、エラーにする。
 * 読み込んだ後は、どちらの書き方でも { ja, en } の形に揃う。
 */
const copy = z.union([text, z.strictObject({ ja: text, en: text })])
  .superRefine((value, ctx) => {
    if (typeof value === 'string' && JAPANESE.test(value)) {
      ctx.addIssue({ code: 'custom', message: `日本語の文章は { ja: …, en: … } の形で英訳も書いてください: ${value}` });
    } else if (typeof value !== 'string' && JAPANESE.test(value.en)) {
      ctx.addIssue({ code: 'custom', message: `en に日本語が残っています: ${value.en}` });
    }
  })
  .transform((value) => (typeof value === 'string' ? { ja: value, en: value } : value));

/** 固定ページやビルド生成物と URL が衝突する slug（en は英語版の置き場所）。 */
export const RESERVED_SLUGS = ['index', 'en', 'terms', '404', 'images', 'favicon.svg', '_astro'];

const identity = {
  slug: z.string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slugは半角英数字とハイフンで指定してください')
    .refine((slug) => !RESERVED_SLUGS.includes(slug), 'このslugは固定ページと重なるため使えません'),
  name: shared,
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
  tagline: copy,
  version: shared,
  platform: copy,
  formats: copy,
  /** 製品ページ冒頭の色面。onField は色面上の補足文字、buttonText はボタン文字、glyph は製品名横の飾り。 */
  theme: z.strictObject({ field: hexColor, onField: hexColor, buttonText: hexColor, glyph: hexColor }),
  image: z.strictObject({
    src: z.string().regex(/^\/images\/[a-zA-Z0-9/._-]+\.(png|jpe?g|webp|avif|svg)$/),
    alt: copy,
    width: z.number().int().positive(),
    height: z.number().int().positive(),
  }).optional(),
  /** label はボタンの「Free Download (…)」の括弧内。 */
  downloads: z.array(z.strictObject({ label: shared, url: httpsUrl })).min(1),
  demo: z.strictObject({ label: shared, url: httpsUrl }).optional(),
  sourceUrl: httpsUrl,
  /** 製品が選択済みになる Google フォームの URL。未設定ならサイト共通のフォームを使う。 */
  feedbackUrl: httpsUrl.optional(),
  install: z.array(z.strictObject({ label: copy, text: copy })).min(1),
  parameters: z.array(z.strictObject({
    title: copy.optional(),
    items: z.array(z.strictObject({ name: copy, description: copy })).min(1),
  })).min(1),
  notes: z.array(copy).default([]),
});

export const productSchema = z.discriminatedUnion('status', [comingSoon, released]);
export type Product = z.infer<typeof productSchema>;
export type ReleasedProduct = Extract<Product, { status: 'released' }>;

export const legalSchema = z.strictObject({
  ready: z.boolean(),
  summary: z.string().trim(),
});

type LegalEntry = { data: z.infer<typeof legalSchema>; body?: string };

/** legal は日本語版と英語版の免責事項（src/content/legal/disclaimer-ja.md / disclaimer-en.md）。 */
export function validatePublication(
  products: { data: Product; body?: string }[],
  legal: { ja: LegalEntry; en: LegalEntry },
): void {
  const versions = [['日本語版', legal.ja], ['英語版', legal.en]] as const;
  const slugs = new Set<string>();
  for (const product of products) {
    const { slug, status } = product.data;
    if (slugs.has(slug)) throw new Error(`製品slugが重複しています: ${slug}`);
    slugs.add(slug);
    if (product.body?.trim()) {
      throw new Error(`${slug}: 製品の情報はfrontmatterに書き、本文は空にしてください。未公開資料は公開リポジトリに置かないでください。`);
    }
    for (const [language, entry] of versions) {
      if (status === 'released' && (!entry.data.ready || !entry.data.summary || !entry.body?.trim())) {
        throw new Error(`${slug}: 公開前に共通免責（${language}）のsummary・本文を確定し、ready: trueにしてください。`);
      }
    }
  }
  for (const [language, entry] of versions) {
    if (!entry.data.ready && (entry.body?.trim() || entry.data.summary)) {
      throw new Error(`免責（${language}）がready: falseの間はsummaryと本文を空にしてください。`);
    }
    if (entry.data.ready && (!entry.data.summary || !entry.body?.trim())) {
      throw new Error(`免責（${language}）がready: trueの場合はsummaryと本文が必要です。`);
    }
  }
  if (legal.ja.data.ready !== legal.en.data.ready) {
    throw new Error('免責の ready は日本語版と英語版で揃えてください。');
  }
}
