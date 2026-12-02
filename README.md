# Halican DSP

Halican DSP の製品紹介・配布サイトです。Astro で静的な HTML を生成し、GitHub Pages で公開します。サーバーの管理は要りません。

公開URL: <https://zawazawako.github.io/halican-dsp/>

## ページ

| URL | 内容 |
| --- | --- |
| `/` | About（ロゴ、紹介文、製品一覧） |
| `/stolon/`、`/spora/` | 製品ページ（製品フォルダごとに自動で作られる） |
| `/terms/` | 免責事項 |
| `/en/`、`/en/stolon/`、`/en/spora/`、`/en/terms/` | 英語版（日本語版と同じ構成） |
| `/404.html` | 見つからないページ（全言語を並べて表示） |
| `/favicon.svg` | ロゴと同じ式からビルド時に生成 |

公開時は各パスの前に `/halican-dsp` が付きます。ヘッダーの `JA / EN` で、今のページの別の言語版へ移動します。

## フォルダの構成

文章やリンクなどのデータは `src/content/` に、ページの形は `src/layouts/` に分けて置いています。同じ文章を 2 か所に書くことはありません。

```
src/
  content/              データ（文章・リンク・バージョン）。編集するのはほぼここだけ
    site.yaml           製品以外の文章とリンク（About、製品ページ共通の見出し、免責事項、404）
    apps/
      stolon/           1 フォルダ = 1 製品。フォルダ名が URL になる
        product.yaml    製品の文章・リンク・バージョン・色
        screenshot.png  画面写真（幅と高さは画像から自動で読む）
        glyph.svg       製品名の横の飾り
      spora/
  languages.ts          言語の一覧（先頭の言語が / に、ほかは /<言語>/ に置かれる）
  pages/
    [...path].astro     ページの一覧。ここに書いたページが全言語について作られる
    404.astro
  layouts/              ページの形（HTML と、そのページの CSS）
    SiteLayout.astro    全ページ共通の枠（head、ヘッダー、フッター）
    AboutPage.astro / ProductPage.astro / TermsPage.astro
  components/           部品（ロゴ、ヘッダー、フッター、製品の飾り、改行処理）
  lib/                  処理（データの検証、URL、改行の判定、ロゴの生成）
  styles/global.css     全ページ共通の CSS（色、書体、余白）
templates/
  new-app/              新製品のひな形フォルダ
```

## どこを編集するか

### About を編集する

| やりたいこと | 編集する所 |
| --- | --- |
| 紹介文を変える | `src/content/site.yaml` の `about:` |
| 製品の一覧 | 自動（各製品の `product.yaml` と `screenshot.png` から作られる）。並び順は `product.yaml` の `order` |
| 並び方や余白を変える | `src/layouts/AboutPage.astro`（HTML と CSS が同じファイル） |

### 製品ページを編集する

| やりたいこと | 編集する所 |
| --- | --- |
| その製品の文章、リンク、色 | `src/content/apps/<製品>/product.yaml` |
| 画面写真、飾り | 同じフォルダの `screenshot.png`、`glyph.svg` を差し替える |
| 全製品に共通の見出し（Install、注意など） | `src/content/site.yaml` の `product:` |
| 全製品に共通の形 | `src/layouts/ProductPage.astro` |

### 新しいバージョンを公開したとき

1. GitHub Releases に ZIP をアップロードします（ダウンロードボタンはリリースのファイルを直接指します）。
2. `product.yaml` の `version` を書き換えます。ダウンロード URL の `{version}` もこの値になるので、URL は書き換えなくて済みます（ファイル名の付け方を変えたときだけ URL も直します）。
3. 画面が変わったら `screenshot.png` を上書きします。
4. `main` に push すると、GitHub Actions が検証・ビルド・公開まで行います（1〜2 分）。

### 新しい製品を追加する

1. `templates/new-app/` を `src/content/apps/<slug>/` にコピーします。フォルダ名（slug）が URL になるので、半角小文字の英数字とハイフンで付けます。
2. `product.yaml` を実際の値に書き換え（`example.com` は残さない）、`screenshot.png` と `glyph.svg` を置きます。
3. ヘッダーのリンク、About の一覧、日英の製品ページは自動で増えます。

