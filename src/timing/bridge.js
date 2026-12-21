// A user can scroll and then carry on reading in the old place. Local
// evidence can briefly light a word in the viewport before it is safe
// to replace the active decoder. These proposals never carry evidence.
export function bridge({ preview = 0.68, confidence = 0.91, hold = 2 } = {}) {
  let last,
    run = 0,
    point,
    age = 0,
    stale = 0,
    accepted = false;
  return ({ target, trust, voice, aligned = trust, peak = 0 }) => {
    const audible = target != null && voice > 0.5;
    const contiguous = last != null && target >= last && target <= last + 1;
    const safe = audible && trust >= confidence;
    run = safe ? (contiguous ? run + 1 : 1) : 0;
    const first = !accepted && run >= hold;
    accepted ||= first;
    const plausible = audible && trust >= preview && aligned > 0.7 && (peak > 0.32 || contiguous);
    const advance = target != null && target >= point && target <= point + 2;
    if (first || (point == null && plausible)) {
      point = target;
      age = 1;
      stale = 0;
    } else if (point != null) {
      if (advance && trust >= (accepted ? 0.46 : preview * 0.82)) {
        if (target > point && (age > 1 || peak > 0.68)) {
          age = 0;
          point = target;
        }
        stale = 0;
      } else if (++stale >= (accepted ? 9 : 4)) {
        point = plausible || safe ? target : null;
        stale = 0;
        age = 0;
      }
      age++;
    }
    last = target;
    return { point, first, accepted };
  };
}
