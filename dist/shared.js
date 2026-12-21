var __toBinary = Uint8Array.fromBase64 || /* @__PURE__ */ (() => {
  var table = new Uint8Array(128);
  for (var i = 0; i < 64; i++) table[i < 26 ? i + 65 : i < 52 ? i + 71 : i < 62 ? i - 4 : i * 4 - 205] = i;
  return (base64) => {
    var n = base64.length, bytes = new Uint8Array((n - (base64[n - 1] == "=") - (base64[n - 2] == "=")) * 3 / 4 | 0);
    for (var i2 = 0, j = 0; i2 < n; ) {
      var c0 = table[base64.charCodeAt(i2++)], c1 = table[base64.charCodeAt(i2++)];
      var c2 = table[base64.charCodeAt(i2++)], c3 = table[base64.charCodeAt(i2++)];
      bytes[j++] = c0 << 2 | c1 >> 4;
      bytes[j++] = c1 << 4 | c2 >> 2;
      bytes[j++] = c2 << 6 | c3;
    }
    return bytes;
  };
})();

// src/text/tokenize.js
function tokenize(text) {
  if (typeof text !== "string") throw new TypeError("Expected a string of English text");
  const words = [];
  const runs = /[\p{Letter}\p{Number}\p{Mark}]+/gu;
  let start, end;
  function emit() {
    if (start !== void 0) words.push(Object.freeze({ start, end, text: text.slice(start, end) }));
  }
  for (const match of text.matchAll(runs)) {
    if (end !== match.index - 1 || !/['’]/.test(text[end])) {
      const initial = match[0].search(/[\p{Letter}\p{Number}]/u);
      if (initial < 0) continue;
      emit();
      start = match.index + initial;
    }
    end = match.index + match[0].length;
  }
  emit();
  return Object.freeze(words);
}
function trackingWords(text) {
  const words = tokenize(text);
  if (!words.length) throw new RangeError("The text contains no words");
  if (words.some((word) => word.end - word.start > 512))
    throw new RangeError("Split words longer than 512 UTF-16 code units before tracking");
  return words;
}
function spellingKey(word) {
  return word.text.normalize("NFKC").toLowerCase().replaceAll("'", "").replaceAll("’", "");
}
function checkIndex(index, length) {
  if (!Number.isInteger(index) || index < 0 || index >= length)
    throw new RangeError("Expected a zero-based word index within the text");
}
function checkViewport(first, last, length) {
  if (first === null && last === void 0) return null;
  checkIndex(first, length);
  checkIndex(last, length);
  if (first > last) throw new RangeError("Expected the first word before or equal to the last");
  return [first, last];
}

export {
  __toBinary,
  tokenize,
  trackingWords,
  spellingKey,
  checkIndex,
  checkViewport
};
