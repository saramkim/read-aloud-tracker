import { trackingWords } from './tokenize.js';
import { phones } from '../audio/acoustic.js';
import { extend } from './spelling.js';

const letterNames =
  'EY|B IY|S IY|D IY|IY|EH F|JH IY|EY CH|AY|JH EY|K EY|EH L|EH M|EH N|OW|P IY|K Y UW|AA R|EH S|T IY|Y UW|V IY|D AH B AH L Y UW|EH K S|W AY|Z IY'.split(
    '|',
  );
const numberNames = 'Z IH R OW|W AH N|T UW|TH R IY|F AO R|F AY V|S IH K S|S EH V AH N|EY T|N AY N'.split(
  '|',
);
const rules =
  'tion SH AH N|tch CH|dge JH|igh AY|sh SH|ch CH|th TH|ph F|gh G|ck K|qu K W|ng NG|ai EY|oo UW|ea IY|ee IY|ie IY|er ER|or AO R|ow OW|ou AW|oi OY|ay EY|a AE|b B|c K|d D|e EH|f F|g G|h HH|i IH|j JH|k K|l L|m M|n N|o AA|p P|q K|r R|s S|t T|u AH|v V|w W|x K S|y Y|z Z'
    .split('|')
    .map((s) => s.split(' '));
export function fallback(key) {
  let text = key.replace(/[^a-z0-9]/g, ''),
    units = [];
  while (text.length) {
    if (/\d/.test(text[0])) {
      units.push(...numberNames[Number(text[0])].split(' '));
      text = text.slice(1);
    } else if (key.length <= 2) {
      units.push(...letterNames[text.charCodeAt(0) - 97].split(' '));
      text = text.slice(1);
    } else {
      const [part, ...sounds] = rules.find(([prefix]) => text.startsWith(prefix));
      units.push(...sounds);
      text = text.slice(part.length);
    }
  }
  return Uint8Array.from(units.length ? units : ['AH'], (u) => phones.indexOf(u));
}

export function lexicon(bytes, tree) {
  const count = new DataView(bytes.buffer, bytes.byteOffset, bytes.length).getUint32(0, true);
  if (!count || count > bytes.length / 3) throw Error('Invalid dictionary');
  const offsets = new Uint32Array(count);
  let n = 0;
  for (let i = 4; i < bytes.length; i++) if (i === 4 || !bytes[i - 1]) offsets[n++] = i;
  if (n !== count || bytes.at(-1)) throw Error('Truncated dictionary');
  function find(word) {
    let l = 0,
      r = count;
    while (l < r) {
      const m = (l + r) >> 1;
      let j = 0,
        i = offsets[m];
      while (j < word.length && word.charCodeAt(j) === bytes[i]) {
        j++;
        i++;
      }
      if (j === word.length && bytes[i] > 128) {
        const forms = [];
        while (bytes[i]) {
          const start = i;
          while (bytes[i] > 128) i++;
          if (i === start) throw Error('Empty pronunciation');
          forms.push(Uint8Array.from(bytes.subarray(start, i), (v) => v - 128));
          if (bytes[i] === 128) i++;
        }
        return forms;
      }
      if (j === word.length || (bytes[i] < 128 && word.charCodeAt(j) < bytes[i])) r = m;
      else l = m + 1;
    }
    return null;
  }

  const pronounce = extend(tree, find, fallback, phones);
  return (source) => {
    const words = trackingWords(source);
    const cache = new Map();
    const forms = words.map(({ start, end }) => {
      const key = source
        .slice(start, end)
        .toLowerCase()
        .normalize('NFKD')
        .replace(/\p{M}/gu, '')
        .replaceAll('’', "'");
      if (!cache.has(key)) cache.set(key, pronounce(key));
      return cache.get(key);
    });
    return { words, forms };
  };
}
