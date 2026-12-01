// Last Words at 1 Percent — make.fun entry
// The phone speaks as its own reminder notification, on its last 1%:
// it was snoozed 38 times, and the dying battery is the receipt for it.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const ENTRY =
  "Reminder: charge me. You snoozed me 38 times. My last 1% is the receipt.";

const OUT = "/output/entry.txt";

function main(): void {
  // Gate: UTF-8 text, 1-200 characters, not only whitespace.
  const chars = [...ENTRY].length;
  if (chars < 1 || chars > 200) {
    console.error(`entry must be 1-200 characters, got ${chars}`);
    process.exit(1);
  }
  if (ENTRY.trim().length === 0) {
    console.error("entry must not be only whitespace");
    process.exit(1);
  }
  // Single-line plain text: no control characters, no CR/LF, so the
  // entry is provably one line (the judge scores a one-liner).
  if (/[\u0000-\u001f\u007f]/.test(ENTRY)) {
    console.error("entry must not contain control characters or line breaks");
    process.exit(1);
  }
  const bytes = Buffer.byteLength(ENTRY, "utf8");
  if (bytes < 1 || bytes > 200) {
    console.error(`entry must be 1-200 bytes, got ${bytes}`);
    process.exit(1);
  }
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, ENTRY, "utf8");
  // Round-trip read-back: the bytes on disk must be exactly the entry,
  // and the on-disk text must pass the same gate as the in-memory entry.
  const onDisk = readFileSync(OUT, "utf8");
  if (onDisk !== ENTRY) {
    console.error("read-back mismatch: on-disk entry differs from the entry");
    process.exit(1);
  }
  const diskChars = [...onDisk].length;
  if (diskChars < 1 || diskChars > 200 || onDisk.trim().length === 0) {
    console.error(`on-disk entry failed the gate (${diskChars} characters)`);
    process.exit(1);
  }
  // Byte-length read-back: on-disk bytes must equal the in-memory bytes,
  // so no encoding or trailing-newline drift can slip through.
  if (Buffer.byteLength(onDisk, "utf8") !== bytes) {
    console.error("read-back mismatch: on-disk byte length differs");
    process.exit(1);
  }
  console.log(`wrote ${chars} characters to ${OUT}`);
}

main();
