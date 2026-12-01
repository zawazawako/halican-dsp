# Halican DSP

Halican DSP の製品紹介・配布サイトです。Astro で静的な HTML を生成し、GitHub Pages で公開します。サーバーの管理は要りません。

公開URL: <https://zawazawako.github.io/halican-dsp/>

## ページ

| URL | 内容 |
| --- | --- |
| `/` | About（ロゴ、紹介文、製品一覧） |
| `/stolon/`、`/spora/` | 製品ページ（slug ごとに自動生成） |
| `/terms/` | 免責事項 |
| `/404.html` | 見つからないページ |
| `/favicon.svg` | ロゴと同じ式からビルド時に生成 |

公開時は各パスの前に `/halican-dsp` が付きます。

## ローカルで確認する（Windows / PowerShell）

Node.js 24 以降が必要です（検証したバージョンは `.nvmrc`）。

```powershell
npm.cmd ci
npm.cmd run dev
```

<http://127.0.0.1:4321/halican-dsp/> を開きます。macOS / Linux では `npm.cmd` を `npm` に置き換えてください。

## 新しいバージョンを公開したとき

1. GitHub Releases に ZIP をアップロードします（ダウンロードボタンはリリースのファイルを直接指します）。
2. `src/content/apps/<製品>.md` の `version` と `downloads` の URL を書き換えます。画面が変わったら `public/images/apps/` の画像と `image` も差し替えます。
3. `main` に push すると、GitHub Actions が検証・ビルド・公開まで行います（1〜2 分）。

## 製品を追加する

1. `templates/released-app.md` を `src/content/apps/<slug>.md` にコピーし、コメントに従ってすべて実際の値に置き換えます（`example.com` は残さない）。
2. まだ公開しない製品は `templates/app.md`（`status: coming-soon`）を使います。名前と並び順以外は書けません。
3. ヘッダーのナビゲーション、About の一覧、製品ページは自動で増えます。並び順は `order` の小さい順です。

製品の情報はすべて frontmatter に書き、本文は空にします。本文や未知の項目があるとビルドが止まります。公開リポジトリに置いたファイルは表示しなくても誰でも読めるので、未公開の資料は置かないでください。

製品名の横の飾り（Stolon の線、Spora の粒）は `src/components/ProductGlyph.astro` に slug ごとに書きます。

## 文章の改行

日本語は文節の切れ目でだけ改行します（ビルド時に BudouX で判定。`src/lib/phrase.ts`）。原稿では次の書き方ができます。

| 書き方 | 効果 |
| --- | --- |
| `(…)` | 括弧書きを 1 つのまとまりにし、収まらなければ括弧の前で改行 |
| `` `…` `` | 囲んだ部分を 1 つのまとまりにする（パスや製品名）。バッククォートは表示されない |
| `​`（frontmatter の `"…"` 内） | BudouX が切らない位置で改行させる |

## フィードバック

Google フォームで受け付けます。共通の URL は `src/config/site.ts` の `feedbackUrl`、製品を選択済みにした URL は各製品の `feedbackUrl` に書きます（フッターに表示）。

## ダウンロード数

GitHub Releases がファイルごとに数えています。

```powershell
gh api repos/zawazawako/Stolon/releases --jq '.[] | .tag_name as $t | .assets[] | "\($t) \(.name) \(.download_count)"'
```

サイト以外（GitHub のリリースページなど）からのダウンロードも含まれます。

## 検証

```powershell
npm.cmd run check          # Astro / TypeScript
npm.cmd test               # 製品データの検証、文節改行、ロゴの生成
npm.cmd run build
npm.cmd run test:release   # テンプレートから仮の製品を追加してビルドできるか（.verification/ 内で実行）
npx.cmd playwright install chromium
npm.cmd run test:browser   # 320 / 768 / 1024 / 1440px の表示、リンク、キーボード操作、axe（WCAG 2.1 AA）
```

`test:browser` の前に `build` と `test:release` が必要です。スクリーンショットは `.verification/screenshots/` に保存されます（Git 管理外）。

## GitHub Pages での公開

1. リポジトリの `Settings → Pages → Build and deployment → Source` で `GitHub Actions` を選びます（最初の 1 回だけ）。
2. `main` に push すると `Deploy to GitHub Pages` が検証とビルドを行い、成功したら公開します。プルリクエストでは検証だけを行います。

リポジトリ名を変えた場合は `astro.config.mjs` の `base` と `playwright.config.ts` の URL を合わせてください。独自ドメインにする場合は `site` も変えます。

## ライセンス

- フォント: IBM Plex Sans JP（SIL Open Font License 1.1）を `@fontsource/ibm-plex-sans-jp` で同梱
- 文節判定: BudouX（Apache License 2.0）
- サイトのソースコード自体のライセンスは未設定です。
