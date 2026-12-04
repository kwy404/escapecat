[English](../README.md) | **Português (Brasil)** | [Español](README.es.md) | [日本語](README.ja.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/banner-dark.svg">
  <img src="../assets/banner-light.svg" alt="escapecat: escape qualquer string para uma RegExp, exatamente como RegExp.escape" width="100%">
</picture>

[![npm version](https://img.shields.io/npm/v/escapecat?color=ff7a45)](https://www.npmjs.com/package/escapecat)
[![bundle size](https://img.shields.io/bundlejs/size/escapecat?color=14b8a6)](https://bundlejs.com/?q=escapecat)
[![CI](https://github.com/kwy404/escapecat/actions/workflows/ci.yml/badge.svg)](https://github.com/kwy404/escapecat/actions/workflows/ci.yml)
[![license](https://img.shields.io/badge/license-MIT-7c5cff)](../LICENSE)

**escapecat** escapa qualquer string para usar em uma expressão regular JavaScript, exatamente como o novo `RegExp.escape`. É um polyfill de `RegExp.escape` fiel à especificação do ECMAScript 2025 (um ponyfill: nada global muda a menos que você peça). `escape(string)` retorna exatamente o que a função nativa retorna, caractere por caractere, em qualquer engine: Node 18 a 24, Bun, Deno e navegadores com ou sem o método nativo. Quando a engine tem um `RegExp.escape` conforme a especificação, o escapecat o chama; caso contrário, roda a sua própria implementação do mesmo algoritmo. Cerca de 1 KB com gzip, zero dependências, testado contra a função nativa em todos os 1,114,112 code points.

[Site e playground](https://kwy404.github.io/escapecat/)

## Instalação

```sh
npm i escapecat
```

## Primeiros passos

```js
import { escape } from 'escapecat';

escape('1.5$');             // '\\x31\\.5\\$'
escape('(cats) && [dogs]'); // '\\(cats\\)\\x20\\x26\\x26\\x20\\[dogs\\]'

const price = new RegExp(`^${escape('$9.99')}$`);
price.test('$9.99'); // true
price.test('$9x99'); // false
```

CommonJS também funciona:

```js
const { escape } = require('escapecat');
```

Quer o método global nas engines que não o têm?

```js
import { install } from 'escapecat';

install(); // true when RegExp.escape was added, false when it already existed
RegExp.escape('a.b'); // '\\x61\\.b'
```

## API

### `escape(string: string): string`

Retorna um texto de padrão que casa literalmente com `string`. O resultado pode ser usado em qualquer ponto de um padrão: sozinho, depois de `\0`, depois de uma backreference como `\1`, depois de `\c`, dentro de uma classe de caracteres `[...]`, com as flags `u` e `v` e dentro de um literal de expressão regular.

- **Lança** `TypeError` quando `string` não é uma string primitiva. Não há coerção: números, `null`, objetos `String` e objetos com um método `toString` lançam erro, assim como na função nativa.
- Usa o `RegExp.escape` nativo quando ele existe e segue a especificação (veja abaixo), então nesse caminho a mensagem de erro é a da própria engine. O caminho portável lança `TypeError('RegExp.escape: argument must be a string, got number')` e mensagens parecidas.

### `install(): boolean`

Define `RegExp.escape` quando a engine não o tem e retorna `true`. Quando `RegExp.escape` já existe (nativo ou vindo de outro polyfill), não altera nada e retorna `false`. A função instalada é não enumerável, gravável e configurável, tem `length` 1 e `name` `"escape"` e não é um construtor, igual à função nativa.

Importar o escapecat nunca mexe em globais. Só `install()` faz isso.

## Notas de comportamento e referências da especificação

O escapecat segue o [ECMAScript 2025, seção 22.2.5.1 RegExp.escape ( S )](https://tc39.es/ecma262/2025/#sec-regexp.escape) e a 22.2.5.1.1 EncodeForRegExpEscape. Para cada code point da entrada:

| Entrada | Saída | Motivo |
| --- | --- | --- |
| o primeiro code point é `0-9`, `A-Z` ou `a-z` | `\xNN` | passo 4.a: o resultado pode vir depois de `\0`, `\1` ou `\c`, onde um dígito ou uma letra sem escape estenderia esse escape |
| `^ $ \ . * + ? ( ) [ ] { } \|` e `/` | `\` mais o caractere | SyntaxCharacter e SOLIDUS |
| tab, line feed, tab vertical, form feed, carriage return | `\t \n \v \f \r` | ControlEscape |
| `, - = < > # & ! % : ; @ ~ ' `` ` `` "` | `\xNN` | outros pontuadores, reservados dentro de classes no modo `v` ou com significado em outros contextos |
| WhiteSpace e LineTerminator: espaço, U+00A0, U+FEFF, U+1680, U+2000 a U+200A, U+2028, U+2029, U+202F, U+205F, U+3000 | `\xNN` até U+00FF, `\uNNNN` acima disso | para que o resultado continue legível e sobreviva a uma futura flag `x` |
| surrogate isolado (U+D800 a U+DFFF que não faz parte de um par) | `\uNNNN` | pares bem formados são um único code point e são mantidos |
| qualquer outra coisa, incluindo `_` e letras ou dígitos depois da primeira posição | sem alteração | |

Os dígitos hexadecimais são minúsculos, como na especificação.

**Detecção da versão nativa.** No carregamento, o escapecat verifica se `RegExp.escape` é uma função nativa (o texto do código-fonte dela mostra `[native code]`) e se ela retorna o resultado da especificação para uma string de teste que cobre todas as regras acima. Se qualquer uma das verificações falhar, a implementação portável é usada. Isso faz diferença na prática: o Bun 1.3.14 escapa code points suplementares cujo low surrogate parece um caractere especial (por exemplo, U+10020 vira `\ud800\udc20`), então no Bun o escapecat usa a sua própria implementação e entrega o resultado da especificação.

**Nenhuma função auxiliar para classes de caracteres.** A saída de `RegExp.escape` já é válida dentro de `[...]` em qualquer modo (`-` e os pontuadores duplos do modo `v` são escapados), então o escapecat não inclui uma função separada para classes. A suíte de testes verifica `new RegExp('[' + escape(s) + ']+', flags)` para `''`, `u` e `v`.

## Testes

`npm test` roda 48 testes com `node:test` (dois deles são pulados de propósito, dependendo de o Node em execução ter ou não um `RegExp.escape` nativo). A cobertura de linhas é de 100 por cento para `src/index.js` e `dist/index.cjs` (`npm run coverage`). A suíte cobre:

- vetores da especificação para cada regra acima, cada code unit ASCII na posição inicial e nas demais posições, e cada surrogate isolado;
- `TypeError` para todo tipo de valor que não é string, sem nenhuma chamada a `toString` ou `valueOf`;
- no Node 24 ou mais recente, uma comparação com o `RegExp.escape` nativo em todos os code points de U+0000 a U+10FFFF em três posições, em todos os caracteres de pontuação, símbolo, separador e controle do BMP, em 200,000 strings aleatórias com seed e em strings aleatórias longas;
- verificações de propriedades com seed: o texto escapado casa exatamente com a entrada sem flag, com `u` e com `v`, dentro de uma classe de caracteres (e a sua negação não casa com nada), depois de `\0`, `\1` e `\c`, e dentro de um literal de regex;
- a suíte inteira de novo no caminho portável, `install()`, a detecção da versão nativa e o build CommonJS.

## Benchmarks

Operações por segundo (quanto maior melhor), mediana de 7 execuções de 100 ms, `npm run bench`. Node v24.16.0, AMD Ryzen 7 7800X3D, Windows x64. O escape-string-regexp 5.0.0 e o lodash.escaperegexp 4.1.2 foram instalados em uma pasta temporária, não neste pacote.

| Entrada | escapecat (caminho nativo) | RegExp.escape (nativo) | escapecat (portável) | escape-string-regexp | lodash.escaperegexp |
| --- | ---: | ---: | ---: | ---: | ---: |
| texto simples curto (12 caracteres) | 12.1M | 12.2M | 24.1M | 8.2M | 55.5M |
| curto com sintaxe (16 caracteres) | 9.1M | 9.3M | 10.1M | 3.3M | 3.6M |
| url (60 caracteres) | 3.7M | 3.6M | 3.6M | 3.0M | 4.3M |
| prosa 10 KB | 24k | 22k | 20k | 48k | 62k |
| texto simples 10 KB | 93k | 87k | 49k | 1.3M | 2.8M |

Leitura honesta: no Node 24, o caminho padrão custa o mesmo que chamar o método nativo. A implementação portável é mais rápida que o método nativo do V8 em strings curtas. O lodash.escaperegexp é o mais rápido em texto sem nada para escapar, porque testa uma vez e devolve a entrada, e as duas bibliotecas baseadas em regex são mais rápidas em textos longos, em parte porque escapam bem menos caracteres (nem espaços, nem pontuadores, nem o caractere inicial). O escapecat não tenta vencê-las fazendo menos: a saída dele precisa ser igual à do padrão.

## Tamanho

A entrada ESM `src/index.js` tem 5.3 KB com comentários. Sem comentários e sem indentação, são 2,390 bytes, **1,026 bytes com gzip** e 934 bytes com brotli (`npm run size`). Nenhuma dependência.

## Compatibilidade

| Runtime | Funciona | Caminho usado |
| --- | --- | --- |
| Node 24 ou mais recente | sim | `RegExp.escape` nativo |
| Node 18, 20, 22 | sim | implementação portável |
| Bun 1.3 | sim | portável (a versão nativa dele escapa alguns code points acima de U+FFFF, veja acima) |
| Deno 2 | sim | nativo quando existe e segue a especificação, portável caso contrário |
| Navegadores | sim, qualquer engine com ES2017 | nativo quando existe e segue a especificação, portável caso contrário |

Entradas ESM (`import`) e CommonJS (`require`), declarações TypeScript para as duas, `sideEffects: false`.

## Por que não escape-string-regexp ou lodash.escaperegexp?

Eles são populares e funcionam bem para termos de busca simples, mas não são `RegExp.escape`, e as diferenças aparecem exatamente onde o escape importa. Saída real do escape-string-regexp 5.0.0 e do lodash.escaperegexp 4.1.2 (`node bench/compare.mjs`):

| Entrada | RegExp.escape / escapecat | escape-string-regexp | lodash.escaperegexp |
| --- | --- | --- | --- |
| `"1.5"` | `"\\x31\\.5"` | `"1\\.5"` | `"1\\.5"` |
| `"a-z"` | `"\\x61\\x2dz"` | `"a\\x2dz"` | `"a-z"` |
| `"/"` | `"\\/"` | `"/"` | `"/"` |
| `"&&"` | `"\\x26\\x26"` | `"&&"` | `"&&"` |
| `" "` | `"\\x20"` | `" "` | `" "` |
| `"\n"` | `"\\n"` | `"\n"` | `"\n"` |
| `"\u2028"` | `"\\u2028"` | sem alteração | sem alteração |
| `"\ud800"` | `"\\ud800"` | sem alteração | sem alteração |
| `123` | lança TypeError | lança TypeError | `"123"` |
| `null` | lança TypeError | lança TypeError | `""` |

O que isso significa em padrões reais (tudo verificado):

- `new RegExp('\\0' + e('1')).test('\0' + '1')` é `true` com o escapecat e `false` com os dois: `\01` é lido como um escape octal.
- `new RegExp('(a)\\1' + e('0')).test('aa0')` é `true` com o escapecat e `false` com os dois: `\10` não é uma backreference seguida de `0`.
- `new RegExp('[' + e('a-z') + ']').test('b')` é `true` com o lodash.escaperegexp, que deixa o intervalo intacto.
- `new RegExp('[' + e('&&') + ']', 'v')` lança um SyntaxError com os dois.
- Uma `/` ou uma quebra de linha na entrada quebra um literal de regex gerado, com os dois.

## Perguntas frequentes

**Por que não usar simplesmente `RegExp.escape`?** Use, se todas as engines que você suporta tiverem uma versão correta. O escapecat é para as outras: Node 18 a 22, navegadores antigos e runtimes cuja versão nativa não segue a especificação. Em engines com uma função nativa correta, o escapecat simplesmente a chama.

**Por que a primeira letra é escapada?** Para que o resultado possa vir depois de qualquer coisa. Depois de `\c`, `\0` ou de uma backreference como `\1`, uma letra ou um dígito sem escape mudaria o significado do escape anterior. A especificação escapa o primeiro code point por esse motivo.

**É um polyfill?** É um ponyfill: importá-lo não altera nada global. Chame `install()` se quiser que `RegExp.escape` seja definido.

**Posso confiar na saída exata?** Sim. É a saída da especificação, que é o que as implementações nativas retornam. Ela difere das funções de escape mais antigas (veja acima), então não a compare byte a byte com a saída delas.

## Site

O [site](https://kwy404.github.io/escapecat/) (em inglês, português, espanhol e japonês) é gerado a partir de `site/` por `npm run site`, que embute o `src/index.js` real no playground. Ele usa [Monsoon](https://github.com/kwy404/monsoon) para os estilos, [Voodoo.js](https://github.com/kwy404/Voodoo.js) para as ilhas interativas e [glyphfox](https://github.com/kwy404/glyphfox) para os ícones.

## Licença

[MIT](../LICENSE), copyright 2026 Alexandre Kohler ([GitHub](https://github.com/kwy404)).
