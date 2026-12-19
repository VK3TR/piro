Plain JSON text frames carry the control protocol; binary frames carry
audio and scope data (tagged, see `docs/ui-notes.md`), multiplexed on the
same connection. The server pings each browser every 15 seconds and drops
one that didn't answer the last ping (browsers answer pings by
themselves). Only the page PiRO serves may connect (the `Origin` header
must match the `Host`), plus any `ALLOWED_ORIGINS`. A message from a
browser may be at most 8 MiB (the largest real one, an EasyPal picture,
is under 6 MB); a bigger one closes that browser's connection (code 1009).
`setFrequency` takes a frequency in Hz from 1 to 9,999,999,999 (CI-V's 10
digits), rounded to whole Hz; whether the radio covers it is up to the
radio. `setDigitalTxGain` (`{db}`) sets the software drive on PiRO’s
generated digital audio; it is validated to the attenuation range (0 dB down
to `DIGITAL_TX_GAIN_MIN_DB`), kept as one shared value for the radio,
broadcast as `digital-tx-gain`, and included in the `connected` snapshot as
`digitalTxGainDb`. `cwKey` (`{session, t, d}`) is one CW paddle element: the server
holds it `CW_PADDLE_DELAY_MS` and keys it on its own clock; `cw-keying`
(`{active}`) is broadcast when the paddle starts and stops keying.
`transmitting` (`{active}`, also in the `connected` snapshot) is broadcast
when the radio starts or stops being, or maybe being, on the air: PTT on, an
unconfirmed PTT release, the CW paddle keying or CW text being sent. While
it is active, requests that change a radio setting or the app mode
(`setFrequency`, `setMode`, `setDataMode`, `setFilter`, `setTxPower`,
`setRxGain`, `setPreamp`, `setNoiseReduction`, `setNoiseBlanker`,
`setNotch`, `setTuner`, `setScopeSpan`, and `set…Active` when it would
change the mode) are refused with "Can't change that while transmitting."
`radio-answering` (`{answering}`, also `radioAnswering` in the `connected`
snapshot) is broadcast when the radio stops answering CI-V (several
requests in a row timed out, none answered for 30 s) and when it answers
again; requests are still tried meanwhile.
The `connected` snapshot's `idleLogout` (`{minutes, url}`, from
`IDLE_LOGOUT_MINUTES` and `IDLE_LOGOUT_URL`; `minutes` 0 is off) tells the
browser to close its connection and go to `url` after that long with no
input.
Its `scopeLevels` (`{s9, top}`, from `SCOPE_S9_LEVEL` and
`SCOPE_TOP_LEVEL`) are the raw scope values at S9 and S9+60 dB, for the
waterfall colours.
With `LOGIN_PROXY` on, every HTTP request and the WebSocket need a
signed-in user from the login proxy (`X-Forwarded-User` or
`X-Forwarded-Email`) and must come from this Pi; the WebSocket is only
accepted on `/`. Anything else gets 401.
`lan-control` (`{active, client}`, also `lanControl` in the `connected`
snapshot) is broadcast when a program on the Icom LAN server takes or
gives back the radio; while active, every request is refused with
"Paused: <client> has control of the radio over the LAN." and microphone
audio is ignored. Live binary frames (audio, scope lines, spectra) are skipped for a
browser with more than `LIVE_BACKLOG_BYTES` waiting (128 kB on raw audio,
32 kB on compressed) until it is under a quarter of that; picture frames
(SSTV, fax, Feld-Hell) and JSON are always sent. See `src/server/protocol.js` for the full JSON message
shapes.

