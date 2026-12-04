import { decode, format, formattedCaret } from "./connect.js";

const form = document.getElementById("connect-form");
const input = document.getElementById("code");
const error = document.getElementById("code-error");
const opening = document.getElementById("opening");
const address = document.getElementById("opening-address");

function showError(message) {
  error.textContent = message;
  error.hidden = !message;
  input.setAttribute("aria-invalid", message ? "true" : "false");
}

input.addEventListener("input", () => {
  const typed = input.value;
  const caret = formattedCaret(typed, input.selectionStart === null ? typed.length : input.selectionStart);
  input.value = format(typed);
  input.setSelectionRange(caret, caret);
  showError("");
  opening.hidden = true;
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = input.value.trim();
  if (!value) return showError("Type the 8-character code from the computer.");
  const target = decode(value);
  if (!target) {
    const length = format(value).replace("-", "").length;
    return showError(
      length < 8
        ? "The code has 8 characters. Check that none are missing."
        : "That code is not right. Check each character against the computer and try again.",
    );
  }
  try {
    localStorage.setItem("classtrack-code", format(value));
  } catch {
    /* storage blocked: the code is just not remembered */
  }
  address.textContent = `${target.ip}:${target.port}`;
  opening.hidden = false;
  window.location.assign(target.url);
});

// A link may carry the code (?code=XXXX-XXXX); otherwise offer the last code used on this phone.
const fromLink = new URLSearchParams(window.location.search).get("code");
let remembered = null;
try {
  remembered = localStorage.getItem("classtrack-code");
} catch {
  /* storage blocked */
}
input.value = format(fromLink || remembered || "");
