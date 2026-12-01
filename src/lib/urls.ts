import type { Locale } from '../i18n/ui';

/** サイト内の論理パスをGitHub Pagesのbase付きURLに変換する（画像などのファイル用）。 */
export function localUrl(path = ''): string {
  return `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path.replace(/^\/+/, '')}`;
}

/**
 * ページの URL。日本語版はそのまま、英語版は /en/ の下に置く。
 * path は言語を含まないパス（'' は About、'stolon/'、'terms/' など）。
 */
export function pageUrl(path: string, locale: Locale): string {
  const clean = path.replace(/^\/+/, '');
  return localUrl(locale === 'ja' ? clean : `en/${clean}`);
}

export function productUrl(slug: string, locale: Locale): string {
  return pageUrl(`${slug}/`, locale);
}

/** リンク表示用のサービス名（例: github.com → GitHub）。 */
export function serviceName(url: string): string {
  const host = new URL(url).hostname.replace(/^www\./, '');
  if (host === 'github.com') return 'GitHub';
  if (host === 'youtube.com' || host === 'youtu.be') return 'YouTube';
  return host;
}
