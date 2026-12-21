// Encode the punctuation after each word for the boundary predictor.
export function punctuation({ source, words }) {
  const marks = new Uint8Array(words.length);
  for (let i = 1; i < words.length; i++) {
    const gap = source.slice(words[i - 1].end, words[i].start);
    if (/[.!?]/.test(gap) || /\n\s*\n/.test(gap)) marks[i - 1] = 4;
    else if (/[:;—]|--/.test(gap)) marks[i - 1] = 3;
    else if (gap.includes(',')) marks[i - 1] = 2;
  }
  return marks;
}
