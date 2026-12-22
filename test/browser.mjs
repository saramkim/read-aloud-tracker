import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium, firefox, webkit } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { serve } from '../scripts/serve.mjs';

const server = await serve();
const base = 'http://127.0.0.1:' + server.address().port;
const sample = fileURLToPath(new URL('../sample/shasta.wav', import.meta.url));

async function run(name, browserType) {
  const browser = await browserType.launch({
    headless: true,
    channel: name === 'chromium' ? 'chromium' : undefined,
    args:
      name === 'chromium'
        ? [
            '--use-fake-ui-for-media-stream',
            '--use-fake-device-for-media-stream',
            '--use-file-for-fake-audio-capture=' + sample,
          ]
        : [],
  });
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 820 } });
    const page = await context.newPage();
    const errors = [],
      requests = [],
      workers = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('response', (response) => {
      if (response.status() >= 400) errors.push(response.status() + ' ' + response.url());
    });
    context.on('request', (request) => requests.push([request.url(), request.method()]));
    page.on('worker', (worker) => workers.push(worker.url()));
    page.setDefaultTimeout(22000);
    try {
      await page.goto(base + '/');
      await page.locator('#edit:enabled').waitFor();
      await page.evaluate(() => document.fonts.ready);
      assert.equal(
        requests.some(([url]) => url.endsWith('.bin')),
        false,
      );
      assert.equal(workers.length, 0);
      assert.equal(await page.locator('#passage span').count(), 87);
      await page.locator('#edit').click();
      const editor = page.locator('textarea');
      const remember = page.locator('#remember');
      assert.equal(await remember.isChecked(), false);
      await editor.fill('Vandaag gaan we naar het strand. De zon schijnt en het is mooi weer.');
      assert.ok(await page.locator('#languageHint').isVisible());
      await page.locator('#apply').click();
      assert.equal(await page.locator('#byline').textContent(), '14 words');
      assert.equal(await page.evaluate(() => localStorage.length), 0);
      await page.reload();
      await page.locator('#edit').click();
      assert.equal(await editor.inputValue(), '');
      const passage = 'We walked through the woods until we reached the river. '.repeat(25);
      await editor.fill(passage);
      assert.ok(await page.locator('#languageHint').isHidden());
      await remember.check();
      await page.locator('#apply').click();
      await page.locator('[data-index="218"]').click();
      await page.reload();
      await page.locator('.start[data-index="218"]').waitFor();
      assert.equal(await page.locator('#count b').textContent(), '219');
      assert.ok(await page.locator('#passage').evaluate((el) => el.scrollTop > 0));
      await page.locator('#edit').click();
      assert.equal(await editor.inputValue(), passage.trim());
      assert.ok(await remember.isChecked());
      await editor.fill('Another passage for this tab only.');
      assert.equal(await remember.isChecked(), false);
      await page.locator('#editor .cancel').click();
      await page.locator('#edit').click();
      assert.ok(await remember.isChecked());
      await remember.uncheck();
      await page.locator('#apply').click();
      assert.equal(await page.locator('#count b').textContent(), '219');
      assert.equal(await page.evaluate(() => localStorage.length), 0);
      await page.evaluate(() => {
        Storage.prototype.setItem = () => {
          throw new DOMException('Full', 'QuotaExceededError');
        };
      });
      await page.locator('#edit').click();
      await remember.check();
      await page.locator('#apply').click();
      assert.match(await page.locator('#notice').textContent(), /Could not save/);
      await page.locator('[data-index="7"]').click();
      assert.equal(await page.locator('#count b').textContent(), '8');
      await page.reload();
      await page.locator('#edit:enabled').waitFor();
      assert.equal(await page.locator('#heading').textContent(), 'Shasta Rambles');
      if (name === 'chromium') {
        const report = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
          .analyze();
        assert.deepEqual(
          report.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
          [],
        );
      }

      // Some platform builds of WebKit have no Web Audio. All engines must
      // still handle a direct stream, including the verified embedded kernels.
      const direct = await page.evaluate(async () => {
        const { loadTracker } = await import('/dist/index.js');
        const model = await loadTracker();
        const text = await (await fetch('/sample/shasta.txt')).text();
        const data = await (await fetch('/sample/shasta.wav')).arrayBuffer();
        const s = model.createSession(text);
        const updates = s.push(new Int16Array(data, 44));
        return [
          updates.length,
          updates.some((u) => u.evidenceTimeMs !== null),
          updates.filter((u) => u.index >= 80).length,
        ];
      });
      assert.equal(direct[0], 1597);
      assert.ok(direct[1] && direct[2] > 10);
      if (await page.locator('#sample').isDisabled()) {
        assert.ok(await page.locator('#speak').isDisabled());
        assert.match(await page.locator('#instruction').textContent(), /unavailable/);
        console.log(name, 'direct PCM passed. Web Audio unavailable on this platform.');
        return;
      }
      await page.locator('#sample').click();
      await page.waitForFunction(
        () =>
          document.querySelector('#status').textContent === 'Playing' &&
          +document.querySelector('#count b').textContent >= 4,
      );
      await page.locator('#sample').click();
      assert.equal(await page.locator('#status').textContent(), 'Paused');
      await page.locator('#passage [data-index="63"]').click();
      assert.equal(await page.locator('#count b').textContent(), '64');
      await page.locator('#sample').click();
      await page.waitForFunction(() => +document.querySelector('#count b').textContent > 65);
      await page.locator('#restart').click();
      await page.setViewportSize({ width: 390, height: 844 });
      await page.locator('#edit').click();
      await editor.fill('a'.repeat(513));
      assert.equal(await page.locator('#apply').isDisabled(), true);
      await editor.fill('???');
      assert.equal(await page.locator('#apply').isDisabled(), true);
      await editor.fill(
        "The rain stops.\n* * *\nDon't rush! <img onerror=location.reload()> " +
          'Take your time. '.repeat(18),
      );
      await page.locator('#apply').click();
      assert.equal(await page.locator('#passage img').count(), 0);
      const word = page.locator('#passage [data-index="3"]');
      assert.equal(await word.textContent(), "Don't");
      assert.ok((await page.locator('#passage').textContent()).includes('* * *'));
      await word.click();
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('Enter');
      assert.equal(await page.locator('#count b').textContent(), '5');
      await page.locator('#size').click();
      await page.locator('#larger').click();
      await page.locator('#mode').selectOption('underline');
      assert.equal(await page.locator('#passage').getAttribute('data-style'), 'underline');
      await page.keyboard.press('Escape');
      await page.locator('#sample').click();
      assert.equal(await page.locator('#heading').textContent(), 'Shasta Rambles');
      for (const width of [320, 390, 768, 1024]) {
        await page.setViewportSize({ width, height: 800 });
        assert.equal(
          await page.evaluate(() => document.body.scrollWidth <= window.innerWidth),
          true,
        );
      }

      if (await page.locator('#speak').isDisabled()) {
        assert.match(await page.locator('#instruction').textContent(), /unavailable/);
        console.log(name, 'direct PCM and sample passed. Microphone unavailable on this platform.');
        return;
      }

      // No real microphone is requested. Keep the denial path repeatable.
      await page.evaluate(() => {
        navigator.mediaDevices.getUserMedia = async () => {
          throw new DOMException('Blocked', 'NotAllowedError');
        };
      });
      const before = workers.length;
      await page.locator('#speak').click();
      await page.locator('#notice').waitFor();
      assert.match(await page.locator('#notice').textContent(), /denied/i);
      assert.equal(workers.length, before);
      await page.locator('#restart').click();

      // Deliver a permission response after cancellation. Its live track must
      // be released without starting a second session.
      const race = await page.evaluate(async () => {
        const { createMicrophone } = await import('/dist/index.js');
        let finish,
          stopped = 0;
        navigator.mediaDevices.getUserMedia = () =>
          new Promise((resolve) => {
            finish = resolve;
          });
        const mic = createMicrophone('Hello world', { onUpdate() {} });
        const start = mic.start().catch((error) => error.name);
        mic.stop();
        finish({
          getTracks: () => [
            {
              stop() {
                stopped++;
              },
            },
          ],
        });
        const name = await start;
        return [name, stopped, mic.listening];
      });
      assert.deepEqual(race, ['AbortError', 1, false]);

      // Drive the actual microphone pipeline with silence, then release speech.
      await page.locator('#edit').click();
      const sampleText = await page.evaluate(() => fetch('/sample/shasta.txt').then((r) => r.text()));
      await editor.fill(sampleText);
      await remember.check();
      await page.locator('#apply').click();
      await page.evaluate(() => {
        navigator.mediaDevices.getUserMedia = async () => {
          const ctx = (window.silentContext = new AudioContext());
          await ctx.resume();
          const out = ctx.createMediaStreamDestination();
          const sample = ctx.createBufferSource();
          sample.buffer = await ctx.decodeAudioData(
            await (await fetch('/sample/shasta.wav')).arrayBuffer(),
          );
          sample.connect(out);
          window.beginReading = () => sample.start();
          return out.stream;
        };
      });
      await page.locator('[data-index="23"]').click();
      await page.locator('#speak').click();
      await page.locator('#status[data-active]').waitFor();
      for (const index of [23, 0]) {
        if (!index) await page.locator('[data-index="0"]').click();
        await page.waitForTimeout(650);
        assert.equal(await page.locator('#count b').textContent(), String(index + 1));
        assert.equal(await page.locator('#status').textContent(), 'Start here');
        assert.equal(await page.locator('#passage .start').getAttribute('data-index'), String(index));
        assert.equal(await page.locator('#passage .current').count(), 0);
      }
      await page.evaluate(() => window.beginReading());
      await page.waitForFunction(() => +document.querySelector('#passage .current')?.dataset.index > 2);
      assert.equal(await page.locator('#passage .start').count(), 0);
      await page.locator('#speak').click();
      await page.evaluate(() => window.silentContext.close());
      await page.reload();
      await page.locator('#passage .start').waitFor();
      assert.ok(Number(await page.locator('#count b').textContent()) > 1);
      await page.locator('#edit').click();
      await remember.uncheck();
      await page.locator('#apply').click();
      await page.locator('#sample').click();
      await page.evaluate((isChromium) => {
        window.realCapture = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
        window.tracks = [];
        navigator.mediaDevices.getUserMedia = async (options) => {
          let stream;
          if (isChromium) stream = await window.realCapture(options);
          else {
            // Exercise the native graph in browsers without a file input flag.
            const ctx = (window.fakeContext = new AudioContext());
            await ctx.resume();
            const out = ctx.createMediaStreamDestination(),
              source = ctx.createBufferSource();
            source.buffer = await ctx.decodeAudioData(
              await (await fetch('/sample/shasta.wav')).arrayBuffer(),
            );
            source.connect(out);
            source.loop = true;
            source.start();
            stream = out.stream;
          }
          window.tracks.push(...stream.getTracks());
          return stream;
        };
      }, name === 'chromium');
      await page.locator('#speak').click();
      await page.waitForFunction(() => +document.querySelector('#count b').textContent > 2);
      await page.locator('#passage [data-index="44"]').click();
      await page.locator('#speak').click();
      assert.ok(await page.evaluate(() => window.tracks.every((t) => t.readyState === 'ended')));
      await page.locator('#restart').click();
      await page.locator('#speak').click();
      await page.locator('#status[data-active]').waitFor();
      await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
      assert.equal(
        await page.evaluate(
          () => window.tracks.length === 2 && window.tracks.every((t) => t.readyState === 'ended'),
        ),
        true,
      );

      assert.ok(workers.some((url) => url.endsWith('/tracker.worker.js')));
      assert.ok(requests.some(([url]) => url.endsWith('/english.bin')));
      if (name === 'chromium') {
        // Stop capture even if an in-flight model request never completes.
        let unblock;
        const gate = new Promise((resolve) => {
          unblock = resolve;
        });
        const pending = context.waitForEvent('request', (req) =>
          req.url().endsWith('/english.bin'),
        );
        await context.route('**/assets/english.bin', async (route) => {
          await gate;
          await route.abort().catch(() => {});
        });
        try {
          await page.evaluate(async () => {
            const Audio = window.AudioContext;
            window.AudioContext = class extends Audio {
              constructor(...args) {
                super(...args);
                window.interruptedContext = this;
              }
            };
            const { createMicrophone } = await import('/dist/index.js');
            const mic = createMicrophone('This is a test.', { onUpdate() {} });
            mic.start().then(
              () => {
                window.failure = 'unexpected success';
              },
              (error) => {
                window.failure = error.message;
              },
            );
            window.AudioContext = Audio;
          });
          await pending;
          await page.evaluate(() => window.interruptedContext.suspend());
          await page.waitForFunction(() => window.failure, {}, { timeout: 3000 });
          assert.deepEqual(
            await page.evaluate(() => [window.failure, window.tracks.at(-1).readyState]),
            ['Audio capture interrupted', 'ended'],
          );
        } finally {
          unblock();
          await context.unroute('**/assets/english.bin');
        }
        // A missing or mismatched model must also close an already-open mic.
        let corrupt = false;
        await context.route('**/assets/english.bin', (route) => {
          corrupt = true;
          return route.fulfill({ status: 200, body: 'wrong version' });
        });
        const failure = await page.evaluate(async () => {
          const { createMicrophone } = await import('/dist/index.js');
          const mic = createMicrophone('Can you hear me?', {
            onUpdate() {},
            assets: '/dist/assets',
          });
          const message = await mic.start().then(
            () => null,
            (error) => error.message,
          );
          return [message, mic.listening, window.tracks.at(-1).readyState];
        });
        assert.match(failure[0], /checksum/);
        assert.deepEqual(failure.slice(1), [false, 'ended']);
        assert.equal(corrupt, true);
      }
      console.log(name, 'passed', requests.length, 'local requests');
    } finally {
      assert.deepEqual(errors, []);
      assert.deepEqual(
        requests.filter(([url, method]) => method !== 'GET' || new URL(url).origin !== base),
        [],
      );
    }
  } finally {
    await browser.close();
  }
}
try {
  for (const name of process.argv.length > 2
    ? process.argv.slice(2)
    : ['chromium', 'firefox', 'webkit'])
    await run(name, { chromium, firefox, webkit }[name]);
} finally {
  server.close();
}
