---
paths:
  - "src/adapters/**"
---

# adapters

adapter は、ライブラリや外部の API で port を実装する。作るのは入口(`src/cli`・`src/browser`)だけ。

- `src/adapters/<相手か技術>/` に置き、port の型を返す工場関数を export する。名前は `create<実装><Port>(config)`。port が相手そのものなら `create<Port>(config)`。
- port のメソッドを持つオブジェクトリテラルを返す。class は書かない。
- 設定はすべて `Config` 引数で受ける。環境変数は読まない。読むのは入口で、値を渡してくる。
- 依存してよいのは `src/ports`・`src/domain`・`src/lib`・ほかの adapter・ライブラリだけ。usecase を呼ばない。
- 相手の応答は adapter の中で port の形に変換し、相手の型を外に出さない。
- 接続先のような設定が違うだけなら、同じ adapter を使う。実装を分けるのは、動きが違うときだけ。
