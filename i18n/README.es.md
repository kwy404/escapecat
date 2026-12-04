[English](../README.md) | [Português (Brasil)](README.pt.md) | **Español** | [日本語](README.ja.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/banner-dark.svg">
  <img src="../assets/banner-light.svg" alt="escapecat: escapa cualquier cadena para una RegExp, exactamente como RegExp.escape" width="100%">
</picture>

[![npm version](https://img.shields.io/npm/v/escapecat?color=ff7a45)](https://www.npmjs.com/package/escapecat)
[![bundle size](https://img.shields.io/bundlejs/size/escapecat?color=14b8a6)](https://bundlejs.com/?q=escapecat)
[![CI](https://github.com/kwy404/escapecat/actions/workflows/ci.yml/badge.svg)](https://github.com/kwy404/escapecat/actions/workflows/ci.yml)
[![license](https://img.shields.io/badge/license-MIT-7c5cff)](../LICENSE)

**escapecat** escapa cualquier cadena para usarla en una expresión regular de JavaScript, exactamente como el nuevo `RegExp.escape`. Es un polyfill de `RegExp.escape` fiel a la especificación de ECMAScript 2025 (un ponyfill: no cambia nada global salvo que lo pidas). `escape(string)` devuelve exactamente lo mismo que el método nativo, carácter por carácter, en cualquier motor: Node 18 a 24, Bun, Deno y navegadores, tengan o no el método nativo. Cuando el motor tiene un `RegExp.escape` conforme a la especificación, escapecat lo llama; si no, ejecuta su propia implementación del mismo algoritmo. Pesa cerca de 1 KB con gzip, no tiene dependencias y está probado contra la función nativa en los 1,114,112 puntos de código.

[Sitio web y playground](https://kwy404.github.io/escapecat/)

## Instalación

```sh
npm i escapecat
```

## Primeros pasos

```js
import { escape } from 'escapecat';

escape('1.5$');             // '\\x31\\.5\\$'
escape('(cats) && [dogs]'); // '\\(cats\\)\\x20\\x26\\x26\\x20\\[dogs\\]'

const price = new RegExp(`^${escape('$9.99')}$`);
price.test('$9.99'); // true
price.test('$9x99'); // false
```

También funciona con CommonJS:

```js
const { escape } = require('escapecat');
```

¿Quieres el método global en los motores que no lo tienen?

```js
import { install } from 'escapecat';

install(); // true when RegExp.escape was added, false when it already existed
RegExp.escape('a.b'); // '\\x61\\.b'
```

## API

### `escape(string: string): string`

Devuelve un texto de patrón que coincide literalmente con `string`. El resultado se puede usar en cualquier parte de un patrón: solo, después de `\0`, después de una referencia inversa como `\1`, después de `\c`, dentro de una clase de caracteres `[...]`, con los flags `u` y `v`, y dentro de un literal de expresión regular.

- **Lanza** `TypeError` cuando `string` no es una cadena primitiva. No hay coerción: los números, `null`, los objetos `String` y los objetos con un método `toString` lanzan el error, igual que con el método nativo.
- Usa el `RegExp.escape` nativo cuando existe y cumple la especificación (ver más abajo), así que en esa ruta el mensaje de error es el del propio motor. La ruta portable lanza `TypeError('RegExp.escape: argument must be a string, got number')` y mensajes similares.

### `install(): boolean`

Define `RegExp.escape` cuando el motor no lo tiene y devuelve `true`. Cuando `RegExp.escape` ya existe (nativo o de otro polyfill), no cambia nada y devuelve `false`. La función instalada no es enumerable, es escribible y configurable, tiene `length` 1 y `name` `"escape"`, y no es un constructor, igual que la nativa.

Importar escapecat nunca toca los globales. Solo `install()` lo hace.

## Notas de comportamiento y referencias a la especificación

escapecat sigue [ECMAScript 2025, sección 22.2.5.1 RegExp.escape ( S )](https://tc39.es/ecma262/2025/#sec-regexp.escape) y 22.2.5.1.1 EncodeForRegExpEscape. Para cada punto de código de la entrada:

| Entrada | Salida | Motivo |
| --- | --- | --- |
| el primer punto de código es `0-9`, `A-Z` o `a-z` | `\xNN` | paso 4.a: el resultado puede ir después de `\0`, `\1` o `\c`, donde un dígito o una letra sin escapar extendería ese escape |
| `^ $ \ . * + ? ( ) [ ] { } \|` y `/` | `\` seguido del carácter | SyntaxCharacter y SOLIDUS |
| tabulación, salto de línea, tabulación vertical, salto de página, retorno de carro | `\t \n \v \f \r` | ControlEscape |
| `, - = < > # & ! % : ; @ ~ ' `` ` `` "` | `\xNN` | otros signos de puntuación, reservados dentro de clases en modo `v` o con significado en otros contextos |
| WhiteSpace y LineTerminator: espacio, U+00A0, U+FEFF, U+1680, U+2000 a U+200A, U+2028, U+2029, U+202F, U+205F, U+3000 | `\xNN` hasta U+00FF, `\uNNNN` por encima | para que el resultado siga siendo legible y sobreviva a un futuro flag `x` |
| surrogate aislado (U+D800 a U+DFFF que no forma parte de un par) | `\uNNNN` | los pares bien formados son un único punto de código y se mantienen |
| cualquier otra cosa, incluidos `_` y las letras o dígitos fuera de la primera posición | sin cambios | |

Los dígitos hexadecimales van en minúsculas, como en la especificación.

**Detección del método nativo.** Al cargarse, escapecat comprueba que `RegExp.escape` sea una función nativa (su código fuente dice `[native code]`) y que devuelva el resultado de la especificación con una cadena de prueba que cubre todas las reglas anteriores. Si alguna de las dos comprobaciones falla, se usa la implementación portable. Esto importa en la práctica: Bun 1.3.14 escapa los puntos de código suplementarios cuyo surrogate bajo parece un carácter especial (por ejemplo, U+10020 se convierte en `\ud800\udc20`), así que en Bun escapecat usa su propia implementación y da el resultado de la especificación.

**Sin función auxiliar para clases de caracteres.** La salida de `RegExp.escape` ya es válida dentro de `[...]` en cualquier modo (se escapan `-` y los signos de puntuación dobles del modo `v`), así que escapecat no incluye una función aparte para clases. La suite de pruebas comprueba `new RegExp('[' + escape(s) + ']+', flags)` con `''`, `u` y `v`.

## Pruebas

`npm test` ejecuta 48 pruebas con `node:test` (dos de ellas se omiten a propósito según el Node en ejecución tenga o no un `RegExp.escape` nativo). La cobertura de líneas es del 100 por ciento para `src/index.js` y `dist/index.cjs` (`npm run coverage`). La suite cubre:

- vectores de la especificación para cada regla anterior, cada unidad de código ASCII en posición inicial y en las demás, y cada surrogate aislado;
- `TypeError` para cada tipo de valor que no es cadena, sin ninguna llamada a `toString` ni a `valueOf`;
- en Node 24 y posteriores, una comparación con el `RegExp.escape` nativo en cada punto de código de U+0000 a U+10FFFF en tres posiciones, en cada carácter de puntuación, símbolo, separador y control del BMP, en 200,000 cadenas aleatorias con semilla y en cadenas aleatorias largas;
- comprobaciones de propiedades con semilla: el texto escapado coincide exactamente con la entrada sin flag, con `u` y con `v`, dentro de una clase de caracteres (y su negación no coincide con nada), después de `\0`, `\1` y `\c`, y dentro de un literal de regex;
- la suite completa otra vez por la ruta portable, `install()`, la detección del método nativo y el build de CommonJS.

## Benchmarks

Operaciones por segundo (más es mejor), mediana de 7 ejecuciones de 100 ms, `npm run bench`. Node v24.16.0, AMD Ryzen 7 7800X3D, Windows x64. escape-string-regexp 5.0.0 y lodash.escaperegexp 4.1.2 se instalaron en una carpeta temporal, no en este paquete.

| Entrada | escapecat (ruta nativa) | RegExp.escape (nativo) | escapecat (portable) | escape-string-regexp | lodash.escaperegexp |
| --- | ---: | ---: | ---: | ---: | ---: |
| texto corto sin especiales (12 caracteres) | 12.1M | 12.2M | 24.1M | 8.2M | 55.5M |
| texto corto con sintaxis (16 caracteres) | 9.1M | 9.3M | 10.1M | 3.3M | 3.6M |
| url (60 caracteres) | 3.7M | 3.6M | 3.6M | 3.0M | 4.3M |
| prosa 10 KB | 24k | 22k | 20k | 48k | 62k |
| texto sin especiales 10 KB | 93k | 87k | 49k | 1.3M | 2.8M |

Lectura honesta: en Node 24, la ruta por defecto cuesta lo mismo que llamar al método nativo. La implementación portable es más rápida que el método nativo de V8 con cadenas cortas. lodash.escaperegexp es la más rápida con texto que no tiene nada que escapar, porque hace una sola comprobación y devuelve la entrada, y las dos librerías basadas en regex son más rápidas con textos largos, en parte porque escapan muchos menos caracteres (ni espacios, ni signos de puntuación, ni el carácter inicial). escapecat no intenta ganarles haciendo menos: su salida tiene que ser igual a la del estándar.

## Tamaño

La entrada ESM `src/index.js` ocupa 5.3 KB con comentarios. Sin comentarios ni indentación ocupa 2,390 bytes, **1,026 bytes con gzip** y 934 bytes con brotli (`npm run size`). Sin dependencias.

## Compatibilidad

| Entorno | Funciona | Ruta usada |
| --- | --- | --- |
| Node 24 y posteriores | sí | `RegExp.escape` nativo |
| Node 18, 20, 22 | sí | implementación portable |
| Bun 1.3 | sí | portable (su versión nativa escapa algunos puntos de código por encima de U+FFFF, ver más arriba) |
| Deno 2 | sí | nativa cuando existe y cumple la especificación, portable en caso contrario |
| Navegadores | sí, cualquier motor con ES2017 | nativa cuando existe y cumple la especificación, portable en caso contrario |

Entradas ESM (`import`) y CommonJS (`require`), declaraciones de TypeScript para ambas, `sideEffects: false`.

## ¿Por qué no escape-string-regexp o lodash.escaperegexp?

Son populares y sirven para términos de búsqueda simples, pero no son `RegExp.escape`, y las diferencias aparecen justo donde escapar importa. Salida real de escape-string-regexp 5.0.0 y lodash.escaperegexp 4.1.2 (`node bench/compare.mjs`):

| Entrada | RegExp.escape / escapecat | escape-string-regexp | lodash.escaperegexp |
| --- | --- | --- | --- |
| `"1.5"` | `"\\x31\\.5"` | `"1\\.5"` | `"1\\.5"` |
| `"a-z"` | `"\\x61\\x2dz"` | `"a\\x2dz"` | `"a-z"` |
| `"/"` | `"\\/"` | `"/"` | `"/"` |
| `"&&"` | `"\\x26\\x26"` | `"&&"` | `"&&"` |
| `" "` | `"\\x20"` | `" "` | `" "` |
| `"\n"` | `"\\n"` | `"\n"` | `"\n"` |
| `"\u2028"` | `"\\u2028"` | sin cambios | sin cambios |
| `"\ud800"` | `"\\ud800"` | sin cambios | sin cambios |
| `123` | lanza TypeError | lanza TypeError | `"123"` |
| `null` | lanza TypeError | lanza TypeError | `""` |

Qué significa esto en patrones reales (todo verificado):

- `new RegExp('\\0' + e('1')).test('\0' + '1')` da `true` con escapecat y `false` con las otras dos: `\01` se interpreta como un escape octal.
- `new RegExp('(a)\\1' + e('0')).test('aa0')` da `true` con escapecat y `false` con las otras dos: `\10` no es una referencia inversa seguida de `0`.
- `new RegExp('[' + e('a-z') + ']').test('b')` da `true` con lodash.escaperegexp, que deja el rango intacto.
- `new RegExp('[' + e('&&') + ']', 'v')` lanza un SyntaxError con las otras dos.
- Una `/` o un salto de línea en la entrada rompe un literal de regex generado con las otras dos.

## Preguntas frecuentes

**¿Por qué no usar directamente `RegExp.escape`?** Hazlo, si todos los motores que soportas tienen uno correcto. escapecat es para los demás: Node 18 a 22, navegadores antiguos y entornos cuya versión nativa no coincide con la especificación. En los motores con una función nativa correcta, escapecat simplemente la llama.

**¿Por qué se escapa la primera letra?** Para que el resultado pueda ir después de cualquier cosa. Tras `\c`, `\0` o una referencia inversa como `\1`, una letra o un dígito sin escapar cambiaría el significado del escape anterior. Por eso la especificación escapa el primer punto de código.

**¿Es un polyfill?** Es un ponyfill: importarlo no cambia nada global. Llama a `install()` si quieres que `RegExp.escape` quede definido.

**¿Puedo fiarme de la salida exacta?** Sí. Es la salida de la especificación, que es lo que devuelven las implementaciones nativas. Difiere de la de los escapadores más antiguos (ver más arriba), así que no la compares byte a byte con la de ellos.

## Sitio web

El [sitio web](https://kwy404.github.io/escapecat/) (en inglés, portugués, español y japonés) se genera a partir de `site/` con `npm run site`, que incrusta el `src/index.js` real en el playground. Está hecho con [Monsoon](https://github.com/kwy404/monsoon) para los estilos, [Voodoo.js](https://github.com/kwy404/Voodoo.js) para las islas interactivas y [glyphfox](https://github.com/kwy404/glyphfox) para los iconos.

## Licencia

[MIT](../LICENSE), copyright 2026 Alexandre Kohler ([GitHub](https://github.com/kwy404)).
