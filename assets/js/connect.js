// Turns the 8-character phone code shown by the ClassTrack desktop app back into that computer's
// address on the local network. Nothing is looked up online: the code is the address.
// Same rules as the app (classtrack-app, backend/app/core/connect_code.py); keep both in step.
//
// 8 symbols of Crockford base32. Symbols 1-7 hold 35 bits XORed with a mask: a 2-bit network
// (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16), the 24-bit host part, and a 9-bit port offset
// from 8765. Symbol 8 is a Luhn mod 32 check symbol.

export const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const DEFAULT_PORT = 8765;
const MASK_HIGH = 0x4;
const MASK_LOW = 0xb7e2d19c;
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

/** Where the caret belongs in format(input) when it sat at index `caret` in input. */
export function formattedCaret(input, caret) {
  const before = format(String(input).slice(0, caret)).replace("-", "").length;
  return Math.min(before > 4 ? before + 1 : before, format(input).length);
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
  const packed = symbols.slice(0, 7).reduce((acc, v) => acc * 32 + v, 0);
  const high = Math.floor(packed / 2 ** 32) ^ MASK_HIGH;
  const low = ((packed % 2 ** 32) ^ MASK_LOW) >>> 0;
  const value = high * 2 ** 32 + low;
  const tag = Math.floor(value / 2 ** 33);
  const host = Math.floor(value / 2 ** 9) % 2 ** 24;
  const port = DEFAULT_PORT + (value % 2 ** 9);
  const net = NETWORKS[tag];
  if (!net || host >= net.size) return null;
  const n = net.base.reduce((acc, octet) => acc * 256 + octet, 0) + host;
  const ip = [24, 16, 8, 0].map((shift) => Math.floor(n / 2 ** shift) % 256).join(".");
  return { ip, port, url: `http://${ip}:${port}/` };
}
