import { DEFAULT_LANG, type Lang } from '../languages.ts';

/** サイト内のパスを GitHub Pages の base 付き URL にする。 */
export function localUrl(path = ''): string {
  return `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path.replace(/^\/+/, '')}`;
}

/**
 * 言語を含まないページのパス（'' は About、'stolon/'、'terms/' など）を、その言語の版のパスにする。
 * 先頭の言語（src/languages.ts）はそのまま、ほかの言語は /<code>/ の下に置く。
 */
export function langPath(path: string, lang: Lang): string {
  const clean = path.replace(/^\/+/, '');
  return lang === DEFAULT_LANG ? clean : `${lang}/${clean}`;
}

/** ページの URL（base 付き）。 */
export function pageUrl(path: string, lang: Lang): string {
  return localUrl(langPath(path, lang));
}

/** リンク表示用のサービス名（例: github.com → GitHub）。 */
export function serviceName(url: string): string {
  const host = new URL(url).hostname.replace(/^www\./, '');
  if (host === 'github.com') return 'GitHub';
  if (host === 'youtube.com' || host === 'youtu.be') return 'YouTube';
  return host;
}
