// A boundary has two sides. Test the actual initial and final phones of
// each nearby word against recent, present and predicted acoustic events.
// The next *printed* phone is known. Its future sound is never observed.
export const jointInputs = 80;

export function junction(forms, frame, center, interruption, target) {
  let j = 0;
  for (let w = center - 3; w <= center + 3; w++) {
    const phones = forms[w];
    if (!phones) {
      target.fill(0, j, j + 8);
      j += 8;
      continue;
    }
    const a = phones[0],
      b = phones[phones.length - 1];
    for (const group of [frame.late, frame.now, frame.forecast]) {
      target[j++] = phone(group[a]);
      target[j++] = phone(group[b]);
    }
    target[j++] = phone(frame.before[a]);
    target[j++] = phone(frame.after[b]);
  }
  for (const r of frame.remaining) target[j++] = Math.round(r * 126);
  for (const group of [frame.late, frame.now, frame.forecast]) target[j++] = phone(group[0]);
  for (const b of interruption) target[j++] = Math.round(b * 126);
  if (j !== jointInputs) throw Error('Unexpected boundary width');
  return target;
}

function phone(value) {
  return Math.round(18 * Math.log1p(800 * value));
}
