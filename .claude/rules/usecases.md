---
paths:
  - "src/usecases/**"
---

# usecases

usecase は 1 つの目的を達成する。domain の決まりと外部機能の呼び出しを組み合わせ、順序と分岐を決め、結果を型で返す。入口が入力を確かめてから呼ぶ。

## ファイルと名前

- 1 ファイルに export する関数を 1 つだけ置く。場所は `src/usecases/<もの>/<動詞>.ts`、名前は動詞 + もの(`report/build.ts` なら `buildReport`)。ものが増えても、ファイルを平らに並べない。
- usecase から別の usecase を呼ばない。共有する手順は `_helpers/` に置く。1 つのディレクトリだけで使うなら `<もの>/_helpers/`、複数で使うなら `src/usecases/_helpers/`。
- `type Args` と `type Result` は export せず、export する関数より上に書く。

## 引数と依存

- 引数は 1 つのオブジェクト `{ deps, input }` にし、要らない部分は省く。`deps` は外部機能、`input` は何をするか。
- `deps` の型は `src/ports` の port にする。`src/adapters`・`src/cli`・`src/browser` は import しない(lint が止める)。環境変数も読まない。
- `input` の形はその usecase の中で決める。操作に依らない概念、型、制限は `src/domain` に置き、ここから使う。

## 結果と失敗

- 戻り値は `({ ok: true } & Value) | { ok: false; failure: { kind } }` にする。型は `src/usecases/_helpers/result.ts` に 1 つだけ置き、別の結果の型を作らない。
- 呼ぶ側が扱う失敗はすべて `failure.kind` で返し、`Result` に並べる。それらを例外で投げない。
- 外部機能の例外を catch するのは、人が対処する必要があるときに、失敗として返す場合だけ。
- 人に見せる文言は返さない。`failure.kind` を文にするのは入口。
- 決まり(形式、上限、状態)は `src/domain` の関数を呼び、usecase の中に書かない。
