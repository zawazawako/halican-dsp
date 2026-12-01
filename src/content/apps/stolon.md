---
slug: stolon
name: Stolon
order: 10
status: released
tagline:
  ja: "ライブ演奏向け\u200b軽量\u200bデジタルクワイア"
  en: "Lightweight digital choir for live performance"
version: "0.7.0"
platform: "Windows 10 / 11 (64bit)"
formats: "VST3 / Standalone"
theme:
  field: "#24575E"
  onField: "#C9DCDD"
  buttonText: "#0F2E33"
  glyph: "#9CCBD0"
image:
  src: /images/apps/stolon-0.7.0.png
  alt:
    ja: "Stolonの操作画面"
    en: "Stolon user interface"
  width: 962
  height: 589
downloads:
  - label: VST3
    url: https://github.com/zawazawako/Stolon/releases/download/v0.7.0/Stolon-v0.7.0-beta-Windows-VST3.zip
  - label: Standalone
    url: https://github.com/zawazawako/Stolon/releases/download/v0.7.0/Stolon-v0.7.0-beta-Windows-Standalone.zip
demo:
  label: YouTube
  url: https://youtu.be/ppXFUsPrM2E
sourceUrl: https://github.com/zawazawako/Stolon
feedbackUrl: https://docs.google.com/forms/d/e/1FAIpQLSfhOcP0IO6PPU4fmzBTTb4KZ-jhyDesUCyRpYgOBNsip5eBaw/viewform?usp=pp_url&entry.1516736025=Stolon
install:
  - label: VST3
    text:
      ja: 'Stolon.vst3 を `C:\Program Files\Common Files\VST3` にコピー'
      en: 'Copy Stolon.vst3 to `C:\Program Files\Common Files\VST3`'
  - label: Standalone
    text:
      ja: "Stolon.exe を起動"
      en: "Run Stolon.exe"
parameters:
  - items:
      - name: Voices
        description:
          ja: "ハーモニーの最大声数 (1〜8)"
          en: "Maximum number of harmony voices (1–8)"
      - name: Glide
        description:
          ja: "ポルタメントの強さ (None / Weak / Strong)"
          en: "Portamento strength (None / Weak / Strong)"
      - name: Character
        description:
          ja: "音色の調整 (Warm / Bright / Vowel / Digital)"
          en: "Timbre (Warm / Bright / Vowel / Digital)"
      - name: Dry/Wet
        description:
          ja: "原音とハーモニーの比率"
          en: "Balance of dry input and harmony"
      - name: Input (Standalone)
        description:
          ja: "入力ソースの選択"
          en: "Input source"
notes:
  - ja: "対応入力音域: A1〜A4 (110〜880 Hz)"
    en: "Supported input range: A1–A4 (110–880 Hz)"
  - ja: "ベータ版のため、予期しない動作をする場合があります"
    en: "Beta version; it may behave unexpectedly"
  - ja: "Standalone版は実行時に `Microsoft Defender SmartScreen による`警告が出る場合があります"
    en: "The Standalone version may show a `Microsoft Defender SmartScreen` warning when run"
---
