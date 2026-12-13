import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { ENTRY } from "./review.ts";

// The gate this competition applies to /output/entry.txt, enforced locally too:
// UTF-8 text of 1 to 180 characters, not only white space, one sentence of 25
// words or fewer, closing with a star rating. The text is already inside the
// limits, so the guards only fail loudly if the constant is ever edited wrong.
const text = ENTRY.trim();

function fail(message: string): never {
  console.error(`refusing to write entry: ${message}`);
  process.exit(1);
}

if (text.length < 1 || text.length > 180) fail(`length ${text.length} outside 1..180`);
if (/^\s+$/.test(text)) fail("text is only white space");
const words = text.split(/\s+/).filter((w) => w.length > 0);
if (words.length > 25) fail(`${words.length} words, over the 25-word limit`);
if (!/[★☆]\s*[★☆]\s*[★☆]\s*[★☆]\s*[★☆]$/.test(text)) fail("does not close with a five-star rating");

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outFile = `${outDir}/entry.txt`;

mkdirSync(outDir, { recursive: true });
writeFileSync(outFile, ENTRY, "utf8");
chmodSync(outFile, 0o644);

const back = readFileSync(outFile, "utf8");
if (back !== ENTRY) fail("read-back mismatch");
if (back.length !== text.length) fail("written text differs from the constant");

console.log(`wrote ${outFile} (${back.length} chars, ${words.length} words)`);