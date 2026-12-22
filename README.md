# Read Aloud Tracker

**Highlight the word someone is reading aloud.** Give Read Aloud Tracker an English passage and a stream of audio. It estimates a word index as the reader speaks, pauses, skips ahead or rereads a line. You control the page, scrolling and bookmarks.

Runs locally in a browser or Node.js. The package includes TypeScript declarations, the English model, a microphone worker and an audio worklet. No runtime dependencies, transcription service or API key.

[Live demo](https://saramkim.github.io/read-aloud-tracker/) · [Use your microphone](#use-your-microphone) · [Feed audio yourself](#feed-audio-yourself) · [API](docs/api.md) · [Measurements and limits](docs/model.md)

<img src="docs/demo.jpg" width="680" alt="The demo playing a reading of Shasta Rambles. The current word is highlighted in yellow, with playback and microphone controls above the passage.">

## Try it

[Open the demo](https://saramkim.github.io/read-aloud-tracker/) or run it locally from a checkout with Node.js 22 or later.

```sh
npm ci
npm run demo
```

The local server runs at [localhost](http://127.0.0.1:4178/). Choose **Play sample** to listen without microphone access. Or select **Use my text**, paste a few paragraphs in English and press **Start microphone**. Click a word to reset the position. With a keyboard, focus the passage, move with the arrow keys and press Enter.

A dashed outline marks your chosen starting word until the microphone picks up your reading. For dates, scores and abbreviations, see [Numbers, symbols and acronyms](docs/api.md#numbers-symbols-and-acronyms).

The demo processes audio and text on your device. By default, reloading clears pasted text. Check **Remember this text and my place in this browser** before choosing **Use text** to save one passage and an estimated word position. Anyone using the same browser profile can reopen it. To remove the saved copy, uncheck the option and choose **Use text** again. Audio is never saved. See [sample credits](NOTICE).

To host the demo yourself, run `npm run build:demo` from a clean checkout. Serve the contents of `site/` over HTTPS at the root of a site or in a subdirectory. The files include the sample, model, fonts and notices. No application server is needed.

## Install

```sh
npm install read-aloud-tracker
```

Use ESM imports. The same API works in JavaScript and TypeScript. For a site without a bundler, copy the built `dist/` directory to your site and import from `./dist/index.js`.

## Use your microphone

On HTTPS or localhost, put these controls on your page.

```html
<button id="start">Read aloud</button>
<button id="stop">Stop</button>
<p id="passage">We followed the river all the way home.</p>
<output id="status"></output>
```

In the client entry of a bundler such as Vite, wrap the suggested word in a mark. The offsets refer to the original text, including spaces and punctuation.

```js
import { createMicrophone } from 'read-aloud-tracker';

const passage = document.querySelector('#passage');
const status = document.querySelector('#status');
const text = passage.textContent;
let last = null;
let run = 0;

function report(error) {
  status.textContent = error.message;
}

const mic = createMicrophone(text, {
  onUpdate({ index }) {
    if (last === index) return;
    last = index;
    if (index === null) {
      passage.textContent = text;
      return;
    }
    const { start, end, text: word } = mic.words[index];
    const mark = document.createElement('mark');
    mark.textContent = word;
    passage.replaceChildren(text.slice(0, start), mark, text.slice(end));
  },
  onError: report,
});

document.querySelector('#start').onclick = async () => {
  const request = ++run;
  status.textContent = 'Starting…';
  try {
    await mic.start();
    status.textContent = 'Listening';
  } catch (error) {
    if (request === run) report(error);
  }
};
document.querySelector('#stop').onclick = () => {
  run++;
  mic.stop();
  status.textContent = 'Stopped';
};
```

Call `mic.stop()` when leaving the view. To start at another word, pass its zero-based index to `start`, or call `mic.seek(index)` while listening. See the [plain browser example](examples/browser.html), [TypeScript binding](examples/microphone.ts) and [React component](examples/Reader.jsx).

## Feed audio yourself

If you own the stream, send **mono 16 kHz signed PCM16**. You can use any chunk size. The example below accepts an iterable or async iterable of `Int16Array` chunks.

```js
import { loadTracker } from 'read-aloud-tracker';

const tracker = await loadTracker();

export async function follow(text, chunks, paint) {
  const session = tracker.createSession(text);
  for await (const chunk of chunks) {
    for (const { index } of session.push(chunk)) {
      paint(index === null ? null : session.words[index]);
    }
  }
}
```

Reuse the loaded tracker. Each session has independent state. Direct inference is synchronous, so use a worker for browser streams. To see [a complete Node.js example](examples/node.mjs) using the supplied recording, run `npm run build` and `npm run example` in the source checkout. For your own text and raw little-endian audio, run `node node_modules/read-aloud-tracker/examples/node.mjs passage.txt reading.s16le` in a consumer project.

## What a highlight means

`index` is a fast display suggestion. It may move backward or become `null`. `position` is a slower estimate for navigation. `evidenceTimeMs` dates new acoustic support for that position and can be wrong. A skipped word can still light up. Keep completion, scoring and saving under your application's control.

In a [replay of 26 audiobook readers](docs/model.md#optional-26-reader-comparison), the highlight moved beyond the reader's last word for 19% of the time that another voice was playing. The test uses spliced clips and automatic word boundaries. It illustrates why a highlight alone is unsafe for saving progress.

The model follows a **known text**. It cannot transcribe arbitrary conversations or distinguish a reader from another voice. Noise, accents, short words and repeated passages can cause early highlights, missed words and false jumps. Provide a manual way to return to the right word.

[API and asset hosting](docs/api.md) · [How it works, benchmarks and failure cases](docs/model.md)

## Contribute

Use `npm test` for streaming, text, signal and scoring tests. Run `npx playwright install` once, then `npm run test:browser` for local browser tests using a public recording. No physical microphone is required. Run `npm run bench` to compare tracking on the fixed fixture and `npm run verify:pack` to install the tarball offline and check both JavaScript and TypeScript consumers.

A change to the engine should include before and after measurements on the same input. Use licensed or synthetic examples. Please keep private recordings, unpublished passages and user identifiers out of issues and fixtures.

## License

The code and documentation use Apache-2.0. The learned model uses CC BY-SA 4.0. Both permit commercial use. The dictionary, sample and fonts have their own terms. Read [LICENSE](LICENSE) and [NOTICE](NOTICE) before redistributing.

These licenses do not grant third-party patent rights. If you plan to deploy the library, assess the patents applicable in your jurisdiction. Relevant publications include [US 11,526,671](https://patents.google.com/patent/US11526671B2/en#claims) and [EP 4,191,563](https://data.epo.org/publication-server/rest/v1.2/publication-dates/20251015/patents/EP4191563NWB1/document.html).
