// Run with: node --test tests/*.test.mjs
// EXAMPLES are the same as the app's backend/tests/test_connect_code.py; keep them in step.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ALPHABET, decode, format } from "../assets/js/connect.js";

const EXAMPLES = [
  ["192.168.1.23", 8765, "2VY1-ZWWF"],
  ["192.168.29.101", 8765, "2VXG-6WWN"],
  ["192.168.0.1", 8765, "2VY5-MWW1"],
  ["192.168.43.120", 8767, "2VV8-8CY9"],
  ["172.20.10.2", 8765, "TZZD-NCWG"],
  ["172.31.255.255", 8800, "TM1T-BXZ9"],
  ["10.0.0.5", 8766, "JVY5-PWXT"],
  ["10.255.255.254", 9276, "N41T-B33P"],
];

test("decodes the app's codes", () => {
  for (const [ip, port, code] of EXAMPLES) {
    assert.deepEqual(decode(code), { ip, port, url: `http://${ip}:${port}/` }, code);
  }
});

test("is forgiving about case, spaces, dashes and look-alike letters", () => {
  assert.equal(decode("2vy1zwwf").ip, "192.168.1.23");
  assert.equal(decode(" 2VY1 ZWWF ").ip, "192.168.1.23");
  assert.equal(decode("2VY5-MWWI").ip, "192.168.0.1");
  assert.equal(decode("2vy5-mwwl").ip, "192.168.0.1");
  assert.equal(decode("N4IT-B33P").ip, "10.255.255.254");
});

test("catches every single typo", () => {
  for (const [, , code] of EXAMPLES) {
    const plain = code.replace("-", "");
    for (let i = 0; i < 8; i++) {
      for (const c of ALPHABET) {
        if (c === plain[i]) continue;
        assert.equal(decode(plain.slice(0, i) + c + plain.slice(i + 1)), null);
      }
    }
  }
});

test("catches swapped neighbours", () => {
  const plain = "2VY1ZWWF";
  for (let i = 0; i < 7; i++) {
    const swapped = plain.slice(0, i) + plain[i + 1] + plain[i] + plain.slice(i + 2);
    if (swapped !== plain) assert.equal(decode(swapped), null, swapped);
  }
});

test("rejects malformed codes", () => {
  for (const bad of ["", "2VY1-ZWW", "2VY1-ZWWFF", "2VY1-ZWW!", "UUUU-UUUU"]) assert.equal(decode(bad), null, bad);
});

test("formats as XXXX-XXXX while typing", () => {
  assert.equal(format("2v"), "2V");
  assert.equal(format("2vy1"), "2VY1");
  assert.equal(format("2vy1z"), "2VY1-Z");
  assert.equal(format("2vy1zwwf9"), "2VY1-ZWWF");
  assert.equal(format("2VY1-ZWWF"), "2VY1-ZWWF");
  assert.equal(format("2v y1-zw!wf"), "2VY1-ZWWF");
});
