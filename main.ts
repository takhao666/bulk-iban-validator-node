import * as fs from "node:fs";

// Bulk IBAN checksum validator (ISO 13616 mod-97), one byte pass per line.
// Spaces are dropped, a-z upper-cased; CC is the first two compacted
// characters when both are A-Z, else XX. Valid = 15..34 chars,
// /^[A-Z]{2}\d{2}[A-Z0-9]+$/ and rearranged value === 1 (mod 97).

const codes = new Uint8Array(34); // compacted chars of the current line (first 34)
const ccCache = new Array(26 * 26); // "AA".."ZZ", built lazily
function ccString(c0, c1) {
  const k = (c0 - 65) * 26 + (c1 - 65);
  return ccCache[k] || (ccCache[k] = String.fromCharCode(c0, c1));
}

function validateLine(buf, start, end) {
  let n = 0; // compacted length
  let bad = false; // pattern violation within the first 34 compacted chars
  for (let i = start; i < end; i++) {
    let c = buf[i];
    if (c === 32) continue; // space
    if (c >= 97 && c <= 122) c -= 32; // a-z -> A-Z
    if (n < 34) {
      codes[n] = c;
      if (n < 2) {
        if (c < 65 || c > 90) bad = true;
      } else if (n < 4) {
        if (c < 48 || c > 57) bad = true;
      } else if (!((c >= 48 && c <= 57) || (c >= 65 && c <= 90))) {
        bad = true;
      }
    }
    n++;
  }
  const c0 = n > 0 ? codes[0] : 0;
  const c1 = n > 1 ? codes[1] : 0;
  const ccOk = c0 >= 65 && c0 <= 90 && c1 >= 65 && c1 <= 90;
  if (!ccOk) return "XX INVALID";
  const cc = ccString(c0, c1);
  if (bad || n < 15 || n > 34) return cc + " INVALID";
  // mod-97 over codes[4..n) followed by codes[0..4); letters count as 10..35.
  let mod = 0;
  for (let i = 4; i < n; i++) {
    const c = codes[i];
    if (c <= 57) mod = (mod * 10 + (c - 48)) % 97;
    else mod = (mod * 100 + (c - 55)) % 97;
  }
  for (let i = 0; i < 4; i++) {
    const c = codes[i];
    if (c <= 57) mod = (mod * 10 + (c - 48)) % 97;
    else mod = (mod * 100 + (c - 55)) % 97;
  }
  const verdict = mod === 1 ? " VALID" : " INVALID"; // ISO 13616: rearranged value is 1 mod 97
  return cc + verdict;
}

let buf;
let outPath = null;
try {
  const names = fs.readdirSync("/input").filter((x) => x.endsWith(".in")).sort();
  if (names.length) {
    buf = fs.readFileSync("/input/" + names[0]);
    outPath = "/output/" + names[0].slice(0, -3) + ".out";
  }
} catch {}
if (!buf) buf = fs.readFileSync(0);

const out = [];
let start = 0;
for (let i = 0; i < buf.length; i++) {
  if (buf[i] === 10) {
    out.push(validateLine(buf, start, i));
    start = i + 1;
  }
}
if (start < buf.length) out.push(validateLine(buf, start, buf.length));

const text = out.length ? out.join("\n") + "\n" : "";
if (outPath) {
  fs.mkdirSync("/output", { recursive: true });
  fs.writeFileSync(outPath, text);
} else {
  process.stdout.write(text);
}
