// Offsets always address the user's original JS string, including CRLF and
// surrogate pairs. Only the pronunciation features use normalized spelling.
export function tokenize(text) {
  if (typeof text !== 'string') throw new TypeError('Expected a string of English text');
  const words = [];
  const runs = /[\p{Letter}\p{Number}\p{Mark}]+/gu;
  let start, end;
  function emit() {
    if (start !== undefined) words.push(Object.freeze({ start, end, text: text.slice(start, end) }));
  }
  for (const match of text.matchAll(runs)) {
    // A quote joins runs only when flanked by two parts of a word.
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

// URLs and unbroken machine-generated data can expand to thousands of
// phones in a single alignment state. Reject them before opening a device.
export function trackingWords(text) {
  const words = tokenize(text);
  if (!words.length) throw new RangeError('The text contains no words');
  if (words.some((word) => word.end - word.start > 512))
    throw new RangeError('Split words longer than 512 UTF-16 code units before tracking');
  return words;
}

export function spellingKey(word) {
  return word.text.normalize('NFKC').toLowerCase().replaceAll("'", '').replaceAll('’', '');
}

export function checkIndex(index, length) {
  if (!Number.isInteger(index) || index < 0 || index >= length)
    throw new RangeError('Expected a zero-based word index within the text');
}

export function checkViewport(first, last, length) {
  if (first === null && last === undefined) return null;
  checkIndex(first, length);
  checkIndex(last, length);
  if (first > last) throw new RangeError('Expected the first word before or equal to the last');
  return [first, last];
}
