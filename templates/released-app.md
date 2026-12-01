---
# src/content/appsへコピーする前に、すべて実際の公開情報に置き換えてください（example.com は残さない）。
# 本文（下の --- の後ろ）は空のままにします。製品の情報はすべてここに書きます。
#
# ページに出る文章は、日英で同じなら文字列のまま、違うなら ja: と en: の両方を書きます。
# 日本語の文章を ja / en に分けずに書くと、英語版に日本語が出てしまうのでビルドが止まります。
slug: new-product
name: New product
order: 30
status: released
# 製品名の下の1行。日本語は改行させたい位置に \u200b（ゼロ幅スペース）を入れられます。
tagline:
  ja: "ライブ演奏向け\u200b軽量\u200b〇〇"
  en: "Lightweight ... for live performance"
version: "1.0.0"
platform: "Windows 10 / 11 (64bit)"
formats: "VST3 / Standalone"
# 冒頭の色面。field=背景、onField=色面上の補足文字、buttonText=ボタン文字、glyph=製品名横の飾り。
theme:
  field: "#3D3D3D"
  onField: "#DADADA"
  buttonText: "#1E1E1E"
  glyph: "#BDBDBD"
# 実画面のスクリーンショットを public/images/apps/ に置いてから有効にする。width/height は実画像の寸法。
# image:
#   src: /images/apps/new-product-1.0.0.png
#   alt:
#     ja: "New productの操作画面"
#     en: "New product user interface"
#   width: 960
#   height: 600
# label はボタンの「Free Download (…)」の括弧内（日英共通）。
downloads:
  - label: VST3
    url: https://example.com/replace-with-release-asset-vst3.zip
  - label: Standalone
    url: https://example.com/replace-with-release-asset-standalone.zip
# demo:
#   label: YouTube
#   url: https://example.com/replace-with-demo
sourceUrl: https://example.com/replace-with-source
# feedbackUrl: 製品欄を選択済みにした Google フォームの URL（省略時はサイト共通のフォーム）
install:
  - label: VST3
    text:
      ja: 'New product.vst3 を `C:\Program Files\Common Files\VST3` にコピー'
      en: 'Copy New product.vst3 to `C:\Program Files\Common Files\VST3`'
  - label: Standalone
    text:
      ja: "New product.exe を起動"
      en: "Run New product.exe"
parameters:
  - items:
      - name: Parameter
        description:
          ja: "パラメータの役割を短く"
          en: "What the parameter does, briefly"
notes:
  - ja: "ベータ版のため、予期しない動作をする場合があります"
    en: "Beta version; it may behave unexpectedly"
  - ja: "Standalone版は実行時に `Microsoft Defender SmartScreen による`警告が出る場合があります"
    en: "The Standalone version may show a `Microsoft Defender SmartScreen` warning when run"
---
