# bulk-iban-validator-node

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/takhao666/bulk-iban-validator-node/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/takhao666/bulk-iban-validator-node/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

# Fastest Bulk IBAN Checksum Validator in Node

`main.ts` (Node 22, standard library only) reads IBAN lines from
`/input/<id>.in` and writes one `CC VALID` / `CC INVALID` line per input line
to `/output/<id>.out`, per ISO 13616 mod-97.

How it stays fast:

- The whole file is one `Buffer`; each line gets a single byte pass that
  drops spaces, upper-cases a-z, checks the pattern position by position and
  keeps the first 34 compacted characters in a reused `Uint8Array`.
- No regex, no string splitting, no per-line allocation beyond the answer.
- The checksum reduces mod 97 at every character (letters as two digits),
  so no BigInt and no chunked-string arithmetic.
- Lines that cannot pass (wrong length, bad pattern, non-letter country
  code) never reach the checksum.

Verified against the kit's brief, edges and practice cases (~95,000 lines,
byte-identical output).

## License

MIT — see `LICENSE`.
