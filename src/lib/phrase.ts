import { loadDefaultJapaneseParser } from 'budoux';

/**
 * 日本語の文を文節の切れ目でだけ改行させる HTML に変換する（ビルド時に実行）。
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

export function phraseHtml(text: string): string {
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
