[English](../README.md) | [Português (Brasil)](README.pt.md) | [Español](README.es.md) | **日本語**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/banner-dark.svg">
  <img src="../assets/banner-light.svg" alt="escapecat: どんな文字列も RegExp 用にエスケープ。RegExp.escape とまったく同じ結果" width="100%">
</picture>

[![npm version](https://img.shields.io/npm/v/escapecat?color=ff7a45)](https://www.npmjs.com/package/escapecat)
[![bundle size](https://img.shields.io/bundlejs/size/escapecat?color=14b8a6)](https://bundlejs.com/?q=escapecat)
[![CI](https://github.com/kwy404/escapecat/actions/workflows/ci.yml/badge.svg)](https://github.com/kwy404/escapecat/actions/workflows/ci.yml)
[![license](https://img.shields.io/badge/license-MIT-7c5cff)](../LICENSE)

**escapecat** は、JavaScript の正規表現で使う文字列を、新しい `RegExp.escape` とまったく同じようにエスケープします。ECMAScript 2025 の `RegExp.escape` を仕様どおりに再現するポリフィル (ponyfill なので、頼まない限りグローバルは変更しません) です。`escape(string)` は、Node 18 から 24、Bun、Deno、そしてネイティブメソッドの有無を問わずブラウザなど、どのエンジンでも組み込みとまったく同じ結果を一文字一文字返します。エンジンが仕様に準拠した `RegExp.escape` を持っている場合、escapecat はそれを呼び出します。持っていない場合は、同じアルゴリズムを独自に実装したものを実行します。gzip 後で約 1 KB、依存関係はゼロで、1,114,112 個すべてのコードポイントについてネイティブ関数と照合してテストしています。

[Web サイトとプレイグラウンド](https://kwy404.github.io/escapecat/)

## インストール

```sh
npm i escapecat
```

## クイックスタート

```js
import { escape } from 'escapecat';

escape('1.5$');             // '\\x31\\.5\\$'
escape('(cats) && [dogs]'); // '\\(cats\\)\\x20\\x26\\x26\\x20\\[dogs\\]'

const price = new RegExp(`^${escape('$9.99')}$`);
price.test('$9.99'); // true
price.test('$9x99'); // false
```

CommonJS でも使えます。

```js
const { escape } = require('escapecat');
```

グローバルメソッドがないエンジンでも、グローバルメソッドとして使いたい場合は次のようにします。

```js
import { install } from 'escapecat';

install(); // true when RegExp.escape was added, false when it already existed
RegExp.escape('a.b'); // '\\x61\\.b'
```

## API

### `escape(string: string): string`

`string` に文字どおり一致するパターン文字列を返します。結果はパターンのどこにでも使えます。単独で、`\0` の後、`\1` のような後方参照の後、`\c` の後、文字クラス `[...]` の中、`u` フラグや `v` フラグを付けた場合、そして正規表現リテラルの中でも使用できます。

- **例外**: `TypeError` を投げるのは、`string` がプリミティブな文字列でない場合です。型変換は行いません。数値、`null`、`String` オブジェクト、`toString` メソッドを持つオブジェクトはすべて、組み込みと同様に例外を投げます。
- ネイティブの `RegExp.escape` が存在し、仕様に準拠している場合はそれを使います(後述)。そのため、その経路でのエラーメッセージはエンジン自身のものになります。ポータブルの経路では `TypeError('RegExp.escape: argument must be a string, got number')` のような例外を投げます。

### `install(): boolean`

エンジンに `RegExp.escape` がない場合はそれを定義し、`true` を返します。`RegExp.escape` がすでに存在する場合(ネイティブのものでも、別の polyfill によるものでも)は何も変更せず、`false` を返します。インストールされる関数は組み込みと同じく、列挙不可、書き込み可能、構成可能で、`length` は 1、`name` は `"escape"` であり、コンストラクタではありません。

escapecat を import してもグローバルには一切触れません。グローバルを変更するのは `install()` だけです。

## 動作に関する注意と仕様の参照先

escapecat は [ECMAScript 2025 の 22.2.5.1 節 RegExp.escape ( S )](https://tc39.es/ecma262/2025/#sec-regexp.escape) と 22.2.5.1.1 EncodeForRegExpEscape に従います。入力の各コードポイントは次のように処理されます。

| 入力 | 出力 | 理由 |
| --- | --- | --- |
| 先頭のコードポイントが `0-9`、`A-Z`、`a-z` のいずれか | `\xNN` | ステップ 4.a: 結果が `\0`、`\1`、`\c` の後に置かれる場合があり、そこにむき出しの数字や英字が続くとそのエスケープが延長されてしまうため |
| `^ $ \ . * + ? ( ) [ ] { } \|` と `/` | `\` とその文字 | SyntaxCharacter と SOLIDUS |
| タブ、ラインフィード、垂直タブ、フォームフィード、キャリッジリターン | `\t \n \v \f \r` | ControlEscape |
| `, - = < > # & ! % : ; @ ~ ' `` ` `` "` | `\xNN` | その他の区切り文字。`v` モードの文字クラス内で予約されているか、ほかの文脈で意味を持つため |
| WhiteSpace と LineTerminator: スペース、U+00A0、U+FEFF、U+1680、U+2000 から U+200A、U+2028、U+2029、U+202F、U+205F、U+3000 | U+00FF までは `\xNN`、それより上は `\uNNNN` | 結果を読みやすく保ち、将来の `x` フラグにも耐えられるようにするため |
| 単独のサロゲート(ペアになっていない U+D800 から U+DFFF) | `\uNNNN` | 正しく対になったペアは 1 つのコードポイントなので、そのまま残します |
| それ以外のすべて(`_` や、先頭以外の位置にある英字や数字を含む) | 変更なし | |

16 進数の数字は、仕様と同じく小文字です。

**ネイティブの検出。** escapecat は読み込み時に、`RegExp.escape` が組み込み関数であること(ソーステキストが `[native code]` となっていること)と、上記のすべての規則を網羅する検査用文字列に対して仕様どおりの結果を返すことを確認します。どちらかの確認に失敗した場合は、ポータブル実装が使われます。これは実際に重要です。Bun 1.3.14 は、下位サロゲートが特殊文字のように見える補助コードポイントをエスケープしてしまいます(たとえば U+10020 が `\ud800\udc20` になります)。そのため Bun では escapecat が独自の実装を使い、仕様どおりの結果を返します。

**文字クラス用のヘルパーはありません。** `RegExp.escape` の出力は、どのモードでもそのまま `[...]` の中で有効です(`-` や `v` モードの二重区切り文字はエスケープされます)。そのため escapecat は文字クラス用の別関数を提供していません。テストスイートでは、`new RegExp('[' + escape(s) + ']+', flags)` を、フラグが `''`、`u`、`v` のそれぞれの場合について検証しています。

## テスト

`npm test` は `node:test` で 48 個のテストを実行します(そのうち 2 個は、実行中の Node にネイティブの `RegExp.escape` があるかどうかに応じて、意図的にスキップされます)。`src/index.js` と `dist/index.cjs` の行カバレッジは 100 パーセントです(`npm run coverage`)。テストスイートは次の内容を網羅しています。

- 上記のすべての規則に対する仕様のテストベクター、先頭およびそれ以外の位置にあるすべての ASCII コードユニット、そしてすべての単独サロゲート。
- 文字列以外のあらゆる種類の値に対する `TypeError`。その際 `toString` や `valueOf` は呼び出されないこと。
- Node 24 以降では、U+0000 から U+10FFFF までのすべてのコードポイントを 3 つの位置で、BMP のすべての句読点、記号、区切り、制御文字、シード付きの 200,000 個のランダム文字列、そして長いランダム文字列について、ネイティブの `RegExp.escape` と比較。
- シード付きのプロパティチェック: エスケープしたテキストが、フラグなし、`u`、`v` のそれぞれで入力に完全に一致すること。文字クラスの中でも一致し(その否定は何にも一致しない)、`\0`、`\1`、`\c` の後でも、正規表現リテラルの中でも一致すること。
- ポータブルの経路でのテストスイート全体の再実行、`install()`、ネイティブの検出、そして CommonJS ビルド。

## ベンチマーク

1 秒あたりの実行回数(大きいほど高速)で、100 ms の計測を 7 回行った中央値です(`npm run bench`)。環境は Node v24.16.0、AMD Ryzen 7 7800X3D、Windows x64 です。escape-string-regexp 5.0.0 と lodash.escaperegexp 4.1.2 は、このパッケージではなく作業用のフォルダにインストールしました。

| 入力 | escapecat(ネイティブ経路) | RegExp.escape(ネイティブ) | escapecat(ポータブル) | escape-string-regexp | lodash.escaperegexp |
| --- | ---: | ---: | ---: | ---: | ---: |
| 短いプレーンテキスト(12 文字) | 12.1M | 12.2M | 24.1M | 8.2M | 55.5M |
| 構文文字を含む短いテキスト(16 文字) | 9.1M | 9.3M | 10.1M | 3.3M | 3.6M |
| URL(60 文字) | 3.7M | 3.6M | 3.6M | 3.0M | 4.3M |
| 文章 10 KB | 24k | 22k | 20k | 48k | 62k |
| プレーンテキスト 10 KB | 93k | 87k | 49k | 1.3M | 2.8M |

正直に読み解くと、Node 24 ではデフォルトの経路のコストはネイティブメソッドを呼び出すのと同じです。短い文字列では、ポータブル実装のほうが V8 のネイティブメソッドより高速です。エスケープするものがないテキストでは lodash.escaperegexp が最速ですが、これは一度だけ検査して入力をそのまま返すためです。また長いテキストでは正規表現ベースの 2 つのライブラリのほうが高速ですが、これはエスケープする文字がはるかに少ない(スペースも区切り文字も先頭の文字もエスケープしない)ことも一因です。escapecat は処理を減らしてそれらに勝とうとはしません。出力が標準と一致しなければならないからです。

## サイズ

ESM エントリーの `src/index.js` は、コメント込みで 5.3 KB です。コメントとインデントを除くと 2,390 バイト、**gzip 後は 1,026 バイト**、brotli では 934 バイトです(`npm run size`)。依存関係はありません。

## 互換性

| ランタイム | 動作 | 使われる実装 |
| --- | --- | --- |
| Node 24 以降 | 対応 | ネイティブの `RegExp.escape` |
| Node 18、20、22 | 対応 | ポータブル実装 |
| Bun 1.3 | 対応 | ポータブル(組み込みは U+FFFF を超える一部のコードポイントをエスケープしてしまうため。前述を参照) |
| Deno 2 | 対応 | ネイティブがあり仕様に準拠していればネイティブ、そうでなければポータブル |
| ブラウザ | 対応(ES2017 に対応した任意のエンジン) | ネイティブがあり仕様に準拠していればネイティブ、そうでなければポータブル |

ESM(`import`)と CommonJS(`require`)のエントリー、その両方に対応した TypeScript の型定義を提供しており、`sideEffects: false` です。

## escape-string-regexp や lodash.escaperegexp ではだめなのですか?

これらは人気があり、単純な検索語であれば問題ありません。しかし `RegExp.escape` ではなく、その違いはまさにエスケープが重要になる場面で表れます。escape-string-regexp 5.0.0 と lodash.escaperegexp 4.1.2 の実際の出力は次のとおりです(`node bench/compare.mjs`)。

| 入力 | RegExp.escape / escapecat | escape-string-regexp | lodash.escaperegexp |
| --- | --- | --- | --- |
| `"1.5"` | `"\\x31\\.5"` | `"1\\.5"` | `"1\\.5"` |
| `"a-z"` | `"\\x61\\x2dz"` | `"a\\x2dz"` | `"a-z"` |
| `"/"` | `"\\/"` | `"/"` | `"/"` |
| `"&&"` | `"\\x26\\x26"` | `"&&"` | `"&&"` |
| `" "` | `"\\x20"` | `" "` | `" "` |
| `"\n"` | `"\\n"` | `"\n"` | `"\n"` |
| `"\u2028"` | `"\\u2028"` | 変更なし | 変更なし |
| `"\ud800"` | `"\\ud800"` | 変更なし | 変更なし |
| `123` | TypeError を投げる | TypeError を投げる | `"123"` |
| `null` | TypeError を投げる | TypeError を投げる | `""` |

実際のパターンでこれが何を意味するかを示します(すべて検証済みです)。

- `new RegExp('\\0' + e('1')).test('\0' + '1')` は、escapecat では `true`、ほかの 2 つでは `false` になります。`\01` が 8 進エスケープとして解釈されるためです。
- `new RegExp('(a)\\1' + e('0')).test('aa0')` は、escapecat では `true`、ほかの 2 つでは `false` になります。`\10` は、後方参照の後に `0` が続いたものとは解釈されないためです。
- `new RegExp('[' + e('a-z') + ']').test('b')` は、lodash.escaperegexp では `true` になります。範囲がそのまま残るためです。
- `new RegExp('[' + e('&&') + ']', 'v')` は、ほかの 2 つではどちらも SyntaxError を投げます。
- 入力に `/` や改行が含まれると、ほかの 2 つではどちらも生成した正規表現リテラルが壊れます。

## FAQ

**`RegExp.escape` をそのまま使えばよいのでは?** 対象とするすべてのエンジンに正しい実装があるなら、ぜひそうしてください。escapecat はそれ以外の環境、つまり Node 18 から 22、古いブラウザ、そして組み込みが仕様と一致しないランタイムのためのものです。正しいネイティブ関数を持つエンジンでは、escapecat は単にそれを呼び出します。

**なぜ先頭の文字がエスケープされるのですか?** 結果をどんなものの後にも置けるようにするためです。`\c`、`\0`、`\1` のような後方参照の直後では、むき出しの英字や数字が直前のエスケープの意味を変えてしまいます。仕様が先頭のコードポイントをエスケープするのはそのためです。

**これは polyfill ですか?** ponyfill です。import してもグローバルには何も変更を加えません。`install()` を呼び出せば、`RegExp.escape` が定義されます。

**出力の内容に厳密に依存しても大丈夫ですか?** はい。これは仕様が定める出力であり、ネイティブ実装が返すものと同じです。従来のエスケープ関数とは出力が異なるため(前述)、それらの出力とバイト単位で比較しないでください。

## Web サイト

[Web サイト](https://kwy404.github.io/escapecat/)(英語、ポルトガル語、スペイン語、日本語)は、`site/` のソースから `npm run site` でビルドされます。その際、実際の `src/index.js` がプレイグラウンドにインライン化されます。スタイリングには [Monsoon](https://github.com/kwy404/monsoon)、インタラクティブなアイランドには [Voodoo.js](https://github.com/kwy404/Voodoo.js)、アイコンには [glyphfox](https://github.com/kwy404/glyphfox) を使っています。

## ライセンス

[MIT](../LICENSE)、copyright 2026 Alexandre Kohler([GitHub](https://github.com/kwy404))。
