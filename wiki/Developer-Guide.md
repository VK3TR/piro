1. [Architecture](#architecture)
2. [Design rules](#design-rules)
3. [Project layout](#project-layout)
4. [Components in detail](Components-in-Detail)
5. [WebSocket protocol](WebSocket-Protocol)
6. [Testing](Testing)
7. [Making a change](Contributing#making-a-change)
8. [Ported code](Contributing#ported-code)

## Architecture

PiRO is one Node.js process on the Pi, and a web app (a PWA) in the
browser. There is no build step: the browser loads plain ES modules.

```
  Browsers (phones, PCs)                   Raspberry Pi
 +------------------------+  WebSocket  +-----------------------------------+
 | app.js (the whole UI)  |<----------->| ControlServer (ws-server.js)      |
 | RigLink (rpc.js)       | JSON control|   requests -> events -> bridges   |
 | AudioPipeline, scope   | and tagged  |   state snapshot, broadcasts      |
 +------------------------+ binary      |   PTT watchdog (10 min)           |
                            frames      |                                   |
                                        | CivDriver ----- CI-V serial --+   |
                                        | AudioBridge --- ALSA ---------+   |
                                        | feature bridges -> workers    |   |
                                        +-------------------------------|---+
                                                         one USB cable  v
                                                              Icom transceiver
```

- **CivDriver** (`src/civ/driver.js`) owns the serial port. It sends one
  CI-V request at a time, matches replies, and emits the radio's own
  changes (frequency, mode, scope lines).
- **ControlServer** (`src/server/ws-server.js`) serves the web app and the
  WebSocket. It answers requests, keeps the shared state that a new
  browser gets on connect, broadcasts changes, and runs the PTT watchdog.
  Requests for a feature become internal events that its bridge handles.
- **AudioBridge** (`src/server/audio-bridge.js`) runs `arecord` and
  `aplay` on the radio's USB codec. It sends received audio to the
  browsers (raw PCM, Opus or ADPCM, per browser) and plays microphone
  audio to the radio.
- **Feature bridges** (`src/server/*-bridge.js`, plus
  `src/audio/ft8-bridge.js` and `src/audio/tty-bridge.js`): one per
  feature. Each listens to ControlServer's events, reads received audio
  or writes transmit audio, drives the radio through CivDriver, and
  broadcasts results.
- **Workers.** Heavy decoding and encoding (FT8, JTTY, Olivia, JS8, SSTV, WSPR,
  EasyPal) and the VARA modem run in worker threads, so the main thread stays free for CI-V,
  audio and the WebSocket.
- **Separate programs and services.** FreeDV RADE (`rade_c`), RNNoise
  (`rnnoise_demo`) and speech to text (whisper.cpp's `whisper-server`) run
  as their own processes, started by their bridges. Speech to text can use
  Deepgram's cloud service over HTTPS instead. If one fails, PiRO reports
  it and carries on.
- **The client** (`src/client/`): `app.js` is the whole UI. `rpc.js`
  (RigLink) wraps the WebSocket and re-dispatches every server event as a
  DOM event. `audio.js` plays and records with Web Audio. `scope.js` draws
  the spectrum and waterfall. `sw.js` caches the app for offline start;
  page loads go to the network first, so a login proxy can redirect them.

[`docs/architecture.drawio`](https://github.com/VK3TR/piro/blob/main/docs/architecture.drawio) is a UML diagram of
the main classes and how they connect: browser client, server, feature
bridges, CI-V, the IC-7300MK2 LAN driver, audio, the Icom LAN server and
the rigctl port, and the programs and services outside PiRO. Its
second page lists which events each server
part listens to and sends. Open it in [draw.io](https://app.diagrams.net/)
or the draw.io desktop app. [`docs/architecture.png`](https://raw.githubusercontent.com/VK3TR/piro/main/docs/architecture.png)
is a preview of the first page.

[![PiRO class diagram](https://raw.githubusercontent.com/VK3TR/piro/main/docs/architecture.png)](https://raw.githubusercontent.com/VK3TR/piro/main/docs/architecture.png)

## Design rules

- **The radio is the source of truth** for its settings: frequency, mode,
  filter, DATA mode, power, preamp, NR and the rest, including changes made
  on its front panel. **The server is the source of truth** for its own
  settings: the app-level modes (FT8/FT4, FreeDV, JTTY, Olivia, JS8, VARA,
  Feld-Hell, SSTV, EasyPal, Radiofax, WSPR) and their frequencies, the decoder
  options, the notes. Every browser shows what the radio or the server
  reports, by event or by polling. A browser never treats its own copy as
  the truth.
- Server settings live in `ControlServer.state` (the connect snapshot) and
  are broadcast when they change. The browser that made a change does not
  send radio commands again when it hears the broadcast.
- Phones disconnect and reconnect often. Transmissions and receivers stop
  when the last browser leaves.
- A feature that changes a radio setting (mode, DATA mode, power, key
  speed, break-in, NR, filter) puts it back afterwards, also on Stop and on
  errors.
- Before keying audio, DATA mode is confirmed with `ensureDataMode()`
  (`src/civ/data-mode-guard.js`): read back, retried, then a settle time.
  PTT straight after the command could transmit from the microphone.
- Anything that transmits without PTT has its own time limit, because the
  PTT watchdog doesn't see it.
- CAT control is on the server (Node `serialport`), not the browser's Web
  Serial API. So any browser works, including Safari and iOS, and the
  browser needn't be near the radio.
- Audio uses the radio's own USB codec through ALSA: no extra sound card
  or virtual audio cable.
- There is no login unless `LOGIN_PROXY` is on. Then it is mandatory:
  every way in needs it (`src/server/login-proxy.js`), and a setting that
  would leave a way round it stops PiRO at startup. A new listening port
  must stay on loopback with the login on, or have its own login. Without
  the login, remote use is expected over a VPN. PiRO compresses audio for
  such links.

`docs/civ-notes.md` has the CI-V command history and corrections, and is
worth reading before changing anything in `src/civ/`.

## Project layout

```
src/
  civ/        CI-V: framing and BCD (frame.js), commands (commands.js),
              the driver (driver.js), scope line reassembly (scope.js),
              the DATA mode guard (data-mode-guard.js)
  server/     index.js (env vars, wiring), ws-server.js (ControlServer),
              protocol.js (every request and event, documented inline),
              static-server.js, audio-bridge.js and audio-codecs.js,
              scope-bridge.js, one *-bridge.js per feature,
              radio-setup.js (NR, notch and filter for fax and EasyPal),
              band-conditions.js, wsprnet.js, freedv-reporter.js, png.js,
              varac.js (VarAC's messages and CQ slots),
              stt-text.js (what is kept of Whisper's or Deepgram's text,
              callsigns)
  audio/      ALSA (alsa.js, mixer.js), Opus (opus-codec.js), PCM framing,
              resampling (resample.js, decimator.js), FFT (fft.js),
              noise reduction (rnnoise-filter.js, hamnoise-filter.js),
              voice-squelch.js, and the modems:
                CW       cw-decoder.js, hamfist-cw-decoder.js, deepcw-decoder.js
                RTTY     rtty-decoder.js, rtty-encoder.js
                FT8/FT4  ft8-bridge.js, ft8-decode-worker.js, slot-clock.js,
                         psk-reporter.js (codec: @e04/ft8ts)
                JTTY     jtty-codec.js, jtty-tx.js, jtty-rx.js,
                         jtty-tbcc-decode.js, jtty-decode-worker.js
                Olivia   olivia-dsp.js, olivia-tx.js, olivia-rx.js,
                         olivia-decode-worker.js
                JS8      js8/ (js8-fft.js, js8-codec.js, js8-decoder.js,
                         js8-modulator.js, js8-jsc.js and its word list
                         jsc-words.txt.br, js8-varicode.js), js8-worker.js
                Hell     hell-font.js, hell-tx.js, hell-rx.js, hell-ocr.js
                SSTV     sstv-modes.js, sstv-rx.js, sstv-tx.js,
                         sstv-decode-worker.js, sstv-encode-worker.js
                WSPR     wspr-codec.js, wspr-rx.js, wspr-decode-worker.js
                Fax      fax-rx.js (fax-tx.js makes test signals)
                EasyPal  drm/ (HamDRM receiver and transmitter),
                         easypal-decode-worker.js, easypal-encode-worker.js
                FreeDV   rade-pipeline.js (runs the rade_c programs)
                VARA     xara/xara.wasm (Xara's VARA HF modem in
                         WebAssembly), xara/xara.js, vara-worker.js
              tty-bridge.js sends RTTY, JTTY, Olivia and Feld-Hell.
  client/     the PWA: index.html, styles.css, app.js (the whole UI),
              rpc.js (RigLink), login-check.js, idle-logout.js,
              logged-out.html, audio.js, mic-capture-processor.js,
              audio-codec.js (shared with the server), scope.js, smeter.js,
              vswr.js, ft8-qso.js, sw.js, manifest and icons
test/         *.test.js and *.test.mjs (npm test), manual-*.js (see Testing)
  fixtures/   recordings and pictures the tests use
docs/
  civ-notes.md        CI-V command history and corrections, scope byte
                      layout, DATA mode, the PTT watchdog
  ui-notes.md         one section per build: what changed, bugs and causes
  audio-notes.md      the audio pipeline (PCM and Opus, levels)
  pwa-notes.md        HTTPS, certificates, installing to a home screen
  install-debian.md   the install steps with more explanation
  login-wordpress.md  members' login through a WordPress site (OpenID
                      Connect Server plugin, oauth2-proxy, Caddy)
  architecture.drawio UML class diagram and event-wiring table (draw.io)
  architecture.png    preview of the class diagram
deploy/       piro.service (systemd unit), piro.env.example,
              oauth2-proxy.cfg.example and wordpress/piro-login.php
              (members' login; see docs/login-wordpress.md)
models/       bundled DeepCW and HamNoise models, with their licences
third_party/  notes, licences and test harnesses for the ported code;
              xara/ also builds xara.wasm (build-wasm.sh)
```