まだ公開しない製品は、`product.yaml` を `name`・`order`・`status: coming-soon` の 3 行だけにします。公開リポジトリのファイルは表示しなくても誰でも読めるので、公開前の画面写真や資料は置かないでください（置くとビルドが止まります）。

### 新しい言語を追加する

1. `src/languages.ts` に 1 行足します（言語コード、`JA` のような表記、改行のしかた）。
2. ビルドすると訳が抜けている所が示されるので、`site.yaml` と各 `product.yaml` にその言語の文章を足します。
3. `/<言語>/` の URL、言語切り替え、検索エンジン向けの言語の指定は自動で付きます。

日本語（文節）と英語（単語）以外の改行のしかたが要る言語は `src/lib/phrase.ts` に、漢字を使う言語は書体（`src/layouts/SiteLayout.astro` と `global.css`）と日本語の検出（`src/lib/schema.ts`）にも手を入れます。

## 文章の書き方

`site.yaml` と `product.yaml` の文章は、どちらも同じ書き方です。

```yaml
# 言語で違う文章は ja と en を並べる
tagline:
  ja: "ライブ演奏向け\u200b軽量\u200bデジタルクワイア"
  en: "Lightweight digital choir for live performance"
# どの言語でも同じなら 1 つだけ書く（製品名、パラメータ名、"VST3 / Standalone" など）
formats: "VST3 / Standalone"
```

次の場合はビルドが止まり、どのファイルのどの項目かが示されます。

- 日本語を含む文章を、言語に分けずに 1 つだけ書いた（英語版に日本語が出てしまうため）
- `en` に日本語が残っている、またはどれかの言語の文章がない
- 決まっていない項目がある、URL が `https://` でない、色が `#RRGGBB` でない など

決まりの全体は `src/lib/schema.ts` にあります。

## 文章の改行

日本語は文節の切れ目でだけ改行します（ビルド時に BudouX で判定。`src/lib/phrase.ts`）。英語は単語の区切りで普通に改行し、`1–8` のような範囲はダッシュの後で切りません。原稿では次の書き方ができます。

| 書き方 | 効果 |
| --- | --- |
| `(…)` | 括弧書きを 1 つのまとまりにし、収まらなければ括弧の前で改行 |
| `` `…` `` | 囲んだ部分を 1 つのまとまりにする（パスや製品名）。バッククォートは表示されない。英語でも有効 |
| `\u200b`（`"…"` で囲んだ文字列の中に書く） | BudouX が切らない位置で改行させる |

## ローカルで確認する（Windows / PowerShell）

Node.js 24 以降が必要です（検証したバージョンは `.nvmrc`）。

```powershell
npm.cmd ci
npm.cmd run dev
```

<http://127.0.0.1:4321/halican-dsp/> を開きます。macOS / Linux では `npm.cmd` を `npm` に置き換えてください。

## フィードバック

Google フォームで受け付けます。共通の URL は `site.yaml` の `feedbackUrl`、製品を選択済みにした URL は各製品の `product.yaml` の `feedbackUrl` に書きます（フッターに表示）。

## ダウンロード数

GitHub Releases がファイルごとに数えています。

```powershell
gh api repos/zawazawako/Stolon/releases --jq '.[] | .tag_name as $t | .assets[] | "\($t) \(.name) \(.download_count)"'
```

サイト以外（GitHub のリリースページなど）からのダウンロードも含まれます。

## 検証

```powershell
npm.cmd run check          # Astro / TypeScript
npm.cmd test               # データの決まり（訳の有無、URL、画面写真など）、文節改行、ロゴの生成
npm.cmd run build
npm.cmd run test:release   # templates/new-app/ から仮の製品を追加し、日英の両方に出るか（.verification/ 内で実行）
npx.cmd playwright install chromium
npm.cmd run test:browser   # 日英全ページの 320 / 768 / 1024 / 1440px の表示、リンク、言語切り替え、キーボード操作、axe（WCAG 2.1 AA）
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
