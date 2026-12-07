import { createRequire } from "node:module";
import { parse } from "rolldown/utils";

const rolldownVersion = createRequire(import.meta.url)("rolldown/package.json").version;
const runtime = typeof Bun === "undefined" ? `node ${process.version}` : `bun ${Bun.version}`;
console.log(`${runtime}, rolldown ${rolldownVersion}, ${process.platform}-${process.arch}`);

for (let call = 1; call <= 5000; call++) {
  const result = await parse("a.js", "export const x = 1;");
  if (!Array.isArray(result.errors)) {
    console.log(`BROKEN at call ${call}: errors=${result.errors} module=${result.module} comments=${result.comments}`);
    process.exit(1);
  }
}
console.log("5000 calls ok");
