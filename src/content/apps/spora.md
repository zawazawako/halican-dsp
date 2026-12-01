---
slug: spora
name: Spora
order: 20
status: released
tagline:
  ja: "ライブ演奏向け\u200b軽量\u200bグラニュラー\u200bエフェクター"
  en: "Lightweight granular effector for live performance"
version: "0.1.0"
platform: "Windows 10 / 11 (64bit)"
formats: "VST3 / Standalone"
theme:
  field: "#4A5530"
  onField: "#D8DBC9"
  buttonText: "#262C18"
  glyph: "#C9D1A4"
image:
  src: /images/apps/spora-0.1.0.png
  alt:
    ja: "Sporaの操作画面"
    en: "Spora user interface"
  width: 922
  height: 651
downloads:
  - label: VST3
    url: https://github.com/zawazawako/Spora/releases/download/v0.1.0/Spora-v0.1.0-beta-Windows-VST3.zip
  - label: Standalone
    url: https://github.com/zawazawako/Spora/releases/download/v0.1.0/Spora-v0.1.0-beta-Windows-Standalone.zip
sourceUrl: https://github.com/zawazawako/Spora
feedbackUrl: https://docs.google.com/forms/d/e/1FAIpQLSfhOcP0IO6PPU4fmzBTTb4KZ-jhyDesUCyRpYgOBNsip5eBaw/viewform?usp=pp_url&entry.1516736025=Spora
install:
  - label: VST3
    text:
      ja: 'Spora.vst3 を `C:\Program Files\Common Files\VST3` にコピー'
      en: 'Copy Spora.vst3 to `C:\Program Files\Common Files\VST3`'
  - label: Standalone
    text:
      ja: "Spora.exe を起動"
      en: "Run Spora.exe"
parameters:
  - title:
      ja: 共通
      en: Common
    items:
      - name: CLOCK
        description:
          ja: "グレイン間隔の設定 (SYNCでDAWのBPMに同期可能)"
          en: "Grain spacing (SYNC locks it to the DAW tempo)"
      - name: INTERVAL / CHANCE
        description:
          ja: "グレインの音程の設定"
          en: "Grain pitch"
      - name: FREEZE
        description:
          ja: "直前のエフェクト音をループ・保持 (EASYで1スロット、ADVANCEDで3スロット)"
          en: "Loops and holds the latest effect output (1 slot in EASY, 3 slots in ADVANCED)"
  - title: EASY
    items:
      - name: CLOUD
        description:
          ja: "グレインの残響感の設定 (BLURとHAZEを同時に調整)"
          en: "Grain reverberance (moves BLUR and HAZE together)"
      - name: CHARACTER
        description:
          ja: "グレインの音色の設定 (AGEとFEEDを同時に調整)"
          en: "Grain timbre (moves AGE and FEED together)"
  - title: ADVANCED
    items:
      - name: BLUR / HAZE
        description:
          ja: "グレインの残響感の設定"
          en: "Grain reverberance"
      - name: AGE / FEED
        description:
          ja: "グレインの音色の設定"
          en: "Grain timbre"
      - name: RELEASE
        description:
          ja: "入力を切った後にグレインを残す長さ"
          en: "How long grains remain after the input stops"
      - name: DECAY
        description:
          ja: "グレインの減衰の速さ"
          en: "How fast grains decay"
notes:
  - ja: "ベータ版のため、予期しない動作をする場合があります"
    en: "Beta version; it may behave unexpectedly"
  - ja: "Standalone版は実行時に `Microsoft Defender SmartScreen による`警告が出る場合があります"
    en: "The Standalone version may show a `Microsoft Defender SmartScreen` warning when run"
---
