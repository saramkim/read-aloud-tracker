// A leaf emits zero, one or two phones. Questions compare one surrounding
// character with a letter or an end marker. The two children of a split
// are addressed in depth-first order. No dictionaries are created per word.
export function readTree(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.getUint32(0, true) !== 0x7067326d) throw Error('Invalid pronunciation model');
  return (word) => {
    if (!/^[a-z]{3,}$/.test(word)) return null;
    const emitted = [];
    for (let i = 0; i < word.length; i++) {
      let pos = view.getUint32(4 * (word.charCodeAt(i) - 96), true);
      for (;;) {
        const test = view.getUint16(pos, true);
        if (test >= 0x8000) {
          const code = test - 0x8000;
          if (code >= 40) emitted.push(Math.floor(code / 40));
          if (code) emitted.push(code % 40);
          break;
        }
        const q = i + (test >> 5) - 4;
        const letter = q < 0 || q >= word.length ? 0 : word.charCodeAt(q) - 96;
        pos += letter === (test & 31) ? 4 : view.getUint16(pos + 2, true);
      }
    }
    return emitted.length ? Uint8Array.from(emitted) : null;
  };
}

const small =
  'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(
    ' ',
  );
const tens = 'zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
const ordinals = {
  one: 'first',
  two: 'second',
  three: 'third',
  five: 'fifth',
  eight: 'eighth',
  nine: 'ninth',
  twelve: 'twelfth',
};

function cardinal(n) {
  if (n < 20) return [small[n]];
  if (n < 100) return n % 10 ? [tens[Math.floor(n / 10)], small[n % 10]] : [tens[n / 10]];
  const [scale, name] =
    n >= 1000000 ? [1000000, 'million'] : n >= 1000 ? [1000, 'thousand'] : [100, 'hundred'];
  return [...cardinal(Math.floor(n / scale)), name, ...(n % scale ? cardinal(n % scale) : [])];
}

// Keep a single visible source position. Years and digit strings can be
// pronounced differently, so emit alternate paths to the alignment graph.
export function numbers(key) {
  const parts = /^(\d{1,9})(st|nd|rd|th)?$/.exec(key);
  if (!parts) return [];
  const digits = parts[1],
    n = Number(digits);
  const general = cardinal(n);
  if (parts[2]) {
    const end = general.pop();
    const special = Object.hasOwn(ordinals, end)
      ? ordinals[end]
      : end.endsWith('y')
        ? end.slice(0, -1) + 'ieth'
        : end + 'th';
    return [[...general, special]];
  }
  const byDigit = Array.from(digits, (x) => small[Number(x)]);
  const oh = byDigit.map((x) => (x === 'zero' ? 'oh' : x));
  const answers = [];
  if (digits.length === 4 && n >= 1000 && n < 2100 && n % 1000 !== 0) {
    const last = n % 100;
    const year = [
      ...cardinal(Math.floor(n / 100)),
      ...(last >= 10 ? cardinal(last) : last > 0 ? ['oh', small[last]] : ['hundred']),
    ];
    if (n < 2000 || n >= 2010) answers.push(year, general);
    else answers.push(general, year);
  } else if (!/^0\d/.test(digits)) answers.push(general);
  answers.push(byDigit, oh);
  return answers;
}

export function extend(tree, find, fallback, phones) {
  const predict = readTree(tree);
  function root(key) {
    return find(key) ?? [predict(key) ?? fallback(key)];
  }
  const sib = new Set(['S', 'SH', 'Z', 'ZH', 'JH', 'CH']);
  const unvoiced = new Set(['P', 'T', 'K', 'F', 'TH']);
  return (key) => {
    const listed = find(key);
    if (listed) return listed;
    const paths = numbers(key);
    if (paths.length) {
      const seen = new Map();
      for (const words of paths) {
        const x = Uint8Array.from(words.flatMap((w) => [...root(w)[0]]));
        seen.set(x.join('.'), x);
      }
      return [...seen.values()];
    }
    if (/^[a-z]+'s$/.test(key)) {
      return root(key.slice(0, -2)).map((base) => {
        const c = phones[base.at(-1)];
        const more = sib.has(c) ? ['IH', 'Z'] : [unvoiced.has(c) ? 'S' : 'Z'];
        const word = new Uint8Array(base.length + more.length);
        word.set(base);
        word.set(
          more.map((t) => phones.indexOf(t)),
          base.length,
        );
        return word;
      });
    }
    return root(key);
  };
}
