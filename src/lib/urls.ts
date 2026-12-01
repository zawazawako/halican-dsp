/** サイト内の論理パスをGitHub Pagesのbase付きURLに変換する。 */
export function localUrl(path = ''): string {
  return `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path.replace(/^\/+/, '')}`;
}

export function productUrl(slug: string): string {
  return localUrl(`${slug}/`);
}

/** リンク表示用のサービス名（例: github.com → GitHub）。 */
export function serviceName(url: string): string {
  const host = new URL(url).hostname.replace(/^www\./, '');
  if (host === 'github.com') return 'GitHub';
  if (host === 'youtube.com' || host === 'youtu.be') return 'YouTube';
  return host;
}
