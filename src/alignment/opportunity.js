// One-shot evidence as a causal stopping problem. The option to delay
// is valuable while a word is just arriving, costly on a short word
// about to finish. Never promote a prior display retrospectively.
export function opportunity(
  choose,
  {
    target = 0.83,
    cost = 0.0015,
    instant = 0.93,
    trend = 0.57,
    drift = 0.035,
    history = 0.28,
    solo = 0.086,
    freshness = 0.22,
    consecutive = 2,
    wait = 160,
    floor = 0.009,
    stretch = 0.42,
    past = 0.08,
    end = 0.08,
    curve = 0.08,
    quick = 0.25,
    slope = 0.3,
    watch = 0.05,
  } = {},
) {
  let last = -2,
    sent = false,
    began = 0,
    streak = 0,
    likely = 0,
    risk = 0,
    support = 0,
    steady = 0;
  let witness = -2,
    sequence = 0,
    previous = -Infinity;
  return (t, a, b, p, quiet) => {
    if (p.length !== 88) throw Error('Eight clocks required');
    const out = choose(t, a, b, p, quiet);
    out.evidence = false;
    const w = out.display;
    const outside = Math.max(p[9], p[20]);
    const missing = Math.max(p[8], p[19]);
    const off = outside + missing;
    risk += 0.13 * (off - risk);
    if (t - previous > 1050 || risk > 0.19 || quiet >= 15) {
      sequence = 0;
      witness = -2;
    }
    if (w !== null && w !== last) {
      if (w !== last + 1) {
        sequence = 0;
        witness = -2;
      }
      sent = false;
      last = w;
      began = t;
      steady = 0;
      support = 0;
      streak = 0;
    }
    let now = 0,
      soon = 0,
      next = 0,
      started = 0,
      before = 0,
      after = 0,
      near = 0;
    if (w !== null)
      for (let i = 0; i < 8; i++) {
        const d = w - ((i < 4 ? a : b) + (i % 4) - 1);
        if (!d) {
          now += p[i];
          soon += p[i + 11];
          next += p[i + 22];
          started += p[i + 33];
          before += p[i + 55];
          after += p[i + 77];
        }
        if (!d || d === 1 || d === 2) near += p[i + 66];
      }
    const joint = w !== null && Math.abs(a - b) <= 1 && Math.abs(a - w) <= 1 && Math.abs(b - w) <= 1;
    const ready =
      w !== null && quiet < 10 && out.state === 'reading' && off < 0.08 && Math.min(now, soon) > 0.28;
    likely += 0.115 * (+(ready && joint) - likely);
    streak = ready ? streak + 1 : 0;
    support = ready ? 0.73 * support + 0.27 * now : support * 0.6;
    steady = ready && joint ? steady + 1 : 0;
    if (steady >= 2) {
      if (w !== witness) sequence = witness === w - 1 && witness >= 0 ? sequence + 1 : 1;
      witness = w;
      previous = t;
    }
    if (
      sent ||
      !ready ||
      streak < consecutive ||
      support < freshness ||
      risk > drift ||
      likely < history ||
      outside > cost ||
      missing > floor
    )
      return out;
    // The unit of the action is the 10 ms observation. Require location
    // support at capture, near delivery and at the latest projected start.
    const quality = quick * now + (1 - quick - curve) * soon + curve * next;
    const entering = Math.max(0, next - now);
    const falling = Math.max(0, soon - next);
    const price =
      (joint ? 0 : solo) +
      (sequence < 2 ? 0.045 : 0) +
      watch * Math.max(0, 0.48 - near) +
      past * Math.max(0, 0.39 - before) +
      end * Math.max(0, 0.28 - after) +
      slope * Math.max(0, 0.74 - started);
    const option = trend * entering * Math.max(0, 1 - (t - began) / wait);
    const threshold = target + Math.min(option, instant - target);
    if (
      quality - price >= threshold &&
      started >= 0.65 &&
      Math.min(now, soon) >= stretch + falling * 0.17
    ) {
      out.evidence = true;
      sent = true;
    }
    return out;
  };
}
