---
paths:
  - "src/cli/**"
---

# 入口(`src/cli`)

入口は、引数と環境変数を受け、実物を作り、usecase を呼び、結果を出力する。業務の決まりは持たない。

## 役割

- 引数と環境変数を読むのは入口だけ。環境変数は Zod で確かめて変換し、要る値だけを adapter の `Config` や usecase の `input` に渡す。使う変数は `.env.example` に足す。
- adapter を作るのも入口だけ。工場関数で作り、usecase に `deps` として渡す。
- usecase は `{ deps, input }` で呼ぶ。入力は、呼ぶ前にここで確かめる。
- 人が読む文を作るのは入口。usecase の `failure.kind` を `switch` で文にし、`default` は書かない。失敗の種類が増えるとコンパイルが止まるようにするため。
- 終了コード、標準出力、標準エラーはここで扱う。

## コマンド

- citty を使う。`index.ts` がサブコマンドを登録し、選ばれたものだけを動的 import で読む。`runMain` を呼ぶのは `index.ts` だけ。
- 1 つのコマンドに 1 ファイル。`defineCommand` の結果を default export する。
- コマンドをまとめるときは、サブディレクトリの `index.ts` で同じ形を繰り返す。
- コマンドの間で共有する補助(実物の組み立て、失敗の文)は `src/cli/_helpers/` に置く。
