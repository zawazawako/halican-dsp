import { loadDefaultJapaneseParser } from 'budoux';
import { DEFAULT_LANG, LANGUAGES, type Lang } from '../languages.ts';

/**
 * 文章を、その言語の改行のしかた（src/languages.ts の lineBreak）に合わせた HTML にする（ビルド時に実行）。
 * 原稿で `…` と囲んだ部分（パスや製品名など）は、どの言語でも 1 つのまとまりにする。バッククォートは表示しない。
 */
export function phraseHtml(text: string, lang: Lang = DEFAULT_LANG): string {
  const lineBreak = LANGUAGES.find(({ code }) => code === lang)?.lineBreak;
  return lineBreak === 'words' ? wordsHtml(text) : phrasesHtml(text);
}

/**
 * 日本語の文を文節の切れ目でだけ改行させる（lineBreak: phrase）。
 * - BudouX で文節を判定し、切れ目に <wbr> を入れる。CSS の .phrase（word-break: keep-all）と組み合わせる。
 * - 「(…)」の括弧書きは 1 つのまとまりにし、収まらなければ括弧の前で改行させる。
 * - 原稿で `…` と囲んだ部分（パスや製品名など）も 1 つのまとまりにする。バッククォートは表示しない。
 * - BudouX が切らない所で切りたい場合は、原稿にゼロ幅スペース（U+200B）を入れる。
 */
const parser = loadDefaultJapaneseParser();

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (c) => ESCAPES[c]);

function withBreaks(text: string): string {
  return text
    .split('​')
    .map((part) => parser.parse(part).map(escapeHtml).join('<wbr>'))
    .join('<wbr>');
}

/**
 * 英語などは単語の区切りで普通に改行させる（lineBreak: words）。`…` で囲んだ部分だけ 1 つのまとまりにする。
 * 「1–8」「A1–A4」のような範囲はダッシュの後で改行されないよう、前後に WORD JOINER（U+2060）を入れる。
 */
function wordsHtml(text: string): string {
  return text
    .replaceAll('​', '')
    .replaceAll('–', '⁠–⁠')
    .split(/(`[^`]*`)/)
    .map((part, i) => (i % 2 ? `<span class="keep-together">${escapeHtml(part.slice(1, -1))}</span>` : escapeHtml(part)))
    .join('');
}

function phrasesHtml(text: string): string {
  const out: string[] = [];
  const group = /\s*\([^()]*\)|`[^`]*`/g;
  let last = 0;
  for (let match = group.exec(text); match; match = group.exec(text)) {
    out.push(withBreaks(text.slice(last, match.index)));
    const quoted = match[0].startsWith('`');
    if (!quoted && /^\s/.test(match[0])) out.push(' ');
    const inner = quoted ? match[0].slice(1, -1) : match[0].trim();
    out.push(`<span class="keep-together">${withBreaks(inner)}</span>`);
    last = match.index + match[0].length;
  }
  out.push(withBreaks(text.slice(last)));
  return out.join('');
}

/** メタタグなど HTML にできない場所向け。改行用の目印を取り除く。 */
export function plainText(text: string): string {
  return text.replaceAll('​', '').replaceAll('`', '');
}

/** {label} のような目印を値に置き換える（site.yaml の "Free Download ({label})" など）。 */
export function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (all, key: string) => values[key] ?? all);
}

/** "…[フォーム]…" を、リンクの前・リンクの文字・リンクの後に分ける（site.yaml の about.feedback）。 */
export function splitLink(text: string): [before: string, link: string, after: string] {
  const [, before = '', link = '', after = ''] = text.match(/^([^[\]]*)\[([^[\]]+)\]([^[\]]*)$/) ?? [];
  return [before, link, after];
}
