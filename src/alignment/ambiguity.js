// Identical passages are not identifiable from an isolated audio prefix.
// Detect an explicit class of aliases, including primary-pronunciation
// homophones. This is conservative evidence handling, not a likelihood model.
const empty = Object.freeze([]);
function buildIndex(forms, width) {
  const n = forms.length;
  const ids = new Uint32Array(n);
  const labels = new Map();
  for (let i = 0; i < n; i++) {
    const signature = forms[i][0].join('.');
    if (!labels.has(signature)) labels.set(signature, labels.size + 1);
    ids[i] = labels.get(signature);
  }
  const next = new Int32Array(n).fill(-1);
  const head = new Map();
  function hash(j) {
    let value = 1;
    for (let k = j; k < j + width; k++) value = (Math.imul(value, 65599) + ids[k]) | 0;
    return value;
  }
  for (let i = n - width; i >= 0; i--) {
    const key = hash(i);
    next[i] = head.get(key) ?? -1;
    head.set(key, i);
  }
  return { n, ids, next, head, hash };
}

export function aliases(
  forms,
  { width = 4, history = 48, limit = 4, absence = 1050, overlap = false, settle = 0 } = {},
  prepared = {},
) {
  if (width < 2 || limit < 1 || history < width) throw RangeError('Invalid duplicate search');
  const { n, ids, next, head, hash } = (prepared.aliases ??= buildIndex(forms, width));
  let start = -1,
    last = -1,
    seen = -Infinity,
    prior = empty,
    ambiguousAt = -Infinity;
  function matches(w) {
    if (n < width) return empty;
    // Use a matching continuation as an *early warning* only. After enough
    // words the test uses already traversed positions. No audio is read here.
    const first = Math.min(n - width, Math.max(start, w - width + 1));
    // After a break, a repeated phrase can end before the first full
    // forward window. Check all windows covering the new, short history.
    // Once history spans width, there is still just one lookup.
    const stop = overlap ? Math.max(0, w - width + 1) : first;
    const edge = Math.max(start, w - history + 1);
    const alternatives = [];
    for (let left = first; left >= stop; left--) {
      search: for (let j = head.get(hash(left)) ?? -1; j >= 0; j = next[j]) {
        if (j === left) continue;
        const offset = j - left;
        if (edge + offset < 0 || alternatives.includes(w + offset)) continue;
        for (let i = Math.min(left, edge); i < left + width; i++) {
          if (ids[i] !== ids[i + offset]) continue search;
        }
        alternatives.push(w + offset);
        if (alternatives.length >= limit) return Object.freeze(alternatives);
      }
    }
    return alternatives.length ? Object.freeze(alternatives) : empty;
  }
  return (r, ms) => {
    const w = r.display;
    if (w === null) return r;
    const reset = ms - seen > absence || w < last || w > last + 2;
    if (reset) start = w;
    if (reset || w !== last) prior = matches(w);
    last = w;
    seen = ms;
    if (prior.length) {
      ambiguousAt = ms;
      return { ...r, state: 'ambiguous', evidence: false, alternatives: prior };
    }
    // The cursor can anticipate the first distinguishing word. A forecast
    // does not itself resolve the origin of the sound already heard.
    return ms - ambiguousAt < settle ? { ...r, state: 'held', evidence: false } : r;
  };
}
