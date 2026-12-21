// Two occurrences of the same sounds can be equally well supported.
// Before their continuations diverge reserve a little probability for the
// other path, *at the same phase*. Moving probability, not adding it,
// preserves the filter's normalization. The caller has already consumed
// this frame; only subsequent evidence can confirm either continuation.

function equal(x, y) {
  if (!x || !y || x.length !== y.length) return false;
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false;
  return true;
}

export function conserve(buffer, from, to, length, ratio) {
  for (let i = 0; i < length; i++) {
    const x = buffer[from + i],
      y = buffer[to + i];
    if (y >= ratio * x) continue;
    const sum = x + y;
    const primary = sum / (1 + ratio);
    buffer[from + i] = primary;
    buffer[to + i] = sum - primary;
  }
}

export function branches(forms, text, { ratio = 0.18, span = 1, classic = true } = {}) {
  if (!(ratio > 0 && ratio <= 1 && Number.isInteger(span) && span >= 0 && span <= 6))
    throw Error('Bad ambiguity reserve');
  function same(a, b) {
    return equal(forms[a]?.[0], forms[b]?.[0]);
  }
  function copy(w, other, pointer, lattice) {
    const length = forms[w][0].length;
    if (
      pointer?.updated &&
      (!pointer.words || (pointer.words.includes(w) && pointer.words.includes(other)))
    )
      conserve(pointer.old, text.first[w], text.first[other], length, ratio);
    if (!classic || !lattice) return;
    const { graph, active, flow, gap } = lattice;
    if (active && (!active.includes(w) || !active.includes(other))) return;
    conserve(gap, w, other, 1, ratio);
    conserve(flow, graph.offset[graph.paths[w]], graph.offset[graph.paths[other]], 2 * length, ratio);
  }
  return (output, pointer, lattice) => {
    if (!output.alternatives) return;
    const w = output.display;
    for (const other of output.alternatives) {
      let j = 0;
      while (j <= span && same(w + j + 1, other + j + 1)) j++;
      if (j > span || !same(w, other)) continue;
      // Copy the still-active portion of the common sequence. Never copy
      // the first informative, differing word, nor any later word.
      for (let k = 0; k <= j; k++) copy(w + k, other + k, pointer, lattice);
    }
  };
}
