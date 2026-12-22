# API reference

Import `tokenize`, `createMicrophone`, `isMicrophoneSupported` and `loadTracker` from `read-aloud-tracker`. The package is ESM. It also exports the types `Word`, `Update`, `TrackingState`, `Session`, `Tracker`, `Microphone`, `MicrophoneOptions` and `LoadOptions`.

## Text and indices

`tokenize(text: string): readonly Word[]` runs synchronously without permission, audio or a model. The array and each word are frozen. A word has the original `text` and half-open UTF-16 offsets `start` and `end`. The sentence “We’re re-reading.” has three words. Contractions keep internal straight or curved apostrophes. Hyphens split words. Punctuation and whitespace stay in the source.

```js
const words = tokenize("We’re re-reading.");
console.log(words[1]); // { start: 6, end: 8, text: "re" }
```

All indices start at zero. Use the exact same source string for rendering and inference. Text made only of whitespace or punctuation yields no words. Opening it for tracking throws a RangeError. To bound the cost of one pronunciation, tracking also rejects individual words longer than 512 UTF-16 code units. Tokenization alone has no such limit. Use a new session or microphone for new text.

### Numbers, symbols and acronyms

Call `tokenize` to preview the highlight positions. One position can cover several spoken words. The model uses English pronunciations even when the input contains other languages.

| Source | Tracked words | Reading guidance |
| --- | --- | --- |
| `42` | `42` | “forty two” or “four two” |
| `1905` | `1905` | Year readings such as “nineteen oh five” can share one highlight. |
| `21st` | `21st` | “twenty first” |
| `2026-12-22` | `2026`, `12`, `22` | Write “December twenty second, twenty twenty six” in the source if that is the intended order. |
| `3:1` | `3`, `1` | For “three to one”, spell out the score to give “to” its own position. |
| `$5.50` | `5`, `50` | Spell out “five dollars and fifty cents” to track the currency and units. |
| `NASA`, `U.S.A.` | `NASA`, then `U`, `S`, `A` | Capitals alone do not force a letter-by-letter pronunciation. Separate letters with spaces or periods for individual highlights. |

The number rules cover one to nine digits, including common ordinal suffixes. They allow digit-by-digit readings with “zero” or “oh” and alternate readings for many years. Punctuation and symbols add no spoken words. If an exact reading matters, use the same expanded text for display and tracking, or map its indices back to the original text yourself.

## Microphone

`isMicrophoneSupported(): boolean` checks the browser APIs and secure context. Permission, device availability, SIMD and deployment policy are checked only when actually used.

`createMicrophone(text, options): Microphone` tokenizes immediately. It does not request permission or fetch the model. Use the following options.

