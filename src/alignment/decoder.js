import { acoustic } from '../audio/acoustic.js';
import { prosody } from '../audio/prosody.js';
import { dual } from './dual.js';
import { regions } from './regions.js';
import { aliases } from './ambiguity.js';
import { decision } from './select.js';

// Acoustic state is never shared across readers or a jump. The pronunciation
// graph can survive a change of position within the same passage.
export function createDecoder({ kernel, weights, alignment, pointer, choice, advisor }) {
  const { prior, config } = alignment;
  return (source, { words, forms }, start, controller) => {
    const ear = acoustic(kernel, weights);
    const prepared = {};
    let time, pitch, align, choose, disambiguate;
    let supportedAt, supportedWord;

    function seek(anchor) {
      ear.reset();
      time = 0;
      supportedAt = -Infinity;
      supportedWord = null;
      pitch = prosody();
      const restrict = regions(forms, alignment.regions);
      align = dual(pointer, forms, anchor, prior, config, restrict, prepared);
      choose = decision(alignment, choice, advisor, controller, { source, words, forms, anchor });
      disambiguate = aliases(forms, config.aliases, prepared);
    }
    seek(start);

    // Support can fire once in a visit, on any 10 ms tick. Retain its time
    // through the current packet only if the same word remains active.
    // Feedback and navigation continue to use the instantaneous decision.
    function stepPcm(pcm) {
      let result;
      for (let offset = 0; offset < pcm.length; offset += 160) {
        const samples = pcm.subarray(offset, offset + 160);
        const frame = ear.step(samples);
        const hypotheses = align(frame);
        hypotheses.spectral = frame.spectral;
        hypotheses.pitch = pitch(samples);
        time += 10;
        result = disambiguate(choose(hypotheses, time), time);
        if (result.evidence) {
          supportedAt = time;
          supportedWord = result.display;
        } else if (result.state !== 'reading' || result.display !== supportedWord) {
          supportedAt = -Infinity;
        }
      }
      // The alignment and navigation paths can resolve a repeated phrase
      // on different ticks. Preserve the warning until both agree.
      if (result.state === 'held' && result.evidence === false && result.alternatives?.length)
        return { ...result, state: 'ambiguous' };
      if (time - supportedAt < 40) result.supportAge = time - supportedAt;
      return result;
    }
    return { words, seek, stepPcm };
  };
}
