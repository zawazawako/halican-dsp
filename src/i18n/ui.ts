/**
 * サイト共通の文章（日本語版 / 英語版）。製品ごとの文章は src/content/apps/*.md、免責事項は src/content/legal/ に書く。
 * 英語版は日本語版と同じ項目をすべて持つ（en が ja と同じ形でないと型チェックで止まる）。
 * 日本語は文節の切れ目でだけ改行される。改行位置の調整方法は README の「文章の改行」を参照。
 */
export const LOCALES = ['ja', 'en'] as const;
export type Locale = (typeof LOCALES)[number];

/** ヘッダーの言語切り替えに出す表記。 */
export const LOCALE_LABELS: Record<Locale, string> = { ja: 'JA', en: 'EN' };
/** OGP の og:locale。 */
export const OG_LOCALES: Record<Locale, string> = { ja: 'ja_JP', en: 'en_US' };

const ja = {
  /** 検索結果やリンクのプレビューに出る説明文。 */
  description: 'ライブ演奏に最適化されたElectronica向けソフトウェア。全製品ダウンロード無料/オープンソース。',
  /** About のロゴの下に並ぶ行。 */
  aboutLines: [
    'Halican DSPでは、ライブ演奏に最適化されたElectronica向けソフトウェアを開発しています',
    '全製品ダウンロード無料/オープンソース (現在Windowsのみ対応)',
  ],
  /** About の最後の行。link の部分がフィードバックのフォームへのリンクになる。 */
  feedbackLine: { before: 'フィードバック・不具合報告は', link: 'フォーム', after: 'にお寄せください' },
  comingSoon: '公開準備中',
  /** 製品ページ Install の最後の行。 */
  readme: '詳細はZIPに同梱のREADME.mdをご確認ください',
  /** 製品ページの「注意」の見出し。Install / Parameters は日英共通。 */
  notes: '注意',
  terms: '免責事項',
  termsPending: 'ソフトウェアの配布開始時に、利用上の注意と免責事項を掲載します。',
  skipLink: '本文へ移動',
  mainNav: 'メインナビゲーション',
  footerNav: 'フッター',
  notFound: {
    title: 'ページが見つかりません',
    text: 'URLが変更されたか、ページが存在しない可能性があります。',
    back: 'トップへ戻る',
  },
};

const en: typeof ja = {
  description: 'Software for electronica, optimized for live performance. All products free to download / open source.',
  aboutLines: [
    'Halican DSP develops software for electronica, optimized for live performance',
    'All products free to download / open source (currently Windows only)',
  ],
  feedbackLine: { before: 'Send feedback and bug reports via the ', link: 'form', after: '' },
  comingSoon: 'Coming soon',
  readme: 'See README.md in the ZIP for details',
  notes: 'Notes',
  terms: 'Disclaimer',
  termsPending: 'Terms of use and a disclaimer will be posted when distribution starts.',
  skipLink: 'Skip to content',
  mainNav: 'Main',
  footerNav: 'Footer',
  notFound: {
    title: 'Page not found',
    text: 'The URL may have changed, or the page may not exist.',
    back: 'Back to top',
  },
};

export const ui: Record<Locale, typeof ja> = { ja, en };
