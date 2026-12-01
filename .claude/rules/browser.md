---
paths:
  - "src/browser/**"
---

# ブラウザの入口(`src/browser`)

`src/browser/main.ts` は、CLI が作るスクリプトの中身になる。エディタのページで動き、計画を受け、エディタを操作する adapter を作り、usecase を呼び、結果を残す。業務の決まりも DOM の操作も持たない。

- export するのは `run(plan)` だけ。バンドルがこれを計画付きで呼ぶ(`src/adapters/esbuild/script-bundler.ts`)。
- 結果は `globalThis.lookerStudioAutomationReport` に置く。スクリプトを流した側(人、または検証)がそこから読む。実行中は `undefined`。
- 人が読む文(コンソールへの出力)を作るのはここ。
- Node の API を使わない。ここから import するものは、すべてブラウザで動くこと。
