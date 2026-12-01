---
paths:
  - "**/*.test.ts"
  - "src/tests/**"
  - "vitest.config.ts"
---

# テスト

## 何をテストするか

- 自分たちのロジックだけをテストする。`src/domain` の決まり、変換、usecase が行う確認と分岐。
- ライブラリを呼ぶだけの関数はテストしない。
- 頼まれていないテストを足さない。コードを書き換えたら、自分たちのロジックを守らなくなったテストは消す。

## ファイル

- テストは対象のコードと同じディレクトリに置く。名前は対象のファイルに合わせる(`build.ts` → `build.test.ts`)。
- 1 つのファイルでしか使わない補助は、そのファイルの最初の `describe` より上に置く。複数のファイルで使う補助と偽物は `src/tests/` に置く(`@/tests/...` で import する)。テストでないコードは、テストのコードを import しない(lint が止める)。
- テスト対象のコードは相対パスで import する(`./build`)。
- `describe`、`expect`、`it`(と `vi`)は `vitest` から import する。グローバルは無効。

## 書き方

- export された関数 1 つに `describe` を 1 つ置き、名前はその関数名にする。
- `it` の名前は、何が起こるかを現在形の平易な英文で書く。"should" は使わない。
- 同じ期待をする入力の一覧には `it.each` を使う。
- 準備、呼び出し、期待を空行で分ける。
- 値は `toEqual` で丸ごと比べる。usecase の結果も同じ(`{ ok: false, failure: { kind: "..." } }`)。`toMatchObject` は、残りの部分がそのテストの関心でないときだけ使う。
- usecase は入口と同じ形で呼ぶ: `{ deps, input }`。外部機能は、同じ port を満たす偽物を `deps` に渡して置き換える(エディタは `src/tests/fake-editor.ts` の `createFakeEditor()`)。`vi.mock` で置き換えない。
- `src/adapters/looker-studio` はテストしない。相手は実機のエディタで、偽の DOM に通っても何も守らない。実機で確かめる(`looker-studio.md`)。
- 時刻に依存するコードは時刻を引数(`now`)で受け取る。テストでは固定の値を渡す。フェイクタイマーは使わない。
- テストデータは英語で書く。日本語は、その文字を扱う振る舞いを確かめるときだけ使う。

## 実行

- 触ったファイルは `pnpm exec vitest run <paths>`、全部は `pnpm test` で流す。
