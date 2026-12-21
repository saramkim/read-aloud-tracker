# How Read Aloud Tracker works

The tracker estimates one point in a supplied English text. It uses the words on either side of a potential match to help tell similar sounds apart. It never has to generate a transcript. It has access to the whole text and only the audio supplied so far.

## One word, two decisions

1. **Prepare the text.** The tokenizer preserves source offsets. A compact pronunciation dictionary and learned spelling rules generate possible phone sequences. A word such as a year can have more than one pronunciation while keeping one display index.
2. **Listen.** Every 10 ms, the acoustic front end examines a 25 ms window ending at the newest sample. A time-delay neural network uses log-mel features and prior frames. Three local WebAssembly SIMD kernels handle acoustic inference, matrix operations and whole-text search.
3. **Find a place.** A local alignment follows the likely path. A faster alternative and a whole-text search can propose a new location. Repeated phrases, gaps and jumps require extra checks. An optional manual viewport hint can start a competing alignment while the previous path continues.
4. **Decide when to paint.** Every 40 ms, the decoder gives a navigation position and the time of any fresh supporting cue. A timing model supplies a faster estimate halfway through that cycle as well. This can make a highlight appear early. Nothing the app paints is fed back as proof of reading.

The worklet handles microphone conversion. The worker owns inference. The UI decides what to highlight, when to scroll and whether to retain a position. The [API](api.md) also supports callers that own their PCM stream.

## Where it fails

- **Skips and silence.** Anticipation can highlight a word the reader never says, particularly at the start of a pause. Even a fresh acoustic cue can be wrong.
- **Repeated passages and large moves.** Near-identical lines can pull tracking to the wrong occurrence. A change of viewport can help a genuine move or provoke a false one. Use an explicit seek for reliable manual correction.
- **Other voices.** Another person reading similar words can move the tracker. Silence, unrelated speech and microphone noise can all produce false indications. There is no speaker verification.
- **Pronunciation.** The model was built primarily from English audiobook speech. A name, abbreviation, unfamiliar accent, child reader or code-switch can change performance. Numeric and compound-word readings are approximate. The model has no validated role in fluency assessment.
- **Long input.** Parts of the search scale with the number of phones. Extra paths consume time and memory after a gesture. Start with a passage or chapter and measure on target hardware. A manual page change can open a new session with a new text. The demo limits custom text to 5,000 words.

A position is reversible. Never treat the largest index reached as a completion percentage.

## Run the benchmark

From a checkout, run `npm ci` and `npm run bench`. For a machine-readable result, build first and run `node --expose-gc bench/run.mjs --json`. The benchmark makes no network requests and does not need audio hardware.

