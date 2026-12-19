- **Permission denied on the serial port.** Running by hand: add yourself to
  `dialout`, then log out and in. Under systemd the unit adds the group, so
  check `CIV_SERIAL_PATH` instead.
- **`npm install` fails with `node-gyp` or compiler errors.** Install
  `build-essential` and `python3`, and check that Node is version 20 or newer.
- **A program can't connect to the Icom LAN server.** Check the log for
  "Icom LAN server on ...". "wrong username or password" means just that;
  after five, that address is ignored for a minute. "refused: ... has the
  radio" means another program has it. "receive audio codec ... is not
  offered" means the program asked for an audio format PiRO doesn't have
  (in wfview, choose PCM or uLaw, not Opus). A firewall must let the three
  UDP ports through.
- **The page says "The radio isn't answering".** Several CI-V requests in a
  row timed out and none has been answered for 30 seconds. Check that the
  radio is on. If it is, and the USB audio still works, the radio's CI-V
  has probably hung: RF getting into the USB lead while transmitting can
  do this, more so at high power. Switch the radio off and on; PiRO keeps
  trying, and the banner goes when the radio answers. Clip-on ferrites on
  the USB lead, at both ends, help stop it happening. Until the radio
  answers, PiRO may also refuse changes after CW ("Can't change that while
  transmitting."): it can't confirm the radio stopped sending. To have
  PiRO restart itself after a few minutes of this (which helps only if the
  USB serial link itself wedged), set `CIV_SILENT_RESTART_MINUTES`.
- **The page says "Paused".** A program on the Icom LAN server has the
  radio. PiRO carries on when it disconnects, or 15 seconds after it stops
  answering.
- **A program can't use the rigctl port.** Check the log for "Hamlib-style
  control port (rigctl) on ...". If the program is on another computer, set
  `RIGCTL_HOST=0.0.0.0`. `RPRT -11` for PTT means `RIGCTL_PTT` isn't on;
  `RPRT -9` means the change was refused because the radio is transmitting,
  or (data PTT) the radio isn't in DATA mode.
- **Every CI-V command times out.** The baud rate must match the radio's menu
  setting exactly, CI-V Transceive must be on, and nothing else (another CAT
  program, or a second PiRO) may hold the port. "CI-V queue full" errors
  mean the same thing: the radio isn't answering, so PiRO stops taking
  new requests rather than letting them pile up.
- **"Dropped a late OK (or NG) from the radio" in the log.** A request timed
  out and the radio answered afterwards. PiRO ignores that answer so it
  can't be taken for the answer to the next request. Now and then is
  harmless; often means the CI-V link is slow or overloaded (check the
  baud rate, and try with the scope off).
- **"PTT release not confirmed: the radio may still be transmitting."** The
  radio rejected, or didn't answer, PTT off several times. Look at the
  radio: if it is transmitting, unkey it on the front panel. Then press Stop
  or release PTT in PiRO; once the radio confirms, PiRO puts back the
  settings it changed. Check the CI-V cable and baud rate if it happens again.
- **"Can't change that while transmitting."** A setting was changed while the
  radio was on the air. Stop, or release PTT, and try again.
- **The CW paddle plays a sidetone but the radio doesn't transmit.** With
  `CW_KEY_LINE`, the radio's USB Keying (CW) must be set to the same line
  (DTR or RTS), and the radio must be in CW. PiRO turns semi break-in on
  while keying; check the log for "could not check or set break-in".
  Without `CW_KEY_LINE`, try setting it: keying with CI-V PTT in CW mode
  has not been checked on a real radio.
- **Audio drops out briefly every few seconds in CW mode only.** Before
  v134 the CW3 decoder held up the whole server for half a second or more
  every 8 seconds (longer on a Pi), so no audio went out meanwhile. Update
  to v134 or later. If you can't, choose CW 1 or CW 2 with the CW button.
- **Audio on a phone has gaps, and the log says "a browser is falling
  behind".** That browser's connection couldn't keep up, so the server
  skipped some of its audio and scope frames instead of letting them pile
  up (see [Compressed audio for remote use](Voice-Modes#compressed-audio-for-remote-use)).
  "caught up after ... s" says how long it lasted. Switch that browser to
  Opus or ADPCM with the Audio button, or turn the scope off on it.
- **The page loads but never connects, and the log says "refused a
  connection from origin".** PiRO only accepts its WebSocket from its own
  page. Behind a reverse proxy that changes the `Host` header, add the
  address in the browser's address bar to `ALLOWED_ORIGINS`, such as
  `ALLOWED_ORIGINS=https://radio.example.net`.
- **After an idle logout, the sign-in page shows instead of "Logged
  out".** The login proxy needs `/logged-out.html` without a login: add
  `skip_auth_routes = ["GET=^/logged-out\\.html$"]` to oauth2-proxy's config.
- **With `LOGIN_PROXY` on, the page says "Login required".** PiRO didn't
  get a signed-in user. The proxy must be on the same Pi, point at
  `http://127.0.0.1:` and PiRO's `WS_PORT` (8080 unless set), and pass
  the user on (oauth2-proxy's `pass_user_headers`, on by default). The log
  says why each request was refused.
- **With `LOGIN_PROXY` on, PiRO won't start: "Login settings: ...".**
  `WS_HOST` or `RIGCTL_HOST` would let people in without the login. Use
  127.0.0.1, or leave them unset.
- **The service restarts over and over.** Look at `journalctl -u piro`. "The
  serial port ... closed unexpectedly" or an error opening the port means
  the radio is off or its USB is unplugged: PiRO keeps trying until it is
  back.
- **No audio devices.** Install `alsa-utils` and check `arecord -l` shows the
  radio's codec. Some radios use a second USB cable for audio.
- **A noise-reduction button does nothing.** Look at `journalctl -u piro`. For
  "RNN", `rnnoise_demo` is probably not on the `PATH`, or is the unpatched
  build. Re-do the check in [RNNoise](Optional-Components#rnnoise-rnn-button).
- **The server runs at 100% CPU after turning HamNoise on.** Make sure
  `HAMNOISE_QUALITY` is not set to `v2` on a Raspberry Pi.
- **Voice transmits, but the other station hears the radio's own
  microphone (or nothing), not the browser's.** On the radio, Menu > Set >
  Connectors > MOD Input > **DATA OFF MOD** must be **MIC,USB** or
  **USB**. See [the radio settings](Installing#radio-settings).
- **A digital transmission (FT8, RTTY, JTTY, Olivia, JS8, VARA, Feld-Hell, SSTV) keys
  the radio but shows no power.** The radio's display should read USB-D or
  LSB-D while it transmits; PiRO turns DATA mode on with CI-V `1A 06`
  (before v78 it sent the wrong command, so DATA mode never came on). Then
  check on the radio: Menu > Set > Connectors > MOD Input > **DATA MOD**
  must be **USB**, and USB MOD Level not 0 (see
  [the radio settings](Installing#radio-settings)). If it only happens sometimes,
  update to v80 or later: PTT used to follow the DATA mode command so
  closely that the radio could transmit from the microphone instead. PiRO
  now confirms DATA mode, and waits for it to take, before keying. A
  warning saying DATA mode was turned off during a transmission means
  something changed the radio's mode while it was sending.
- **FT8 or WSPR decodes nothing or at the wrong times.** Check the system
  clock with `timedatectl`. It must show "System clock synchronized: yes".
- **"Local area" in Current conditions is all N/A.** A red line at the top
  of the window says why, if PiRO knows: no grid set, or wspr.live couldn't
  be reached or refused the query (the Pi needs internet access to
  `db1.wspr.live`, HTTPS). The server log (`journalctl -u piro`) has a
  "Band conditions:" line for every fetch. To test from the Pi itself, run
  `node test/manual-wspr-live.js QF22` (your grid): it sends the same
  queries and prints what comes back. With no red line, no WSPR reporters
  near you were heard in the last hour. Before v92, `ETIMEDOUT` within half
  a second was Node giving up too soon on a far server (see below).
- **`ETIMEDOUT` after a fraction of a second** when reaching a server
  abroad. Node gives each address only 250 ms to connect, and wspr.live (in
  Europe) is about 300 ms from Australia. Since v92 PiRO allows 5 s.
- **WSPR spots don't reach wsprnet.org.** The WSPR panel says whether the
  last upload worked. Uploading needs `STATION_CALLSIGN`, `WSPR_GRID` (or
  `STATION_GRID`) and internet access from the Pi (to `wsprnet.org`, port
  443, or 80 if it falls back to HTTP: the log says which), and must not be
  turned off with `WSPR_UPLOAD=off`.
- **The WSPR Transmit box can't be ticked.** Its tooltip says why: usually
  `STATION_CALLSIGN` or the grid is not set, or the callsign has a `/`.
- **The microphone is blocked in the browser.** Use HTTPS (see
  [Installing PiRO](Installing#installing-piro)).
- **The Squelch button says Paused.** It only works in SSB, AM and FM
  voice. In CW, with DATA mode on, or in FT8, FreeDV and the other digital
  modes it stands aside and lets all the audio through.
- **The squelch stays shut on a station I can hear.** It needs to hear
  the pitch of a voice, and very weak or badly distorted signals may not
  show one. Switch it off for weak stations.
- **Audio breaks up away from home.** Check the Audio button says Opus or
  ADPCM, not "full"; tap it if not. Full audio needs about 770 kbit/s each
  way. Compressed audio plays 0.2 s behind, to ride out a slow network;
  if it still breaks up, the connection is losing packets. A browser that
  can't decode Opus (Firefox on Android, Safari before 26) uses ADPCM,
  which needs 48 kbit/s each way.
- **The Audio button can't be tapped.** The server can't compress audio:
  `AUDIO_CHANNELS` must be 1.

- **The STT panel says it "didn't start".** The line after it is
  whisper.cpp's own message. Check `STT_WHISPER_SERVER` and `STT_MODEL`
  are full paths that exist, and try the command by hand:
  `whisper-server -m <model> --port 8178`. With `STT_URL`, check the other
  computer's server answers at that address.
- **The STT checkbox is missing.** It shows only in voice modes: SSB, AM
  and FM with DATA mode off and no app mode (FT8, JS8 and so on), and
  FreeDV.
- **STT says "paused".** It pauses while you transmit.
- **STT shows no text.** The status line shows the last over: how long it
  was, and how long it took to transcribe ("6.2 s to transcribe"), or
  "nothing kept". The journal has a line for every over with what was
  heard and what was dropped and why: `journalctl -u piro -f | grep STT`.
  If transcribing takes longer than the overs, whisper.cpp falls behind
  and only the latest two waiting overs are kept: use a smaller model, a
  faster computer (`STT_URL`), or Deepgram. With Deepgram, a time of more
  than a second or two means a slow internet connection.
- **STT shows text that wasn't said.** Whisper makes things up on noise.
  Use it on signals you can mostly hear, and check by ear.
- **STT with Deepgram says "Transcription failed: Deepgram: HTTP 401".**
  The key is wrong or was deleted: check `DEEPGRAM_API_KEY` in
  `/etc/piro/piro.env` (no spaces or quotes around it). HTTP 402 means the
  account has no credit left. "connecting to Deepgram…" that ends in an
  error means the Pi can't reach `api.deepgram.com`: check its internet
  connection.
- **JS8 decodes nothing.** Check that signals show on the audio spectrum,
  and that the Pi's clock is right: JS8 needs it within a
  second or so of UTC (`timedatectl` should say "System clock synchronized:
  yes"). If others decode you late or not at all, try
  `VARA_AUDIO_LATENCY_MS` at 300 or 800.
- **The JS8 panel says "not running on the server".** Audio isn't set up
  (`AUDIO_RX_DEVICE`), or PiRO was updated without a restart.
- **VARA calls never connect, or links drop.** Both stations must use the
  same bandwidth (`VARA_BW`). Watch the status line: if the other station
  is heard (its CQ is listed, or "someone is calling…" shows) but the link
  fails, the timing may be off. Try `VARA_AUDIO_LATENCY_MS` at 300 or 800.
  Check the transmit audio level the same way as for the other digital
  modes: no ALC.
- **The VARA panel says "not running on the server".** The server has no
  VARA: either audio isn't set up (`AUDIO_RX_DEVICE`), or PiRO was updated
  but not restarted, so the old server is serving the new page (the build
  number beside the title is the server's). Restart it:
  `sudo systemctl restart piro`.
- **The VARA panel says why it can't run.** It needs `STATION_CALLSIGN` and
  a sample rate of 48000.
- **EasyPal shows the mode and S/N but no picture.** A plain (not
  Reed-Solomon) file needs every segment: one lost segment and it never
  completes. Ask the sender to use an `.rs` setting, or to send again. A file
  already received is not shown a second time. Below about 10 dB S/N
  (16-QAM) or 15 dB (64-QAM) segments are lost; mode B or E with 4- or
  16-QAM copes with weaker signals.
- **EasyPal sends a small or blurry picture.** The picture is made to fit
  `EASYPAL_TX_SECONDS`. In 90 s (mode B, 16-QAM, RS2) that is a JPEG of
  about 15 kB, so a photo goes out at about 430 to 550 pixels across. Allow
  120 or 180 s for a bigger picture, or turn `EASYPAL_TX_RS` down.
- **EasyPal won't send: "Put the radio on USB first".** EasyPal is sent on
  USB with DATA MODE. Pressing the EasyPal button sets USB.
