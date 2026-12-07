# rolldown 1.3 async `parse` returns empty results on Windows under Bun

With rolldown 1.3.4 on Windows, running under Bun 1.3.13, `parse()` from `rolldown/utils` starts returning results whose `errors`, `module`, `comments` and `program` are all `undefined`. It happens after roughly 100–140 sequential calls, and every call after that is broken too.

```js
import { parse } from "rolldown/utils";

for (let call = 1; call <= 5000; call++) {
  const result = await parse("a.js", "export const x = 1;");
  if (!Array.isArray(result.errors)) {
    console.log(`BROKEN at call ${call}`);
    process.exit(1);
  }
}
```

The same script passes in these cases:

- under Node 24 on the same Windows runner,
- with rolldown 1.2.19 under Bun on Windows,
- on macOS and Linux under either runtime.

`parseSync` is not affected, and neither is the raw native binding's `parseSync`. The raw native `parse` fails the same way, so rolldown's JS wrapper is not the cause.

The [repro workflow](.github/workflows/repro.yml) runs `repro.mjs` five times on each OS × runtime × rolldown version. Only the `windows-latest / bun / rolldown 1.3.4` job fails.

## How it shows up in practice

Vite 8.4 depends on rolldown 1.3, and its `ssrTransformScript` sends every module through `parseAstAsync`. Under `bun --bun x vitest` on Windows, every test file then fails to load with:

```
Error: undefined is not an object (evaluating 'result.errors.length')
```

The error comes from `rolldown/dist/parse-ast-index.mjs`.

## Run it locally

```sh
bun install
bun repro.mjs   # Windows: BROKEN at call ~120
node repro.mjs  # 5000 calls ok
```
