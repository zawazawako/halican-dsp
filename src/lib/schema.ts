/**
 * content/ に書くデータの決まり。決まりに合わないとビルドが止まり、どこが違うかを示す。
 * - content/site.yaml → siteSchema
 * - content/apps/<製品>/product.yaml → productSchema
 */
import { z } from 'astro/zod';
import { LANGUAGES, type Lang } from '../languages.ts';

const CODES: Lang[] = LANGUAGES.map(({ code }) => code);

/** 言語ごとの文章。読み込んだ後はすべての文章がこの形になる。 */
export type Texts = Record<Lang, string>;

/** ひらがな・カタカナ・漢字・和文の記号（、。〜 など）・全角英数。 */
const JAPANESE = /[　-ヿ㐀-䶿一-鿿！-｠]/;

const nonEmpty = z.string().trim().min(1);
const httpsUrl = z.url().refine((value) => value.startsWith('https://'), 'https:// の公開URLを指定してください');
const hexColor = z.string().regex(/^#[0-9A-Fa-f]{6}$/, '色は #RRGGBB で指定してください');

/** どの言語でも同じ文字列（製品名、バージョン、ボタンの形式名など）。 */
const plain = nonEmpty.refine((value) => !JAPANESE.test(value), 'どの言語でも同じ項目なので日本語は使えません');

/**
 * ページに出す文章。言語で違うなら ja: / en: のように全言語ぶん並べ、どの言語でも同じなら文字列 1 つで書く。
 * 日本語を含む文字列を 1 つだけ書くと、他の言語のページにも日本語が出てしまうのでエラーにする。
 */
export const text = z.union([z.string(), z.record(z.string(), z.string())]).transform((value, ctx): Texts => {
  const fail = (message: string) => {
    ctx.addIssue({ code: 'custom', message });
    return z.NEVER;
  };
  if (typeof value === 'string') {
    if (!value.trim()) return fail('空の文章は書けません');
    if (JAPANESE.test(value)) return fail(`日本語の文章は ${CODES.join(' / ')} の言語ごとに書いてください: ${value}`);
    return Object.fromEntries(CODES.map((code) => [code, value.trim()])) as Texts;
  }
  const missing = CODES.filter((code) => !value[code]?.trim());
  if (missing.length) return fail(`${missing.join(', ')} の文章がありません`);
  const unknown = Object.keys(value).filter((key) => !CODES.includes(key as Lang));
  if (unknown.length) return fail(`${unknown.join(', ')} は src/languages.ts にない言語です`);
  const untranslated = CODES.filter((code) => code !== 'ja' && JAPANESE.test(value[code]));
  if (untranslated.length) return fail(`${untranslated.join(', ')} に日本語が残っています`);
  return Object.fromEntries(CODES.map((code) => [code, value[code].trim()])) as Texts;
});

/* ---------- 製品（content/apps/<製品>/product.yaml） ---------- */

const order = z.number().int().nonnegative();

const comingSoon = z.strictObject({
  name: plain,
  order,
  status: z.literal('coming-soon'),
});

const released = z.strictObject({
  name: plain,
  order,
  status: z.literal('released'),
  /** 製品名の下の 1 行。 */
  tagline: text,
  version: plain,
  platform: text,
  formats: text,
  /** 製品ページ冒頭の色面。onField は色面上の補足文字、buttonText はボタン文字、glyph は製品名横の飾り。 */
  theme: z.strictObject({ field: hexColor, onField: hexColor, buttonText: hexColor, glyph: hexColor }),
  /** 画面写真（同じフォルダの screenshot.png）の説明。 */
  screenshotAlt: text.optional(),
  /** label はボタンの「Free Download (…)」の括弧内。url の {version} は version に置き換わる。 */
  downloads: z.array(z.strictObject({ label: plain, url: httpsUrl })).min(1),
  demo: z.strictObject({ label: plain, url: httpsUrl }).optional(),
  sourceUrl: httpsUrl,
  /** 製品が選択済みになる Google フォームの URL。未設定ならサイト共通のフォームを使う。 */
  feedbackUrl: httpsUrl.optional(),
  install: z.array(z.strictObject({ label: text, text })).min(1),
  parameters: z.array(z.strictObject({
    title: text.optional(),
    items: z.array(z.strictObject({ name: text, description: text })).min(1),
  })).min(1),
  notes: z.array(text).default([]),
});

export const productSchema = z.discriminatedUnion('status', [comingSoon, released]).transform((product) =>
  product.status === 'released'
    ? { ...product, downloads: product.downloads.map((d) => ({ ...d, url: d.url.replaceAll('{version}', product.version) })) }
    : product,
);

export type ProductData = z.infer<typeof productSchema>;

/* ---------- サイト全体（content/site.yaml） ---------- */

/** [ ] で囲んだ 1 か所がリンクになる文章。 */
const linkedText = text.refine(
  (texts) => Object.values(texts).every((value) => /^[^[\]]*\[[^[\]]+\][^[\]]*$/.test(value)),
  'リンクにする部分を [ ] で 1 か所だけ囲んでください',
);

export const siteSchema = z.strictObject({
  name: plain,
  feedbackUrl: httpsUrl,
  description: text,
  layout: z.strictObject({
    skipLink: text,
    mainNav: text,
    footerNav: text,
    about: text,
    feedback: text,
    terms: text,
  }),
  about: z.strictObject({
    lines: z.array(text).min(1),
    feedback: linkedText,
    products: text,
  }),
  product: z.strictObject({
    download: text,
    demo: text,
    source: text,
    install: text,
    readme: text,
    parameters: text,
    notes: text,
    comingSoon: text,
  }),
  terms: z.strictObject({
    ready: z.boolean(),
    pending: text,
    summary: text.optional(),
    sections: z.array(z.strictObject({ heading: text, text })).default([]),
  }).refine(
    (terms) => (terms.ready ? Boolean(terms.summary) && terms.sections.length > 0 : !terms.summary && terms.sections.length === 0),
    'ready: true のときは summary と sections を書き、ready: false の間はどちらも書かないでください',
  ),
  notFound: z.strictObject({ title: text, text, back: text }),
});

export type SiteData = z.infer<typeof siteSchema>;

/* ---------- 全体の整合 ---------- */

/** 製品フォルダの名前（URL になる）に使えないもの。固定ページ・言語の置き場所・ビルド生成物と重なる。 */
export const RESERVED_SLUGS = [...CODES, 'index', 'terms', '404', 'favicon.svg', '_astro'];

/** slug はフォルダ名。screenshot は同じフォルダに screenshot.png があるときだけ入る。 */
export function validatePublication(products: { slug: string; data: ProductData; screenshot?: unknown }[], site: SiteData): void {
  for (const { slug, data, screenshot } of products) {
    const where = `src/content/apps/${slug}`;
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      throw new Error(`${where}: フォルダ名は URL になるので、半角小文字の英数字とハイフンにしてください`);
    }
    if (RESERVED_SLUGS.includes(slug)) {
      throw new Error(`${where}: このフォルダ名は固定のページや言語の置き場所と URL が重なるため使えません`);
    }
    if (data.status === 'coming-soon') {
      if (screenshot) throw new Error(`${where}: 公開前の製品に画面写真を置かないでください（公開リポジトリのファイルは誰でも読めます）`);
      continue;
    }
    if (!site.terms.ready) {
      throw new Error(`${where}: 製品を公開する前に、site.yaml の terms を確定して ready: true にしてください`);
    }
    if (Boolean(screenshot) !== Boolean(data.screenshotAlt)) {
      throw new Error(`${where}: screenshot.png と product.yaml の screenshotAlt は両方そろえてください`);
    }
  }
}
