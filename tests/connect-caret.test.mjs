import assert from "node:assert/strict";
import { test } from "node:test";

import { format, formattedCaret } from "../assets/js/connect.js";

test("caret stays at the end while typing", () => {
  assert.equal(formattedCaret("ABCD", 4), 4);
  assert.equal(formattedCaret("ABCDE", 5), 6);
  assert.equal(formattedCaret("ABCD-EFGH", 9), 9);
});

test("caret stays put when a character in the middle is replaced", () => {
  assert.equal(formattedCaret("AXCD-EFGH", 2), 2);
  assert.equal(formattedCaret("ABCD-EXGH", 7), 7);
  assert.equal(formattedCaret("ABXCD-EFG", 3), 3);
});

test("caret skips the dash and ignored characters", () => {
  assert.equal(formattedCaret("ABCDE-FGH", 5), 6);
  assert.equal(formattedCaret("AB CD", 3), 2);
  assert.equal(formattedCaret("ab!c", 3), 2);
});

test("caret never passes the end of the formatted code", () => {
  const typed = "ABCD-EFGHJK";
  assert.equal(formattedCaret(typed, typed.length), format(typed).length);
});