- **Control (JSON, text frames)**: requests (`getFrequency`,
  `setFrequency`, `getMode`, `setMode`, `setDataMode`, `getDataMode`,
  `setPtt`, `getSMeter`, `getSWR`, `getAlc`,
  `setScopeBand`, `setScopeSpan`, `setPreamp`, `getPreamp`, `getRxAnt`, `setRxAnt` (boolean `on`),
  `setNoiseReduction`, `getNoiseReduction`, `setNoiseBlanker`,
  `getNoiseBlanker`, `setNotch`, `getNotch`, `setFilter`, `getFilter`,
  `setTuner`, `getTuner`, `setTxPower`, `getTxPower`, `setRxGain`,
  `getRxGain`, `setFt8Active`, `sendFt8`, `sendTty`, `abortTty`, `setJttyActive`,
  `setOliviaActive`, `setVaraActive`, `vara`, `setHellActive`, `setSstvActive`, `endSstvPicture`, `getSstvPictures`,
  `sendSstv`, `abortSstv`, `setWsprActive`, `setWsprTx`, `getBandConditions`)
  correlated by `id`; events (`connected`, `clients`, `frequency`, `mode`, `data-mode`, `ptt`,
  `ptt-timeout`, `cw-text`, `ft8-decodes`, `ft8-tx-status`, `tty-tx-status`,
  `jtty-text`, `olivia-text`, `vara-status`, `vara-text`, `rig-error`, `audio-error`, `scope-error`)
  broadcast without an `id`. The `connected` snapshot carries `clients`,
  how many browsers are connected (this one included); a `clients`
  broadcast (`{count}`) goes to the others whenever a browser connects or
  disconnects. `setFt8Active` arms/disarms RX decoding
  (sent when the client opens/closes the FT8 panel); `sendFt8`
  (`{message, freqHz?}`) queues a message for transmission at the next
  15-second slot boundary and returns immediately — the actual outcome
  (including the actual `freqHz` transmitted at) arrives later as an
  `ft8-tx-status` broadcast (`scheduled` → `sending` → `sent`/`error`).
  The optional `freqHz` targets a specific audio frequency instead of the
  server's own default — used by the guided QSO sequencer (see above) so
  a reply goes out at the frequency the other station is actually
  listening on, rather than always this app's one fixed calling
  frequency. See `src/server/protocol.js` for the exact
  `ft8-decodes`/`ft8-tx-status` payload shapes. `sendTty`
  (`{mode: 'RTTY'|'JTTY'|'OLIVIA'|'HELL', text, freqHz?}`) encodes and transmits straight
  away (none of these modes is slotted); progress arrives as `tty-tx-status`
  broadcasts (`sending` → `sent`/`aborted`/`error`), and `abortTty` cuts a
  running transmission short. `setJttyActive` (`{active, txHz?}`) starts and stops
  JTTY decoding and sets the transmit audio frequency (lowest tone) every
  browser shows; decoded messages arrive as `jtty-text` broadcasts
  (`{id, freqHz, snr, text, status: 'growing'|'complete'|'expired', time,
  startTime}`, times in epoch ms), re-sent with the same `id` as a message grows.
  `setOliviaActive` (`{active, centreHz?}`) starts and stops Olivia decoding
  and sets the centre frequency (sending it again retunes); decoded text
  arrives as `olivia-text` broadcasts (`{text, snr, freqOffsetHz, centreHz,
  time}`, a block of up to three characters at a time).
  `setSttEnabled` (`{enabled}`) is the STT checkbox. The state is the
  connect snapshot's `stt` and the `stt-status` broadcast (`{available,
  reason, enabled, engine: 'local'|'remote'|'deepgram'|null, phase:
  'off'|'starting'|'listening'|'paused'|'error', note, busy, waiting,
  voice, last}`; `voice` is true in a voice mode, where the page shows the
  checkbox);
  each transcribed over (or piece of a long one) arrives as `stt-text`
  (`{id, overId, part, time, durationSec, text, words: [{w, p, low?}],
  callsigns, seconds}`; pieces of one over share `overId`), and a page that
  connects is sent `{replace: true, overs}`.
  `setJs8Active` (`{active, txHz?}`) starts and stops JS8 and sets the
  transmit offset every browser shows. `js8` (`{action:
  'send'|'cq'|'stop', text?}`) queues a message (or a CQ) for the next
  slot, or stops one; it answers `{frames, startsAt}`, or fails with a
  reason (JS8 off, no `STATION_CALLSIGN`, a message still going, too
  long). JS8's state is the connect snapshot's `js8` and the `js8-status`
  broadcast (`{available, reason, callsign, grid, canTransmit, txHz,
  sending: {text, frames, sent, total, startsAt}|null, keyed, decoding}`).
  Each slot's decodes, and each own frame as it goes, arrive as
  `js8-decodes` (`{slotStartMs, dialHz, decodes: [{freq, dt, snr, text,
  first, last, from?, to?, cmd?, num?, grid?, cq?, heartbeat?, own?}]}`);
  a page that connects is sent `{replace: true, decodes}`, the recent ones.
  `setVaraActive` (`{active}`) starts and stops the VARA chat modem. While
  it runs it listens for calls and keys PTT itself. `vara` (`{action:
  'cq'|'connect'|'disconnect'|'send', call?, text?}`) drives it: a CQ
  frame, a call to `call`, the end of a QSO (or of calling), or `text`
  sent as one line. It fails, with a reason, if VARA isn't running or the
  action doesn't fit (`send` with no QSO). The modem's state is the connect
  snapshot's `vara` and the `vara-status` broadcast (`{available, reason,
  callsign, bw, state: 'off'|'starting'|'listening'|'calling'|'connected'|
  'disconnecting', peer, linkBw, pending, busy, ptt, sn, bitrate, buffer,
  heard: [{call, raw, slot, offsetHz, beacon, bw, sn, time}]}`; `call` without
  a VarAC slot suffix, `raw` as heard). The conversation goes out as `vara-text`
  (`{text, own, note, time}`: received text, own text, or a note about the
  link); a page that connects is sent `{replace: true, segments}`, the
  conversation so far.
  `setHellActive` (`{active, toneHz?}`) starts and stops the Feld-Hell
  receiver and sets its tone; the picture arrives as binary
  `BINARY_TYPE.HELL_COLUMNS` frames (below), and the text read from it as
  `hell-text` broadcasts (`{text, time}`: the new characters; with
  `replace: true`, sent to a page that has just connected, the recent text).
  `setSstvActive` (`{active}`) starts and stops the SSTV receiver. A
  picture is announced by an `sstv-start` broadcast (`{id, mode, name,
  width, lines, lineHeight, shiftHz, time}`), its lines follow as binary
  `BINARY_TYPE.SSTV_LINE` frames, and it ends with `sstv-picture` (the same
  fields plus `endTime, complete, linesReceived, slantDeg, png`, the
  slant-corrected picture as base64 PNG). `endSstvPicture` ends the picture
  in progress; `getSstvPictures` returns the recent ones. An `sstv-fsk-id`
  broadcast (`{id, time, text}`) adds the sender's FSK ID to a received
  picture. `sendSstv` (`{rgb, width, height}`: base64 RGB at the size in the
  connect snapshot's `sstvTx`) transmits a picture in `SSTV_TX_MODE` with
  the IDs; progress arrives as `sstv-tx-status` broadcasts (`encoding` →
  `sending` → `sent`/`aborted`/`error`), and `abortSstv` stops it. `sending`
  also carries `elapsedSec`, a `timeline` of the parts (`headerSec,
  pictureSec, fskSec, gapSec, cwSec, totalSec`), the picture's `lines` and
  the picture itself (`png`); a page that connects during a transmission is
  sent the current status, with `elapsedSec` how far in it is.
  `sendEasypal` (`{jpeg}`, base64, at most 4 MB) sends a picture with the
  `EASYPAL_TX_*` settings (the connect snapshot's `easypalTx`: `{mode,
  bandwidth, qam, protection, interleave, rs, seconds, bytesPerSecond,
  maxWidth, maxHeight, callsign}`); `abortEasypal` stops it. Progress goes
  out as `easypal-tx-status` (`{status:
  'preparing'|'sending'|'sent'|'aborted'|'error', durationSec, startTime,
  elapsedSec, fileName, bytes, width, height, quality, jpeg, error}`); a
  page that connects while it is sending gets the current status. The sent
  picture is then broadcast as an `easypal-picture` with `own: true`.
  `setEasypalActive` (`{active}`) starts and stops the EasyPal receiver.
  Its state goes out as `easypal-status` (`{state:
  'idle'|'listening'|'sync'|'receiving', snr, mode, callsign, offsetHz,
  file}`, also the connect snapshot's `easypal`), the top of a JPEG coming
  in as `easypal-preview` (`{transportId, fileName, mime, data}`), and each
  file received as `easypal-picture` (`{id, transportId, time, fileName,
  callsign, mode, snr, segments, recovered, size, mime, data, width,
  height, text}`; JPEG 2000 is sent as a JPEG at most 1600 pixels across). `getEasypalPictures` returns
  the kept files and the current preview.
  `setFaxActive` (`{active}`) starts and stops the radiofax receiver;
  `faxStartNow` starts a chart without a start signal and `faxStop` ends
  one. Receiver state goes out as `fax-status` (`{state:
  'idle'|'listening'|'phasing'|'receiving', lines, clockPpm}`, also the
  connect snapshot's `fax`). A chart is announced by `fax-start` (`{id,
  width, lpm, ioc, phased, clockPpm, time}`), its lines follow as binary
  `BINARY_TYPE.FAX_LINE` frames (chart id, line, width, one grey byte per
  pixel), and it ends with `fax-picture` (`{id, width, lines, time,
  endTime, complete, reason, phased, clockPpm, png}`, a greyscale PNG).
  `getFaxPictures` returns the kept charts and the one coming in so far.
  `setWsprActive` (`{active}`) turns WSPR on and off; `setWsprTx`
  (`{enabled?, txHz?}`) turns WSPR transmit on and off and sets its audio
  frequency (1410-1590 Hz). WSPR's state is the connect snapshot's `wspr`
  and the `wspr-status` broadcast (`{phase: 'idle'|'rx'|'tx', slotStartMs,
  slotEndMs, txEnabled, txHz, txPct, canTransmit, txMessage, txReason?,
  nextTx, upload, uploadStatus, unattended, unattendedBand, bandCycle,
  cycleBands, bandMinutes, tuning, decoding, lastSlotStartMs,
  lastDecodeCount}`). Each decoded slot arrives as a `wspr-decodes`
  broadcast (`{slotStartMs, dialHz, decodes: [{snr, dt, audioHz, drift,
  message, callsign, grid, dbm, type}]}`; with `replace: true`, sent to a
  page that has just connected, the recent spots of every slot).
  `getBandConditions` returns the Current conditions table: `{grid,
  squares, myWindowMin, localWindowMin, localUpdatedMs, localError,
  myError, tags, bands: [{band, myQth: {tag, rangeKm?, stations?, slots?,
  lastMs?}, local: {tag, rangeKm?, stations?, reporters?}}]}`.
  An `app-modes` broadcast (`{ft8Active, freeDvActive, jttyActive, jttyTxHz,
  oliviaActive, oliviaCentreHz, varaActive, hellActive, hellToneHz, sstvActive,
  wsprActive, faxActive}`) goes to the other browsers after any
  `setFt8Active`, `setFreeDvActive`, `setJttyActive`, `setOliviaActive`,
  `setVaraActive`, `setHellActive`, `setSstvActive`, `setWsprActive` or `setFaxActive`, so they show the same mode; the
  connect snapshot has the same fields.
  `sendCw` (`{text, wpm?}`) sends text with the radio's CW keyer;
  progress arrives as `cw-tx-status` broadcasts (`sending` →
  `sent`/`aborted`/`error`, with the text as sent, `wpm`, `durationSec`
  and any `dropped` characters), and `abortCw` stops it.
  `postNote` (`{text}`, up to 200 characters) adds an operator note; the
  connect snapshot's `notes` and the `notes` broadcast (`{notes, posted?,
  cleared?}`) carry the three most recent (`{id, text, time}`, newest
  last). `posted` is set only for a newly added note, which the browsers
  chime for.
- **Audio (binary frames, tagged `BINARY_TYPE.AUDIO`)**: raw 16-bit PCM
  at the server's rate in both directions — no framing/codec requirement,
  chunk sizes are whatever arrives. The default for every browser.
- **Compressed audio (binary frames, tagged `BINARY_TYPE.AUDIO_OPUS` or
  `BINARY_TYPE.AUDIO_ADPCM`)**: a browser asks for one format for its RX
  audio with `setAudioCodec` (`{codec: 'pcm'|'opus'|'adpcm'}`, replies
  `{codec}`); it applies to that browser only and is forgotten when it
  disconnects. Each frame is 20 ms: one Opus packet (16 kHz audio) or one
  12 kHz IMA ADPCM frame (a 4-byte header with the first sample and step
  index, then 4 bits a sample). Mic audio may be sent in any of the three.
  The connect snapshot's `audio.codecs` lists what the server can send,
  and `audio.opusBitrate` the Opus rate. The format code is shared by both
  ends: `src/client/audio-codec.js`.
- **Voice squelch**: `setVoiceSquelch` (`{enabled}`) switches it for
  everyone; the reply and the `voice-squelch` broadcast carry
  `{enabled, active}` (`active`: on and in a voice mode), and the connect
  snapshot has `voiceSquelch`.
- **Scope (binary frames, tagged `BINARY_TYPE.SCOPE_LINE`,
  server→client only)**: one reassembled spectrum line per frame — see
  `src/server/scope-bridge.js` for the exact header format.
- **SSTV lines (binary frames, tagged `BINARY_TYPE.SSTV_LINE`,
  server→client only)**: one received line as it arrives — picture id,
  line number, width, then RGB; see `src/server/protocol.js`.
- **Radiofax lines (binary frames, tagged `BINARY_TYPE.FAX_LINE`,
  server→client only)**: one received chart line — chart id, line number,
  width, then one grey byte per pixel; see `src/server/protocol.js`.
- **Feld-Hell picture (binary frames, tagged `BINARY_TYPE.HELL_COLUMNS`,
  server→client only)**: received columns, about ten frames a second —
  rows per column, column count, tone, then the columns' ink values; see
  `src/server/protocol.js`.
