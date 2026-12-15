# ストア画像（15 言語）の作り方

`docs/store/play/<言語コード>/screenshots/*.png`（1080×1920・5 枚）と `feature-graphic.png`（1024×500）を作るスクリプトです。
techgymjp/play-publisher の「Upload store listing」がこの置き場所を読みます。

1. `npm run build:app` で `www/` を作り、`python3 -m http.server 8766 --directory www` で配信する
2. `node scripts/store/shots15.js <RAW> ja en es pt de fr it ko zh-TW id ru vi tr th ar` でゲーム画面を撮る（言語ごとに 5 場面）
3. `node scripts/store/compose15.js <RAW> docs/store/play [titles.json]` でキャプション付きの画像とフィーチャーグラフィックを作る
   - キャプションは `caps.json`（1 枚に 1 文）
   - フィーチャーグラフィックのタイトルは、`titles.json`（`{"ja-JP": "…", "en-US": "…"}`）があればそれを、なければゲーム内のタイトルを使う