The fixture joins three public Mini LibriSpeech clips into 31.94 seconds of speech and pauses. It uses the 87-word passage from the demo. Reference word intervals come from [Lugosch's LibriSpeech TextGrids](https://doi.org/10.5281/zenodo.2619474). They cover **26.98 seconds** of the original recording. The labels are automatic and can be wrong.

These are regression examples for **one speaker**. All five runs reuse the same words or audio. They do not estimate typical accuracy or a probability of success for a new reader.

| Audio | Exact time | Early pairs | Behind by 2+ | Wrong by 4+ | Missed words | Recovery |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Original, clips 1–2–3 | 91.92% | 2/86 | 0% | 0% | 0/87 | — |
| Same with seeded noise | 85.25% | 2/86 | 0% | 0% | 1/87 | — |
| Two seconds of silence between 1 and 2 | 92.34% | 1/63 | 0% | 0% | 0/64 | 360 ms |
| Skip from 1 to 3 | 88.89% | 1/51 | 1.75% | 1.75% | 1/53 | 770 ms |
| Reread, clips 1–2–1 | 91.16% | 1/92 | 0% | 1.04% | 1/94 | 900 ms |

Each run starts at word zero with the full original text. The engine receives no edit times, reference intervals or viewport hints. The sample player uses labels only to seek on request. Neither inference path reads the labels. In the five runs there were zero large wrong jumps under the narrow definition below. Remaining at an old location after an edit can still give a large error without a jump.

**How much do the reference times matter?** Run `node --expose-gc bench/run.mjs --ctc` to score the same predictions against a second alignment. Offline wav2vec 2.0 CTC alignment of the known transcript covers just **17.06 seconds**. Many transitions are excluded. On the original audio, exact overlap rises to 98.89% while 15 of 86 pairs become early. A higher score under different labels does not mean the tracker improved.

### Optional 26-reader comparison

Use the original [Mini LibriSpeech dev-clean-2 archive](https://www.openslr.org/31/) and [LibriSpeech Alignments 1.0](https://doi.org/10.5281/zenodo.2619474). Both are CC BY 4.0. Download the two archives separately and keep them outside the checkout. From a built checkout with Python 3.11+ in a virtual environment, run

```sh
python -m pip install soundfile==0.13.1 numpy==2.3.5
python bench/corpus.py /path/to/dev-clean-2.tar.gz /path/to/librispeech_alignments.zip
```

The script verifies both archives by SHA-256. It does not extract files or download data. For each reader, scan utterance IDs in lexical order and use the first four consecutive clips in one chapter with matching uppercase transcripts and word tiers. Keep letters and internal apostrophes. Join the four transcripts with spaces. Start a new session at word zero for each run, without hints. Use the same four clips for all conditions.

| Condition | Exact time | Early pairs | Behind by 2+ | Wrong by 4+ | Missed words |
| --- | ---: | ---: | ---: | ---: | ---: |
| In order, 1–2–3–4 | 91.09% | 67/2,094 | 0% | 0% | 0/2,120 |
| Skip and return, 1–3–2–3–4 | 87.79% | 72/2,550 | 1.59% | 2.82% | 91/2,628 |
| Interrupted, 1–pause–2–other voice–3–4 | 89.61% | 87/2,094 | 0.03% | 0.06% | 41/2,120 |

Percentages pool labeled time across readers. Individual exact overlap ranged from 86.70% to 94.15% in order and 79.83% to 91.81% with edits. All 26 skips and 26 returns met the recovery criterion below. Median recovery was 1,062.5 ms after a skip and 875 ms after returning. No large wrong jumps met the definition in this short test. Staying at the wrong location during a move still cost time.

The interrupted case inserts two seconds of zeros, then later the first four seconds of the next reader's audio, wrapping at the end. These gaps are outside the labeled word denominator. During silence, a word beyond the last spoken one was highlighted 0.24% of the time. **During the other voice it was 19.00%.** Two acoustic cues fell inside those other-voice intervals, based on `evidenceTimeMs`. No such cues fell inside the silent intervals. The tracker cannot identify a speaker.

This is a repeatable diagnostic using clean audiobook clips, abrupt edits and automatic labels. The corpus was also used during development. These examples do not measure performance on unseen populations, spontaneous corrections, real microphones or long jumps in a book. Measure with suitable consent and licenses in the intended context.

### Scoring

The clock is in samples at 16 kHz. A suggestion becomes visible 20 ms after its packet ends, remains visible for 20 ms and cannot change earlier results. Incomplete final packets are dropped. This is a fixed presentation model. It does not measure actual sound-card or display latency.

- **Exact, blank, late2 and wrong4** are fractions of time within the reference intervals. The index must match exactly for credit. Late means at least two words behind. A large error is at least four words in either direction. A blank still counts in the denominator.
- **Early pairs** count adjacent script words where the second was displayed during or after the start of its predecessor and more than 80 ms before its own start. A pair can be early and still score exact time.
- **Misses** count reference occurrences never shown correctly during their interval. **firstMs** averages time from each word's start to its first overlapping match, capped at one second with a one-second penalty for a miss.
- **Jumps** count changes of at least four indices between successive nonblank frames that land at least four words from the reference during a labeled word.
- **Recovery** needs 80 ms of uninterrupted correct overlap on both sides of an edit, within two seconds of each side. The time reported starts at the edit destination, excludes an inserted pause and ends at the start of the first qualifying streak. A failed check reports `miss`.

### Resource use

The model is 4,916,112 bytes. Load time includes a local read, checksum, decompression, unpacking and WebAssembly compilation. Opening a session also prepares text and allocates state. The benchmark reports both times, CPU milliseconds per audio second, wall time per 20 ms packet at the 95th percentile and worst case, and process memory before loading and at peak. Peak RSS includes Node.js, the sample data, all cases and scoring. It is not the model's allocation size. Compare several fresh processes on the same idle machine. Use `npm run verify:pack` for the actual archive and installed sizes.

One local run of the five short cases on Windows with Node.js 24.18.0 and an Intel Core Ultra 5 225H measured the following. The first session had 87 words. These numbers describe this machine and run.

| What was measured | Result |
| --- | ---: |
| Read and initialize the model | 75.86 ms |
| Open the first session | 20.90 ms |
| CPU per audio second | 68.84 ms |
| Time per 20 ms packet, 95th percentile / maximum | 1.83 / 14.43 ms |
| Process RSS before load / peak | 59.85 / 172.14 MiB |

The tests simulate packet delivery as fast as possible. They omit microphone permission time, hardware input latency, thermal throttling and competing UI tasks. Measure these on the devices you support.

## Model and source

The English artifact contains quantized and floating-point weights, aggregate pause statistics, a spelling predictor and compressed pronunciation exceptions. The section lengths and digest are in `model/format.json`. The model and runtime must be upgraded together. The project supplies inference code and weights. It does not include the training corpus or a training pipeline.

Acoustic training used LibriSpeech train-clean-100. Other fitting and development inputs included additional LibriSpeech material, SpeechOcean762, automatic alignments, altered readings, competing speech and room and background mixtures. [NOTICE](../NOTICE) describes authors, terms and transformations. [LICENSE](../LICENSE) distinguishes the code, model and demo assets.

For the implementation, start with `src/core/session.js` for packet boundaries, `src/core/track.js` for the decision loop, and `src/model/load.js` for model construction. The normal build uses the checked-in binaries. To verify them, install `ziglang==0.14.1` with pip in a Python environment, then run `npm run verify:wasm`. Set `PYTHON` to its interpreter if needed. After editing the C files, use `node native/build.mjs --write` to regenerate the kernels, then rerun the tests and benchmarks.
