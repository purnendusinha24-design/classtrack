// Turns the 8-character phone code shown by the ClassTrack desktop app back into that computer's
// address on the local network. Nothing is looked up online: the code is the address.
// Same rules as the app (classtrack-app, backend/app/core/connect_code.py); keep both in step.
//
// 8 symbols of Crockford base32. Symbols 1-7 hold 35 bits XORed with MASK: a 2-bit network
// (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16), the 24-bit host part, and a 9-bit port offset
// from 8765. Symbol 8 is a Luhn mod 32 check symbol.

export const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const DEFAULT_PORT = 8765;
const MASK = 0x4b7e2d19cn;
const NETWORKS = [
  { base: [10, 0, 0, 0], size: 2 ** 24 },
  { base: [172, 16, 0, 0], size: 2 ** 20 },
  { base: [192, 168, 0, 0], size: 2 ** 16 },
];

/** Upper-case, without spaces or dashes, with O read as 0 and I or L as 1. */
export function normalize(input) {
  return String(input)
    .toUpperCase()
    .replace(/[\s-]/g, "")
    .replace(/O/g, "0")
    .replace(/[IL]/g, "1");
}

/** XXXX-XXXX as the person types (at most 8 code characters). */
export function format(input) {
  const s = normalize(input).replace(/[^0-9A-Z]/g, "").slice(0, 8);
  return s.length > 4 ? `${s.slice(0, 4)}-${s.slice(4)}` : s;
}

function check(symbols) {
  let total = 0;
  symbols
    .slice()
    .reverse()
    .forEach((s, i) => {
      const d = s * (i % 2 === 0 ? 2 : 1);
      total += Math.floor(d / 32) + (d % 32);
    });
  return (32 - (total % 32)) % 32;
}

/** { ip, port, url } for a valid code, otherwise null. */
export function decode(input) {
  const s = normalize(input);
  if (s.length !== 8) return null;
  const symbols = [...s].map((c) => ALPHABET.indexOf(c));
  if (symbols.some((v) => v < 0)) return null;
  if (check(symbols.slice(0, 7)) !== symbols[7]) return null;
  let value = 0n;
  for (const v of symbols.slice(0, 7)) value = (value << 5n) | BigInt(v);
  value ^= MASK;
  const tag = Number(value >> 33n);
  const host = Number((value >> 9n) & 0xffffffn);
  const port = DEFAULT_PORT + Number(value & 0x1ffn);
  const net = NETWORKS[tag];
  if (!net || host >= net.size) return null;
  const n = net.base.reduce((acc, octet) => acc * 256 + octet, 0) + host;
  const ip = [24, 16, 8, 0].map((shift) => Math.floor(n / 2 ** shift) % 256).join(".");
  return { ip, port, url: `http://${ip}:${port}/` };
}
