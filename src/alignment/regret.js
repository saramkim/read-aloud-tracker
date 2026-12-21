// Price a change by the recent regret for *each competing occurrence*.
// The best missed run ending at k either just started, stayed at k,
// or reached k from k-1. No accumulation across discontinuous jumps.
// Previously published actions are immutable. Only the costs persist.

export function regret(n, anchor, options = {}) {
  const {
    decay = 0.86,
    advance = 0.79,
    exit = 1.22,
    enter = 0.47,
    distant = 1.92,
    mixed = 1.52,
    undo = 1.42,
    step = 0.023,
    lead = 0.33,
    wait = 0.42,
    abstain = 0.038,
    protect = 0.4,
    discount = 0.54,
    coast = 335,
    blank = 40,
    release = 0.41,
    long = 0.28,
    still = 0.45,
    lost = 0.34,
  } = options;
  const weights = [0.105, 0.81, 0.085, 0];
  let ids = new Int32Array(8),
    old = new Int32Array(8);
  let price = new Float64Array(8),
    prev = new Float64Array(8);
  const match = new Float64Array(8);
  const { retrace, uphill, arrival, echo } = options.dwell;
  old.fill(-1);
  let held = anchor,
    prior = -1,
    shown = false,
    changed = -Infinity;
  let silence = 0,
    off = 0,
    alarm = 0,
    contact = -Infinity;
  return (t, a, b, p, quiet) => {
    if (p.length !== 88) throw Error('Regret requires eight forecasts');
    let before = 0,
      resume = 0,
      started = 0;
    for (let j = 0; j < 8; j++) {
      const k = (j < 4 ? a : b) + (j % 4) - 1;
      ids[j] = k < 0 || k >= n || (j >= 4 && k >= a - 1 && k <= a + 2) ? -1 : k;
      match[j] =
        weights[0] * p[j] + weights[1] * p[j + 11] + weights[2] * p[j + 22] + weights[3] * p[j + 77];
      if (ids[j] === held || ids[j] === held - 1) before += p[44 + j];
      if (ids[j] === held) {
        resume += p[44 + j];
        started += p[33 + j];
      }
    }
    const away = 0.24 * p[9] + 0.56 * p[20] + 0.2 * p[31];
    const outside = 0.44 * p[8] + 0.56 * p[19];
    const gap = 0.42 * p[10] + 0.58 * p[21];
    const inactive = t - contact;
    off += 0.13 * (away - off);
    silence += 0.1 * (gap - silence);
    const reject = abstain + exit * (0.28 * off + 0.72 * away) + lost * outside + 0.045 * gap;
    const value = (k) => {
      let v = 0;
      for (let j = 0; j < 8; j++)
        if (ids[j] >= 0) {
          const d = Math.abs(ids[j] - k);
          v += (d === 0 ? 1 : d === 1 ? 0.08 : d >= 4 ? -protect : 0) * match[j];
        }
      return v;
    };
    let best = -Infinity,
      pick = -1,
      top = -Infinity;
    const keep = value(held);
    for (let j = 0; j < 8; j++) {
      const word = ids[j];
      price[j] = 0;
      if (word < 0) continue;
      const delta = word - held,
        next = delta === 1;
      const v = delta ? value(word) : keep;
      top = Math.max(top, v);
      let past = 0,
        soon = 0,
        credit = 0;
      for (let i = 0; i < 8; i++)
        if (ids[i] >= 0) {
          const d = ids[i] - word;
          if (d === 0 || d === -1) past += p[55 + i];
          if (d === 0 || d === 1) soon += 0.6 * p[22 + i] + 0.4 * p[77 + i];
        }
      // Neighbourhood support can bridge a pause, never prove the word.
      const support = 0.4 * (past + 0.65 * p[65]) + 0.6 * (soon + 0.42 * p[32] + 0.28 * p[87]);
      const detour = Math.abs(delta) >= 3;
      const joint = Math.abs(a - b) <= 1 && Math.abs(word - a) <= 1 && Math.abs(word - b) <= 1;
      // A backstep shortly after advancing may just be a late estimate of
      // the earlier word. Discount it if the two onset forecasts support
      // the current highlight or a forward move is still probable.
      let doubt = 0;
      if (delta === -1 && shown && retrace) {
        const recent = Math.max(0, 1 - (t - changed) / 280);
        doubt = retrace * (0.56 * resume + 0.22 * started + 0.22 * recent);
      } else if (next && shown && uphill) {
        doubt = uphill * (0.6 * resume + 0.4 * started);
      }
      const regret =
        v - Math.max(reject, delta && shown ? keep : 0) - (next && shown ? lead * before : 0) - doubt;
      if (quiet >= 13 || away + outside > 0.68) continue;
      for (let i = 0; i < 8; i++) {
        if (old[i] === word) credit = Math.max(credit, prev[i]);
        if (old[i] === word - 1 && word > 0) credit = Math.max(credit, advance * prev[i]);
      }
      const fee = !delta ? 0 : next ? step : detour ? distant : delta < 0 ? undo : undo * 0.54;
      const surprise = joint ? 1 : mixed;
      const penalty =
        fee * (next ? 1 : surprise * (shown && inactive < 180 ? 1 : discount)) +
        (shown ? 0 : enter) +
        (word === prior ? Math.max(0, 1.2 - (t - changed) * 0.008) : 0);
      const trust = 1 + long * (0.72 - support);
      const cost =
        penalty * trust +
        (!shown ? arrival * (away + outside + 0.35 * gap) : 0) +
        (delta === -1 && shown ? echo * Math.max(0, 1 - (t - changed) / 290) : 0);
      price[j] = Math.max(0, Math.min(cost + 0.08, regret + decay * credit));
      if (regret <= 0 || price[j] < cost || (next && shown && before > wait)) continue;
      const rank = v + still * (price[j] - cost) + 0.06 * support;
      if (rank > best) {
        best = rank;
        pick = word;
      }
    }
    alarm = Math.max(
      0,
      Math.min(3, 0.83 * alarm + away + 0.62 * outside - 0.32 * Math.max(0, top) - 0.07),
    );
    const live = pick >= 0 && alarm < 1.1;
    if (live) {
      if (held !== pick || !shown) {
        if (held !== pick) {
          prior = held;
          changed = t;
        }
        held = pick;
        price.fill(0);
      }
      shown = true;
      contact = t;
    } else if (
      quiet >= blank ||
      alarm >= 1.48 ||
      off > release ||
      inactive > coast ||
      (inactive > 110 && keep < 0.015 && top > 0.38 && silence < 0.7)
    ) {
      shown = false;
    }
    const swap = old;
    old = ids;
    ids = swap;
    const tmp = prev;
    prev = price;
    price = tmp;
    const state = shown
      ? live
        ? 'reading'
        : 'held'
      : quiet >= 12
        ? 'silent'
        : away > 0.4
          ? 'off_text'
          : 'uncertain';
    return { display: shown ? held : null, evidence: false, state };
  };
}
