/**
 * サイトの言語。先頭の言語がトップ（/）に置かれ、ほかの言語は /<code>/ の下に置かれる。
 * 言語を足すときはここに 1 行足す。content/ の文章にその言語の訳が揃うまで、ビルドは止まって足りない所を示す。
 *
 * - label: ヘッダーの言語切り替えに出す表記
 * - ogLocale: リンクのプレビュー（OGP）向けの言語と地域
 * - lineBreak: 改行のしかた。phrase = 日本語の文節の切れ目で改行、words = 単語の区切りで改行（src/lib/phrase.ts）
 *
 * 日本語の文字を書けるのは ja だけにしてある（訳し忘れを見つけるため。src/lib/schema.ts）。
 * 中国語のように漢字を使う言語を足すときは、その決まりと書体も見直す。
 */
export const LANGUAGES = [
  { code: 'ja', label: 'JA', ogLocale: 'ja_JP', lineBreak: 'phrase' },
  { code: 'en', label: 'EN', ogLocale: 'en_US', lineBreak: 'words' },
] as const;

export type Lang = (typeof LANGUAGES)[number]['code'];

/** トップ（/）に置く言語。 */
export const DEFAULT_LANG: Lang = LANGUAGES[0].code;
