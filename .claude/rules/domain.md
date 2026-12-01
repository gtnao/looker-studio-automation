---
paths:
  - "src/domain/**"
---

# ドメイン(`src/domain`)

ドメインは、ほかのすべての層が共有する型と判断を置く場所。ファイルも通信も時計も知らないので、決まりを 1 つずつ単独でテストできる。

## 依存

- import してよいのは `src/domain` の中のファイルと `src/lib` だけ。
- 時計、環境変数、ファイル、通信を読まない。`now` もほかの事実も引数で受け取る。

## ここに置くもの

- 型、定数、純粋な関数。値の制限、形式、種類、判断。
- 概念ごとに 1 ファイル。
- 型は `type` で宣言する。`interface`・`enum`・`class` は使わない。
- 例外を投げない。成り立たない入力には `null` か union の値を返す。
- 更新は、受けた値を書き換えず、新しい値を返す。

## 種類

- 種類の集合は 3 つの export で書く: `xKinds = [...] as const`、`type XKind = (typeof xKinds)[number]`、`isXKind(value: string): value is XKind`。外から来た文字列は、読む側がこのガードで絞る。