| Option | Behavior |
| --- | --- |
| `onUpdate(update)` | Required. Called for every processed 20 ms packet. |
| `onError(error)` | Called on failure after startup. The microphone is released first. Defaults to reporting the error to the console. |
| `onLevel(rms)` | Optional amplitude from 0 to 1 for each input packet. It can arrive ahead of inference. |
| `assets` | Optional directory URL or string. See [deployment](#deployment). |

The returned object has `words`, `listening`, `seek`, `setViewport` and these controls.

- `await mic.start(index = 0)` requests audio and starts a fresh session. Call it directly from a click or tap. It restarts any previous run. Wait until it resolves before speaking or seeking. Errors such as `NotAllowedError` reject this promise.
- `mic.stop()` synchronously stops the tracks, terminates the worker and starts closing the audio context. It is safe during startup and safe to repeat. Cancelling a pending start rejects it with `AbortError`. A late permission grant cannot restart capture.
- `mic.listening` is true only while connected. The microphone also stops on `pagehide`. For client-side navigation, remove listeners and call `stop()` on unmount. If you want to stop when the tab is hidden, listen for `visibilitychange` as the demo does.

One microphone owns one worker. The worklet downmixes and resamples device input with a causal low-pass filter. A lost device, a stalled worker or a queue over two seconds stops the session. A user can retry with `start`. Clear any stale highlight in your own error handler.

### React, Vue and Svelte

Copy [Reader.jsx](../examples/Reader.jsx) into a React app with JSX support. It starts from a click, allows cancellation and releases the device on unmount or a change of text. The `'use client'` directive lets a Next.js App Router page import the component directly.

```jsx
import Reader from './Reader';

export default function Page() {
  return <Reader text="We followed the river all the way home." />;
}
```

For Vue and Svelte, keep the microphone local to a mounted component and call `mic.stop()` in `onUnmounted` or `onDestroy`. In any framework, avoid rendering an entire chapter fifty times per second. Keep the spans stable and update only the changed words.

## Direct audio

`const tracker = await loadTracker({ model } = {})` loads and checks one English model. Loading with no options uses the packaged asset. In the browser, `model` can be a URL or URL string. Node.js accepts a local file path or a `file:` URL and reads it without a network request. Both accept a `Uint8Array` and copy its contents before returning the promise. You can immediately reuse the buffer. Unrecognized bytes fail the SHA-256 check.

`tracker.createSession(text, { start = 0 } = {})` returns a session. The starting index supplies a prior, so it can influence early estimates. The session exposes `words`, `seek`, `setViewport` and `push`. Share a tracker across sessions, never a session across readers. Release references when done. The direct API opens no persistent devices.

`session.push(pcm: Int16Array): Update[]` accepts consecutive mono samples at 16,000 Hz. Decode the container, downmix and resample before calling. Do not pass compressed audio, a WAV header, stereo data, a Node Buffer or 32-bit Web Audio floats. After the call, the caller may reuse the input buffer. Supply actual zeros to represent a pause. Wall-clock time alone does not advance the session.

There is one update per complete 320 samples. A short chunk may return an empty array. Partial packets carry into the next call. A final partial packet produces no result. Padding it with silence adds input and can change the estimate. Submit small chunks for real-time response. Schedule batched updates against your own playback clock.

## Controls shared by both inputs

- `seek(index)` resets acoustic and navigation state, discards partial input, clears viewport hints and restarts the packet clock at the selected word. An active microphone ignores queued results from before the seek.
- `setViewport(first, last)` supplies an **inclusive** word interval after deliberate manual scrolling. The local search considers up to 192 consecutive words. Wider hints do not start this search. A hint is a suggestion. The engine can stay elsewhere. Use `setViewport(null)` to withdraw it. Avoid sending a hint on every paint, on automatic scrolls or on layout changes. A hint between full decisions takes effect after the current 40 ms block. If several arrive during that block the most recent wins.
- Out-of-range, inverted and non-integer indices throw RangeError. On the microphone these controls require a completed start. For an explicit click on a word, prefer `seek` over a viewport hint.

## Updates

| Field | Meaning |
| --- | --- |
| `timeMs` | End time of the packet since start or seek, in audio milliseconds. Excludes startup, device and rendering delay. |
| `index` | Suggested highlight index, or `null` to clear. A nullable zero-based number. |
| `position` | Navigation position from the latest full decision, or `null`. Can differ from `index`. |
| `state` | Status of that full decision. See below. |
| `interim` | True for the first 20 ms of each 40 ms decision. Only the display estimate can advance. |
| `evidenceTimeMs` | Timestamp of a new acoustic cue for `position` within this 40 ms block. `null` without a new cue and on all interim packets. It never refers to a different `index`. |
| `held` | An interim hint-resolution step kept the preceding highlight. Independent of the state named `held`. |

`reading` means the decoder has a current reading hypothesis. `held` retains an earlier position without fresh support. `silent` indicates a quiet interval. `off_text` indicates that the audio does not appear to match. `uncertain` includes startup and unresolved location. `ambiguous` indicates competing occurrences of similar text. These are estimates. A state alone cannot establish who spoke or which words were completed.

The acoustic model checks for support every 10 ms. A cue may arrive once per visit to a word, up to 30 ms before the full update. It is reported only if the position remains continuously active through that decision. A cue exactly on the last tick has `evidenceTimeMs === timeMs`. Null means there is no fresh cue, even if the position remains likely. Do not wait for a second cue on the same word.

For example, an app could highlight `index`, require stable `position` across several full decisions before scrolling, and save only on explicit user action. The library does not save progress or decide completion. Keep manual controls available.

## Deployment

Use a current browser with WebAssembly SIMD, Web Crypto, DecompressionStream and ES modules. The microphone additionally needs Web Audio, AudioWorklet, module workers and MediaDevices. Use HTTPS or localhost. Node.js 22+ supports the direct API. The package targets little-endian machines.

The browser entry defers inference. A browser bundler that handles static `new URL(..., import.meta.url)` references can copy and fingerprint the assets automatically. With standard ESM hosting, keep every file in `dist/` together. If your build tool moves or inlines files incorrectly, copy `node_modules/read-aloud-tracker/dist/assets/` **unchanged** to a public, same-origin directory. Include LICENSE, NOTICE and the applicable license texts with the distribution.

```js
const assets = new URL('/reading/0.1.0/', location.origin);
const mic = createMicrophone(text, { assets, onUpdate: render });
// For direct input in a browser
const tracker = await loadTracker({ model: new URL('english.bin', assets) });
```

The directory must contain `english.bin`, `tracker.worker.js` and `pcm.worklet.js`. These files can also be resolved via the package subpath `read-aloud-tracker/assets/*`. Use the matching three files from the same version. Do not serve HTML fallback pages for missing files. Use a JavaScript MIME type for both scripts and `application/octet-stream` for the binary.

A local-only Content Security Policy can allow `script-src 'self' 'wasm-unsafe-eval'`, `worker-src 'self'` and `connect-src 'self'`. Apply the necessary policy to both the page and worker responses. Embedded pages also need microphone permission from their parent. Cache assets under versioned URLs. Clients can operate offline once the application and these assets are available locally. The library does not install a service worker.

## Data handling

The supplied code has no telemetry, speech service, persistence or upload endpoint. Browser fetches are for static resources. Web hosts can still see normal file requests. Audio and text flow through the caller's process or its local worker. Your own callbacks and infrastructure determine what leaves the app.
