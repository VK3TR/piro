- `npm test` runs every test that needs no hardware. It must pass before
  a commit. It runs each `test/*.test.js` and `test/*.test.mjs` file in
  its own process (`test/run-all.js`), carries on after a failure, and
  lists the failures at the end. A new test file is picked up by its
  name; there is no list to edit.
- `npm test -- deepcw lan` runs only the files whose names contain one of
  the words given.
- GitHub Actions runs the same tests on every pull request and every push
  to `main`, on Node 20 and 22 (`.github/workflows/test.yml`). It uses
  `npm run test:ci`, which runs a failed file once more. A file that
  passes the second time is shown as a "flaky" warning; one that fails
  both times fails the check. `TEST_RETRIES=0` turns the retry off.
- `test/manual-tty-ui.js` drives the real web app in headless Chromium
  against a real ControlServer with a stub radio, with several browsers at
  once. It is not part of `npm test`; run it for any UI change. It needs
  Playwright (set `NODE_PATH` to a Playwright install) and `CHROMIUM_PATH`.
  `test/manual-audio-ui.js` does the same for compressed audio and the
  squelch.
- The other `test/manual-*.js` scripts talk to a real radio (see
  [Hardware diagnostics](Hardware-Diagnostics)).
- Nothing counts as tested on air until it has been used on the air. The
  docs say "not tested on air" for anything that transmits until then.

The test files:

```
  icom-lan-core.test.js   the IC-7300MK2 LAN driver against a local UDP
                           stand-in radio: packets, login, the CI-V time-out
                           (0032) check that blocks transmitting, audio
                           drain on PTT-off, link loss, and CW paddle
                           elements skipping the 0032 and mode reads within
                           a burst
  lan-startup.test.js     the server started with CIV_CONNECTION=lan, in its
                           own process: the LAN settings are checked, the
                           time-out warning reaches every browser, a lost
                           link exits non-zero so systemd restarts it, a
                           VARA CQ is sent over the stand-in radio,
                           shutdown cannot rekey after emergency PTT off,
                           malformed mic packets are rejected while keyed,
                           the rigctl port reads and tunes the radio, and
                           a client of the Icom LAN server reaches the
                           radio through PiRO while PiRO is paused
  emergency-unkey.test.js queued and later PTT, CW text and tuner starts
                           cancelled by emergency unkey, over USB and LAN;
                           OFF, STOP and settings cleanup still work
  rigctl-server.test.js   the Hamlib-style rigctl port with a real
                           ControlServer: rigctld's replies byte for byte,
                           mode and DATA mode, levels as the browser shows
                           them, changes refused while transmitting, PTT
                           only when allowed and released on disconnect,
                           and Hamlib's own client (rigctl -m 2) if
                           installed
  radio-answering.test.js the radio stopping answering CI-V: said only
                           after 3 timeouts in a row with no answer for a
                           while, once, and cleared by the next answer;
                           ControlServer's event and snapshot; and the
                           optional restart (radio-watch.js)
  icom-lan-server.test.js the Icom LAN server with PiRO's own LAN client
                           and a stand-in IC-7300 on a real CivDriver:
                           login, PiRO paused and refusing everything, CI-V
                           both ways without the USB echo, scope data,
                           audio both ways, one client at a time, unkeying
                           when the client leaves or goes quiet, the
                           10-minute limit, the codecs, and PiRO's own MK2
                           driver through it
  frame.test.js           unit tests for CI-V framing/BCD, no hardware needed;
                           numbers that would encode as garbage are refused
  scope.test.js           unit tests for scope waveform decoding/reassembly,
                           synthetic frames, no hardware needed
  rx-ant.test.js          MK2 receive antenna wire format and TX guard
  civ-driver.test.js      CivDriver integration tests against a fake serial
                           transport: request/reply matching (incl. the
                           subCmd disambiguation fix), scope-line wiring,
                           scope span/mode/band-range commands, and the
                           emergency PTT off sent ahead of the queue;
                           the queue: PTT off goes before polling but never
                           before an earlier PTT on, late OK/NG replies are
                           dropped, and the queue limit
  data-mode-guard.test.js DATA mode confirmed before PTT (read back, retried,
                           settle time) and watched during a transmission
  ws-server.test.js       integration test for the control layer, stubbed
                           CivDriver, no hardware needed; also PTT released
                           when its browser disconnects or misses pings,
                           the WebSocket Origin check, the message size
                           limit, setFrequency refusing bad numbers, and
                           backpressure (live frames skipped for a browser
                           that is behind, pictures and JSON never; a real
                           stalled client keeps the server's backlog at the
                           limit while another gets every frame)
  pcm-framer.test.js      unit tests for PCM frame accumulation
  opus-codec.test.js      real Opus encode/decode round-trip tests (WASM,
                           no hardware needed)
  audio-codec.test.mjs    compressed audio shared by browser and server:
                           ADPCM round trip and edge cases, the streaming
                           resampler (counts, level, anti-aliasing), frame
                           buffering, and which page addresses count as LAN
  voice-squelch.test.js   the voice squelch on synthetic radio audio: shut
                           on noise (with AGC swings and static crashes),
                           a carrier, a keyed carrier and two beating
                           carriers; open from the start of an over at 10,
                           0 and -3 dB SNR and when mistuned, shut 1.5 s
                           after; the output exact and click-free
  mixer.test.js           unit tests for the ALSA mixer helper against an
                           injected fake execFile, no real amixer needed
  audio-bridge.test.js    integration test for the audio bridge: raw PCM,
                           per-browser Opus and ADPCM (sizes, the tone
                           decoded back, mic audio decoded and resampled,
                           encoders only while wanted, RADE's muted path,
                           all three formats sent through backpressure),
                           and the startup volume-maximizing behavior: real
                           WebSocket, fake ALSA I/O, tagged binary frame format
  audio-mic-boundary.test.js microphone sample alignment, packet size and
                           contained playback/observer errors
  scope-bridge.test.js    integration test for the scope bridge: real
                           WebSocket, tagged binary frame encode/decode
                           round-trip, coexistence with audio frames
  static-server.test.js   static file server tests: content types, 404s,
                           path-traversal protection, malformed URLs (400,
                           server keeps running)
  login-proxy.test.js     the login: off by default (no login needed);
                           with LOGIN_PROXY on, loopback only, 401 without
                           a signed-in user, the logged-out page the only
                           exception, WebSocket only on /, unsafe settings
                           refused; WS_HOST; idleLogout in the snapshot;
                           the service worker (page loads from the network
                           first, cache offline, /oauth2/ never handled)
  idle-logout.test.mjs    the browser's idle logout with a fake clock
                           (warning, tap, logout once, a phone that slept)
                           and its login check after failed connects
  tls-server.test.js      confirms the server actually works over
                           HTTPS/WSS when TLS_CERT_PATH/TLS_KEY_PATH are set
  lan-paddle-preparation.test.js  native CW cold preparation, scheduled edges and preparation cancellation
  cw-reverse-mode.test.js  real driver reverse-CW text/paddle support and non-CW rejection
  vara-release-order.test.js  VARA QSY waits for confirmed release, failures and link replacement
  run-all.js              not a test: runs every *.test.js and *.test.mjs
                           file (npm test); with npm run test:ci, a failed
                           file is run once more
  readme-version.test.js  checks the README's "Current build" number matches
                           CACHE_NAME in src/client/sw.js
  wiki-links.test.js      the wiki pages in wiki/: links between pages land
                           on a page and heading that exist, links to
                           repository files name files that exist, and
                           every page is in the sidebar
  scope-display.test.mjs  unit tests for the client's waterfall color
                           mapping (Turbo to S9, then to white at S9+60), tuning marker, click-to-tune math
                           (including the nearest-kHz snapping applied to
                           both the click and its hover-tooltip preview),
                           and 50kHz division ticks — genuinely executes
                           src/client/scope.js in Node (see docs/ui-notes.md)
  scope-levels.test.js    SCOPE_S9_LEVEL and SCOPE_TOP_LEVEL: defaults,
                           bad values, and scopeLevels in the snapshot
  smeter.test.mjs         unit tests for the S-meter bucket logic —
                           genuinely executes src/client/smeter.js in Node
  vswr.test.mjs           unit tests for the VSWR raw-value conversion
                           and color zones — genuinely executes
                           src/client/vswr.js in Node, including a full
                           monotonicity sweep across all 256 raw values
  meter-modes.test.mjs    the meter's S-meter / SWR / ALC displays (cycling,
                           SWR while transmitting, the legends, segments
                           and colours) and the Mic gain curve (scaling,
                           peaks rounded off, never folding back)
  cw-decoder.test.js      unit tests for the CW decoder's DSP/timing —
                           Goertzel tone detection, morse lookup, full
                           end-to-end decoding of synthetic generated
                           audio (clean, noisy at fixed deterministic
                           seeds, and a sudden speed change), and the
                           self-calibrating auto pitch-detection feature
                           (locks onto the actual tone frequency from a
                           wrong starting pitch, ignores broadband noise,
                           can be disabled, and clears its state on
                           reset()) — including regression tests for the
                           real bugs found while building all of it
  hamfist-cw-decoder.test.js
                           unit tests for "CW2", the alternative FFT
                           multi-channel/beam-search CW decoder ported
                           from Jonathan Dawson's "Hamfist" project —
                           morse binary-tree lookup, dictionary
                           autocorrect/callsign validation, the element/
                           gap pre-filter, and full end-to-end decoding
                           of synthetic generated audio
  deepcw-decoder.test.js  unit tests for "CW3", the neural-network/CTC
                           CW decoder ported from e04/deepcw-engine —
                           bundled model/metadata load correctly, the
                           5-20s windowSeconds clamp, full end-to-end
                           decoding of a synthetic "PARIS" signal through
                           the real ONNX model, silence producing no
                           output, reset() clearing buffered state
                           without reloading the model, API parity
                           (setPitch()/estimatedWpm) with CW1/CW2, the
                           faster DFT bit-for-bit the same, and the worker
                           thread: the same text, the main thread free
                           while it decodes, a missing model reported
  deepcw-close.test.js    closing CW3 during its model load or an
                           inference, each in its own Node process: the
                           process must not abort (issue #81), and
                           CwDecoderBridge.stop() waits for the worker
  cw-decoder-bridge.test.js
                           unit tests for the server-side bridge's
                           mode/PTT-driven attach-to-PCM-stream logic,
                           its RIG_ERROR broadcast on a failed CW-pitch
                           read, and CW1/CW2/CW3 decoder-variant switching
                           (only the active decoder is fed PCM/
                           broadcasts, switching resets the newly-active
                           one, and CW3's 'error' event — e.g. a missing
                           onnxruntime-node binary — only broadcasts
                           AUDIO_ERROR while CW3 is the active variant),
                           using stub civ/controlServer/audioBridge/
                           decoder(s) — the DSP/model itself is covered
                           above, this only tests the wiring around it
  rtty-decoder.test.js    RTTY (Baudot) decoder: letters and figures
                           shift, each code's character
  rtty-decoder-bridge.test.js  RTTY receive bridge: attaches only in RTTY
                           mode, decoder reset on entry, reversed shift
  slot-clock.test.js      unit tests for FT8's UTC 15-second slot-boundary
                           arithmetic and the SlotClock event-firing
                           behavior, against an injected fake scheduler
  resample.test.js        unit tests for the FT8 resampler: FIR filter
                           design/application, linear resampling, and the
                           real RX/TX paths — including an anti-aliasing
                           regression (a would-alias 9kHz tone vs a
                           genuine in-band reference) and a full
                           12k->48k->12k round trip
  fft.test.js             unit tests for the from-scratch radix-2 FFT
                           behind the FT8 audio-spectrum display
                           (src/audio/fft.js): power-of-two validation,
                           DC-signal energy concentration, Hann window
                           shape, bin-width/peak-location correctness for
                           a known tone, short-input zero-padding, and
                           silent-input edge cases
  rtty-encoder.test.js    RTTY AFSK encoder: Baudot shifts, frame timing, and
                           round trips through the app's own RTTY decoder
                           (both polarities, 12/48 kHz, with noise)
  jtty.test.js            JTTY transmit port checked against WSJT-X's own
                           encoder: the spec's 34-bit vectors, 401 reference
                           messages (all exchange profiles), a reference
                           waveform; see third_party/jtty/README.md
  tty-bridge.test.js      RTTY/JTTY/Olivia/Feld-Hell transmit bridge (incl. the
                           RTTY LSB-D/USB-D AFSK switching): PTT, audio, status
                           events, abort, refusals, stub radio and ALSA
  cw-tx-bridge.test.js    CW text through the radio's keyer: speed and
                           break-in set and put back, 30-character pieces,
                           buffer-full retries, Stop, refusals, timing
  cw-stop-safety.test.js  real LAN driver and synthetic radio: rejected CW
                           stop on timeout, Stop and send errors; settings
                           held until actual receive, later recovery and
                           front-panel changes kept
  cw-stop-client.test.js  client Stop action stays available after an
                           uncertain CW error and resets on confirmed RX
  tx-echo.test.js         TX echo: the other browsers hear the talker, in
                           their own formats; the talker doesn't hear
                           itself; received audio held back while it
                           flows; only in voice modes and FreeDV; off with
                           TX_AUDIO_ECHO=off; end to end over WebSocket
  digital-tx-gain.test.js TX Adjust: generated digital audio scaled in
                           one place (writeGenerated), attenuation only;
                           microphone audio untouched
  tx-safety.test.js       transmit safety (issues #75-#79), with a stand-in
                           radio that rejects PTT-off: release confirmed or
                           reported; settings put back only once unkeyed
                           (held, then kept if changed by hand); SSTV,
                           EasyPal, RTTY, JS8, WSPR and CW text each checked;
                           the watchdog; settings refused while transmitting
  cw-paddle-bridge.test.js  the CW paddle timed at the server: with up to
                           180 ms of network jitter every element and gap
                           keyed exactly as sent (fake clock) and within
                           2 ms on real timers; a stall moves the rest later;
                           break-in set and put back; refusals (not CW,
                           transmitting, another browser, a stuck paddle);
                           key up when the browser leaves or on stop; the
                           10-minute limit; CI-V PTT without a key line
  key-line.test.js        CW_KEY_LINE: parsing, scripts run by hand finding
                           it in /etc/piro/piro.env, and every program that
                           opens the radio's serial port passing it on
  jtty-rx.test.js         JTTY receiver: list decoder, multi-frame messages,
                           two signals, noise, gaps, chunking, and WSJT-X's
                           own 10-frame sample recording
  olivia.test.js          Olivia port checked against a reference program built
                           from fldigi's own code (160 symbol sequences, a
                           waveform, 7 receive cases), plus noise, weak
                           signals, tuning range and the 48 kHz path; see
                           third_party/olivia/README.md
  olivia-decoder-bridge.test.js  Olivia receive bridge: arming, retuning, PTT,
                           decimation, spectrum, and a real worker end to end
  vara.test.js            VARA chat: the Xara modem in WebAssembly, and two
                           VARA bridges (each with its real worker) joined by a
                           simulated channel: CQ, call, text both ways,
                           disconnect; PTT, DATA mode, the 30 s and idle limits
  stt.test.js             Speech to text: what is kept of Whisper's answer
                           (invented text, not-speech, repetition, doubtful
                           words), callsigns from phonetics, the WAV and form,
                           and the bridge with a stand-in whisper-server: an
                           over cut and sent, noise not sent, PTT and
                           non-voice modes pause it, the local server started
                           and stopped, its failure shown; Deepgram: the
                           settings, the request (keyterms, key, WAV), its
                           answer, a rejected key, the key kept out of logs,
                           DEEPGRAM_URL https:// only
  js8.test.js             JS8: the FFT, CRC-12 and LDPC code, the word list,
                           the message layer as JS8Call shows it, the
                           receiver on simulated slots (four signals, one
                           overlapping, noise), a message over several slots,
                           and the bridge with its worker: a slot decoded and
                           spotted, a message sent a frame a slot (the audio
                           played decodes), Stop, the 40-frame limit
  hell.test.js            Feld-Hell port checked against fldigi's own transmit
                           code (40 half-pixel sequences, a waveform), the
                           font, and the received picture clean, in noise,
                           off tune and via 48 kHz; see third_party/feldhell/README.md
  hell-decoder-bridge.test.js  Feld-Hell receive bridge: arming, retuning, PTT,
                           column frames, spectrum, the text read and sent
                           to a page that opens later
  hell-ocr.test.js        Feld-Hell text reader: clean, in noise (error-rate
                           limits), timing errors, off tune, no characters
                           from noise alone, a long stream
  wspr.test.js            WSPR coding against WSJT-X's wsprsim (symbols,
                           hash, message types 1-3) and the decoder on a
                           slot of audio (three signals, two 1.5 Hz apart,
                           start-time offsets, noise alone); see
                           third_party/wsjtx-wsprd/README.md
  band-conditions.test.js Current conditions: grid distances, the 3 x 3
                           squares (with wrap), band of a frequency, range
                           tags, My QTH from decoded slots (heard nothing
                           is Dismal, not listened is N/A, old slots
                           dropped), Local area from a stubbed wspr.live
                           (cache, failure keeps the last answer), no grid
  wspr-bridge.test.js     WSPR bridge: a slot decoded by the real worker,
                           wsprnet.org form fields, power held at 5 W and
                           put back, transmit planning and the audio decoded
                           back, unattended receive and putting the radio back
  sstv.test.js            SSTV receiver: all 25 modes, whole pictures, PySSTV
                           audio, mistuning, clock error (slant), noise, no
                           false pictures, signal loss; see third_party/sstv/README.md
  sstv-decoder-bridge.test.js  SSTV receive bridge with the real worker: line
                           frames, PNG, kept pictures, saving, PTT
  sstv-tx-bridge.test.js  SSTV transmit: radio sequence (DATA MODE, power, PTT),
                           the audio decoded back (picture and FSK ID), Stop,
                           refusals
  fax.test.js             radiofax receiver: start/phasing/stop signals,
                           line-up on the phasing pulse, clock errors of
                           -1000 to +300 ppm corrected, noise (10 and 3 dB),
                           Start now / Stop, a new start signal, phasing
                           with no start signal, Start now during phasing,
                           an unphased slanted chart straightened, a straight
                           chart left alone, phasing with noise-hit lines
                           (all measured, none drawn), real VMC charts
                           (satellite picture, text page) straightened,
                           noise left alone, the clock from the slant,
                           crash-hit lines mended and speckle cut while
                           strokes are kept, clean charts left alone
  easypal.test.js         EasyPal (HamDRM) receiver: QSSTV-made transmissions
                           (modes A, B, E; 4/16/64-QAM; long and short
                           interleave; JPEG, JPEG 2000, Reed-Solomon .rs2)
                           decoded exactly, with the mode, callsign and S/N;
                           noise, mistuning, a burst of static (segments
                           recovered), two transmissions in a row, no false
                           files from noise; the start of an off-air
                           recording of PiRO's own transmitter (KiwiSDR,
                           about 9 dB S/N: header, segments, callsign);
                           Reed-Solomon, CRCs, interleavers; see
                           third_party/qsstv-drm/README.md
  easypal-decoder-bridge.test.js  EasyPal bridge with the real worker:
                           status, pictures (JPEG as sent, JPEG 2000 as JPEG),
                           kept and saved, PTT, the radio set up and put back
  easypal-tx.test.js      EasyPal transmit: the transmitter decoded exactly
                           by our receiver (modes A, B, E; 4/16/64-QAM; RS2);
                           pictures fitted to the time (size and quality);
                           EASYPAL_TX_* settings; the bridge with the real
                           worker: DATA MODE, power, PTT and Stop, all put
                           back; refusals; the last browser leaving
  fax-decoder-bridge.test.js  radiofax bridge: line frames, the chart as a
                           greyscale PNG (decoded back), kept and saved, a
                           page joining part-way, PTT, unsupported rates,
                           the clock error kept across a restart, and learnt
                           from a straightened chart's slant, the radio set
                           up for fax (NR, notch, FIL1) and put back
  jtty-decoder-bridge.test.js  JTTY receive bridge: arming, PTT, decimation,
                           backlog dropping, broadcasts
  manual-tty-ui.js        optional browser test of the TTY button, text box and
                           Send/Stop, the idle logout, and an expired login
                           behind a stand-in login proxy (needs Playwright
                           and Chromium)
  manual-audio-ui.js      optional browser test of compressed audio: three
                           browsers on full, Opus (WebCodecs) and ADPCM, RX
                           played, the fake microphone sent in each format,
                           the Audio button and its remembered choice, and
                           the Squelch button (noise muted, a voice played,
                           Paused in CW), and the Mic menu (a steady test tone
                           sent at 0, -10, +6, +10 and +20 dB) (needs
                           Playwright and Chromium)
  ft8-bridge.test.js      integration tests for the FT8 RX/TX bridge:
                           attach/detach around active-state and PTT,
                           slot-boundary decode requests to a stub
                           worker, cross-slot callsign-memory carry-over,
                           the TX send/replace/error paths (including an
                           explicit freqHz targeting a specific TX
                           frequency instead of the bridge's own default,
                           and the {message, freqHz} 'ft8-send' payload
                           shape — see the guided QSO sequencer below),
                           and the audio-spectrum timer/framing/noise
                           -floor-relative color-scaling logic (via an
                           injected computeSpectrumFn stub — see
                           docs/ui-notes.md), using stub
                           civ/controlServer/audioBridge/slotClock/worker
                           — the actual DSP/codec is covered above, and
                           the real @e04/ft8ts calls are exercised
                           manually against real hardware, not unit-tested
  call-alert.test.mjs     the FT8 "someone is calling you" chime rules: what
                           counts as a call, once per caller, 2-minute quiet
                           window, no re-arming from old slots
  ft8-qso.test.mjs        unit tests for the guided FT8 QSO sequencer
                           (src/client/ft8-qso.js): parsing the standard
                           FT8 message set (CQ, reply-with-grid, signal
                           report, acknowledged report, RRR/RR73, 73),
                           formatReport()'s WSJT-X-style formatting/
                           clamping, defaultCqMessage(), row-highlight
                           matching (isRelatedToQso()), and the full
                           Ft8QsoSequencer state machine end to end in
                           both roles (replying to someone else's CQ, and
                           someone answering our own CQ — including
                           picking the strongest reply out of a pileup
                           and manually overriding that pick)
  ft8-auto-sequencer.test.js  FT8/FT4 Auto: the server's own reply
                           sequence (report, R-report, RR73, 73) as caller
                           and as CQer, then disarms; other stations ignored
  psk-reporter.test.js    PSK Reporter spots: what is spotted, and the
                           IPFIX packet format
  freedv-reporter.test.js FreeDV Reporter: connects only with callsign,
                           grid and spotting on, and only once
  rade-bridge.test.js     FreeDV RADE bridge: receive and transmit
                           pipelines attached for the RADE variant only
  rade-pipeline.test.js   RADE process chain: one process per stage, run
                           through stdbuf, errors reported
  rnnoise-filter.test.js  RNNoise: rnnoise_demo started with its two
                           FIFOs, errors reported
  hamnoise-filter.test.js HamNoise: the CW and voice models and the
                           model quality setting
  freq-dial.test.mjs      the frequency tuning bar's logic: drag speed,
                           pixels to Hz, digit steps, and the limit on
                           how often it sends a new frequency
  manual-civ-test.js      manual smoke test against a real radio (CI-V only)
  manual-ws-test.js       manual smoke test against a running server, over
                           the network
  manual-scope-test.js    manual smoke test: confirms whether your specific
                           radio/firmware actually delivers scope data over
                           CI-V
  manual-scope-span-diagnostics.js
                           diagnostic tool: tries several candidate wire
                           encodings for the scope span-set command
                           directly against your hardware, using live
                           scope-line data as ground truth for whether
                           each one actually worked — for when the shipped
                           encoding (verified against a supplied worked
                           example, but still rejected on some hardware —
                           see docs/civ-notes.md) doesn't work for you
  manual-smeter-diagnostics.js
                           diagnostic tool: reads the S-meter repeatedly
                           and prints the raw reply bytes directly,
                           alongside every plausible interpretation of
                           them side by side — for when getSMeter()'s
                           byte-slicing guess (already wrong twice — see
                           docs/civ-notes.md) still doesn't match what
                           your radio's front panel shows
  manual-txpower-diagnostics.js
                           diagnostic tool: tries several candidate wire
                           encodings for the TX power set command
                           directly against your hardware — for when
                           setTxPower() is rejected (NG) on your radio.
                           Safe to run: setting the power level never
                           engages PTT or transmits anything by itself
```
