// Decide which word can still receive a useful interval. For a transition
// to a new occurrence consider both skipping a short one in between and
// the chance of arriving too early. With no decoder output, the decision
// must also beat the option of leaving the display empty.
export function timing(
  anchor,
  count,
  {
    risk = 1.8,
    expiry = 0.48,
    brief = 0.3,
    distance = 0.8,
    rescue = 0.33,
    away = 0.78,
    caution = 0.68,
    jump = 3,
    credit = 0.22,
    forecast = 0.03,
    back = 1.7,
    step = 40,
  } = {},
) {
  let held = anchor,
    shown = null,
    age = 10,
    dark = 0,
    streak = 0,
    previous = null;
  return (record) => {
    const { display, center, p, outside, gap } = record;
    dark = display == null ? dark + step / 40 : 0;
    const home = display ?? held;
    const distant = Math.abs(center - home) > 3;
    const shifted = Math.abs(home - held) > 3;
    let best = null,
      score = -Infinity,
      prior = 0,
      skipped = 0;
    if (!distant || display == null) {
      for (let w = center - 3, j = 0; j < 42; j += 6, w++) {
        if (j >= 12) prior += p[j - 10];
        if (j >= 6 && w > held + 1) skipped += p[j - 2];
        if (w < 0 || w >= count || (display != null && Math.abs(w - home) > 3)) continue;
        const d = w - held;
        const force = shifted || (Math.abs(d) > 3 && distant);
        const change = d !== 0;
        let value = p[j] + credit * p[j + 2] + forecast * p[j + 5];
        if (change) {
          value += expiry * p[j + 4] + 0.05 * p[j + 3] - 0.04;
          if (shown != null && age < 2) value -= brief;
          if (d < 0 && !force) value -= back;
          else value -= risk * p[j + 1] + distance * prior + (force ? 0 : 0.57 * skipped);
        }
        if (value > score) {
          score = value;
          best = w;
        }
      }
    } else if (display != null) best = !shifted && display < held && age < 7 ? held : display;
    if (display == null && best != null) {
      const j = (best - center + 3) * 6;
      const margin = p[j] - 0.9 * p[j + 1] - 0.25 * p[43];
      const consistent = previous != null && best >= previous && best <= previous + 1;
      streak = margin >= rescue && gap <= caution ? (consistent ? streak + step / 40 : step / 40) : 0;
      previous = best;
      const far = Math.abs(best - held) > 2;
      const enough = far
        ? streak >= jump && margin > away
        : (margin > rescue || (shown === best && margin > 0.17)) &&
          gap < caution &&
          (dark <= 15 || streak >= 2) &&
          (outside < 0.7 || margin > 0.55);
      if (!enough) best = null;
    } else {
      previous = best;
      streak = 0;
    }
    if (best != null) held = best;
    age = best === shown ? age + step / 40 : step / 40;
    return (shown = best);
  };
}
