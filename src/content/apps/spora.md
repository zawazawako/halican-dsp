---
slug: spora
name: Spora
order: 20
status: released
tagline: "ライブ演奏向け\u200b軽量\u200bグラニュラー\u200bエフェクター"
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
  alt: "Sporaの操作画面"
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
    text: 'Spora.vst3 を `C:\Program Files\Common Files\VST3` にコピー'
  - label: Standalone
    text: "Spora.exe を起動"
parameters:
  - title: 共通
    items:
      - name: CLOCK
        description: "グレイン間隔の設定 (SYNCでDAWのBPMに同期可能)"
      - name: INTERVAL / CHANCE
        description: "グレインの音程の設定"
      - name: FREEZE
        description: "直前のエフェクト音をループ・保持 (EASYで1スロット、ADVANCEDで3スロット)"
  - title: EASY
    items:
      - name: CLOUD
        description: "グレインの残響感の設定 (BLURとHAZEを同時に調整)"
      - name: CHARACTER
        description: "グレインの音色の設定 (AGEとFEEDを同時に調整)"
  - title: ADVANCED
    items:
      - name: BLUR / HAZE
        description: "グレインの残響感の設定"
      - name: AGE / FEED
        description: "グレインの音色の設定"
      - name: RELEASE
        description: "入力を切った後にグレインを残す長さ"
      - name: DECAY
        description: "グレインの減衰の速さ"
notes:
  - "ベータ版のため、予期しない動作をする場合があります"
  - "Standalone版は実行時に `Microsoft Defender SmartScreen による`警告が出る場合があります"
---
