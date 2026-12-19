## Scope

**The scope stays centered on the current frequency, with 50kHz division
markers below it and a "Scope Span" slider (2.5/5/10/25/50/100/250/500
kHz, default 100kHz) to control the width to each side of center** (a
"100kHz" span tuned to 7100kHz displays 7.000-7.200MHz — confirmed on
real hardware; see `docs/ui-notes.md`/`docs/civ-notes.md`). Mode is set
to Center once
when scope output is enabled (`ScopeBridge#start()`) — Center mode's
displayed center automatically tracks the VFO on the radio itself, so
this one-time setup keeps it centered through band clicks, direct entry,
scope click-to-tune, and even the front panel, with no per-change command
needed. Span is **not** set at server startup at all — the client
requests the default itself once connected, and the same slider changes
it on demand via the `setScopeSpan` WebSocket request; the slider's own
value is an index into the eight span options (equal positions along its
range), and every one of their values maps exactly onto one of the
radio's 8 fixed presets, no clamping needed. The 50kHz gridlines/tick
labels are computed by
`scopeDivisions()` and drawn/rendered fresh on every scope line — see
`docs/ui-notes.md`.

Getting the span command right took real back-and-forth, worth tracking
honestly since it took a genuine upgrade in source quality to finally
resolve. Several wire-format guesses were tried and confirmed wrong by
real hardware testing — including one that had checked out byte-for-byte
against a concrete worked example from an informal online source, which
still turned out wrong: it claimed the value was a single-byte *index*
(0-7) and that presets were labeled by their **half**-width, both
incorrect. The breakthrough was Icom's own official IC-7300 CI-V
reference manual (Section 19), whose own reference table explicitly
confirms the value is the span **directly in Hz** — settling a question
no prior source had actually answered unambiguously. The manual also
revealed a second, separate bug: scope mode-setting needed a 2-byte
payload, not the 1-byte one this project had been sending (which hadn't
been causing visible failures, just not matching spec). The exact byte
*position* of the span value within its 6-byte payload still isn't
independently hardware-confirmed the way frequency encoding is — PDF
extraction of the manual's own diagram is inherently lossy — so
`test/manual-scope-span-diagnostics.js` has been updated with the
manual-derived encoding as its primary candidate for final verification
against real hardware. See `docs/civ-notes.md` for the full history and
`docs/ui-notes.md` for the span slider.

**S-meter**: bucketed into 16 segments (S0 through S9 individually,
+10dB through +60dB over S9) using real calibration data — refined
twice now as better data became available: first an even-spacing
placeholder (no manufacturer table existed at the time; Icom's S-meter
is well-documented as non-linear/inconsistent across models/firmware),
then a supplied raw-value-range table that could only distinguish
"S1-S3" as one combined bucket, and now a power-curve-derived table
giving individual S1-S9 buckets, superseding that combined range
entirely. Just the bucketed label is shown (e.g. "S7") — an earlier
version also showed the raw value alongside it, dropped per explicit
request (see `docs/ui-notes.md`).

**VSWR while transmitting**: the same S-meter bar switches to showing
VSWR (green ≤1.5, orange >1.5–3, red >3, capped at 5) whenever PTT is
active, reverting back once released. `CivDriver#getSWR()` reuses the
S-meter's now-hardware-confirmed byte decode, since it lives under the
same CI-V command group and Icom's manual documents it in the identical
table style — a reasoned extension backed by clean matches against all
of the manual's own documented examples, but **not independently
confirmed against a real transmit into a known load** the way S-meter
itself now is. See `docs/civ-notes.md` for the full reasoning and
`src/client/vswr.js`/`test/vswr.test.mjs` for the raw-to-VSWR conversion.

**Receive filter (Filter 1/2/3)**: no standalone CI-V command exists for
this — it's the second byte of the existing mode-set command, so
`CivDriver#setFilter()` reads the current mode first and resends it
unchanged alongside the new filter byte, rather than risking an
accidental mode change.

**Transmit power (100/75/50/25/5W dropdown)**: `CivDriver#setTxPower()`
converts watts to the CI-V level's raw 0-255 range via a **simple linear
assumption** (100W rated max) — that part remains unverified. The byte
*encoding* itself, however, was tested on real hardware and found
wrong: the first attempt (standard BCD) got every write rejected
outright (NG), root-caused to an invalid byte value for higher
wattages, and fixed by reusing the packing already confirmed for the
S-meter. See `docs/civ-notes.md` for the full story, and
`test/manual-txpower-diagnostics.js` if it's still rejected on your
hardware (safe to run — it never engages PTT or transmits anything).

**RX gain (vertical slider, right of the scope)**: raw 0-255, no unit
conversion, defaulting to 255 (max). Applies the TX power lesson
immediately rather than repeating it — RF gain lives in the same CI-V
command group as TX power, so `CivDriver#setRxGain()` uses the same
byte packing from the start. Worth being precise about what that rests
on: it's an inference on top of an inference (TX power's fix for its own
NG rejection hasn't itself been hardware-confirmed yet), not something
independently verified for RX gain specifically. See `docs/civ-notes.md`.

**CW iambic paddle**: replaces the PTT button with Dot/Dash buttons
whenever the mode is CW. Real limitation worth stating plainly: there's
no CI-V primitive for timed keying, so every element goes through the
same PTT toggle used for voice, over the full WebSocket + serial round
trip — expect visibly less precise timing than a hardware keyer,
especially at higher WPM. Defaults to a conservative 15 WPM given that
latency. See `docs/ui-notes.md` for the full design, including a
defense-in-depth session timer that closes a real gap in the PTT
watchdog below (a stuck paddle producing continuous keying wouldn't
otherwise trip it, since each element's brief gap resets the server-side
timer).

**PTT fail-safe (10-minute automatic cutoff)**: enforced server-side,
required for this style of remote operation under the Australian
amateur class licence (`Radiocommunications (Amateur Stations) Class
Licence 2023`, s.13(4)(b)). Deliberately not client-side — the server is
the persistent process, so a crashed browser tab or dropped network
connection while transmitting still gets caught, which is exactly the
scenario the rule exists to guard against. Normal CW keying never trips
it, since every PTT-off (including the natural gaps between keyed
elements) resets the timer — only a truly continuous, unbroken
transmission accumulates toward the limit. See `docs/civ-notes.md` for
the full design and the one known gap (not persisted across a server
restart) that's accepted rather than solved.

## Waterfall colours

The RF waterfall uses Google's "Turbo" colour map from the noise up to
S9: dark blue, cyan, green, yellow, orange, dark red. Above S9 it goes
bright red, orange and yellow, and turns white at S9+60 dB. So anything
at S9 or more stands out, and the strongest signals are the brightest.
The FT8 and digital-mode audio waterfall still uses Turbo over its whole
range.

The radio's scope sends a raw number for each point, not an S-meter
reading. So PiRO needs to know which number is S9 (`SCOPE_S9_LEVEL`,
default 100) and which is S9+60 (`SCOPE_TOP_LEVEL`, default 160). The
defaults assume the IC-7300 sends 0 to 160 at about 1 dB a step. They
have not been checked against a real signal. To set them for your radio:

1. Tune a steady signal that the radio's S-meter shows as S9.
2. Run `node test/manual-scope-test.js /dev/ttyUSB0` (stop PiRO first). It
   prints the lowest and highest value of each scope line. The highest is
   that signal: use it for `SCOPE_S9_LEVEL`.
3. For the top, either read a much stronger signal the same way, or use
   the highest value the scope ever sends.

The scope's REF level, the preamp and the attenuator all move the scope
values. Take the readings with the settings you normally use.


## CW decoders

**CW decoder**: activates automatically whenever mode is CW, decoding
from the radio's own RX audio server-side (a hard dependency on
`AUDIO_RX_DEVICE` being configured — see below) and streaming text to a
scrolling ticker under the S-meter. Built and tuned against synthetic
generated audio, not assumed correct — four real bugs (a cold-start
silent-drop bug, a wrong-direction speed-adaptation bug, a genuine
noise-vs-speed-range tuning tradeoff, and a bug where any message
starting with a dash — including "CQ", the most common CW call there is
— had its very first character misread) were found and fixed this way;
see `docs/civ-notes.md` for the full account. Clicking to tune the scope
while in CW mode also sets the exact clicked frequency rather than
snapping to the nearest kHz, the same as RTTY mode, since a CW signal's
own bandwidth is too narrow for kHz-precision tuning to reliably land on
it. Worth being direct about realistic expectations: like any CW
decoder, weak or noisy signals degrade it, sometimes significantly —
this is a genuinely useful aid for clean-to-moderate signals, not a
guarantee of accurate copy in poor conditions, the same caveat that
applies to dedicated hardware/software CW decoders generally. The app
uses "CW3", the DeepCW decoder, and the mode chip just reads "CW". Two
other decoders are kept but hidden for now (since v84): to offer them
again, set `CW_DECODERS_IN_UI` in `src/client/app.js` to
`['CW1', 'CW2', 'CW3']`; the chip then reads "CW 1"/"CW 2"/"CW 3" and a
click while already in CW cycles CW1 -> CW2 -> CW3 -> CW1. "CW1" is the original decoder
described above, "CW2" is a from-scratch port of Jonathan Dawson's
"Hamfist" decoder (https://github.com/dawsonjon/HamFist): an FFT-based
design that decodes across several frequency channels at once (no pitch
calibration needed — whichever channel has the tone lights up on its
own), with histogram-based (rather than fixed-ratio) dot/dash/gap
classification and a Bayesian beam-search decode backed by a ~9800-word
autocorrect dictionary; and "CW3" is a neural-network decoder ported from
`e04/deepcw-engine` (https://github.com/e04/web-deep-cw-decoder): a small
CNN+CTC model run via `onnxruntime-node`, with no timing/classification
model at all. Unlike CW1/CW2, CW3 doesn't decode live character-by-
character — it batches 5-20 second audio windows through the model, so
its output arrives in bursts every several seconds rather than as each
element is keyed. It also depends on a native `onnxruntime-node` binary
for the host platform: prebuilt binaries cover 64-bit Raspberry Pi OS
(Pi 4/5, `linux-arm64`), but *not* 32-bit `armv7` (`linux-arm`); if no
matching binary is available, CW3's model fails to load and that failure
is surfaced as an error banner while CW3 is selected, rather than
silently decoding nothing. Bundling this model is also why the project as
a whole is now AGPL-3.0-only — see "Licence" below. See
`docs/ui-notes.md`'s "CW decoder" section, `src/audio/hamfist-cw-decoder.js`'s
and `src/audio/deepcw-decoder.js`'s own doc comments for the full
comparison.

**RTTY decoder**: activates automatically whenever mode is RTTY, decoding
Baudot/ITA2 from the radio's own RX audio server-side (same
`AUDIO_RX_DEVICE` dependency as the CW decoder) and streaming text to a
scrolling ticker under the S-meter, the same presentation as CW's own. The
RF scope also draws a second dashed marker while RTTY is active: a blue
dashed line 170Hz below the tuned-frequency marker (which stays its usual
green), marking the mark/space shift — trace-only, like the tuning marker
itself, not drawn into the waterfall. Clicking to tune the scope while in
RTTY mode also sets the exact clicked frequency rather than snapping to
the nearest kHz, since RTTY's tones are packed too closely together for a
1kHz snap to reliably land where intended. A "Reverse" checkbox next to
the ticker swaps which tone (mark/space) the decoder treats as which —
RTTY polarity genuinely isn't predictable from the radio's mode alone (it
depends on both stations' equipment), so a signal using the opposite
polarity from the decoder's assumption previously decoded nothing at all;
see `docs/ui-notes.md`'s "Real bug found" writeup for the full story.
Unchecked by default.

## FT8 and FT4 internals

**FT8 (RX + manual TX)**: since the IC-7300 has no native "FT8" CI-V
mode — the radio only ever sees `USB` — FT8 is an app-level concept
layered on top: opening the FT8 panel puts the radio on USB and starts
decoding 15-second, UTC-slot-aligned band activity from the same RX
audio the CW decoder and voice RX use, showing decoded callsigns/grids/
reports in a band-activity table. Selecting FT8 (and any subsequent band
change while it's active) auto-tunes the dial to that band's standard
FT8 calling frequency. Every transmission is started by the operator:
you compose or pick a message and send it, and the app keys PTT itself
and plays the encoded tone out at the next slot boundary. The guided QSO
sequence (below) suggests each reply, but it never sends one by itself.
Full WSJT-X-style auto-sequencing, where the software decides *and*
transmits each step of a QSO, is deliberately not built: the operator
supervises every transmission. See `docs/ui-notes.md` for the reasoning.
Decoding is
CPU-heavy (real seconds per slot on a busy band), so it runs in a
background worker thread, not the main server process, to avoid
stalling CI-V/audio/WebSocket handling. While the FT8 panel is open, the
RF scope display is replaced by a live spectrum/waterfall computed with
a real FFT of the RX audio itself (0-3000Hz above the dial, matching
WSJT-X's own FT8 display exactly, updated a few times a second) rather
than a crop of the radio's coarser CI-V sweep — see `docs/ui-notes.md`
for the full pipeline. Uses
[`@e04/ft8ts`](https://www.npmjs.com/package/@e04/ft8ts) — see
**Licence** below for what that means for this project. Entering FT8 mode
also turns on the IC-7300's separate **DATA MODE** setting (not just the
`USB` operating mode) — required for the radio to actually source TX
audio from the USB connection rather than the front-panel mic. **If FT8
transmissions still aren't being heard by other stations, check on the
radio itself: Menu > Set > Connectors > MOD Input, and confirm the "DATA
ON" entry (not just "DATA OFF") is set to USB** — this is a menu setting
CI-V cannot change remotely; see `docs/civ-notes.md`'s "DATA MODE"
section for the full story. PTT is held for
the encoded waveform's nominal playback duration *plus* a
`PTT_RELEASE_MARGIN_MS` (300ms default, `src/audio/ft8-bridge.js`) safety
margin before releasing, since handing PCM to the ALSA playback pipe
doesn't mean it's already reached the speaker — releasing PTT too early
truncates the tail of the transmission; see `docs/ui-notes.md`'s "Real bug
found" writeup for the full story.

The FT8 and FT4 transmit audio fades in and out, which avoids key clicks:
the encoder applies WSJT-X's raised-cosine ramp (about 16 ms for FT8 and
40 ms for FT4), and a test checks it survives the resampling to 48 kHz.

**Guided FT8 QSOs**: with `STATION_CALLSIGN`/`STATION_GRID` configured
(see above), the FT8 composer starts each session with a default
`CQ {CALLSIGN} {MAIDENHEAD}` message, and `src/client/ft8-qso.js` drives
the standard FT8 exchange as a guided sequence: clicking a decoded CQ (or
sending your own CQ and having someone answer it) prefills the next
message the standard exchange calls for at each step — grid, then signal
report, then acknowledgement, then RRR73/73 — as each reply is actually
decoded, tracking one QSO at a time. The rows belonging to the
in-progress QSO are highlighted in the band-activity table, and its
frequency is marked on the FT8 spectrum and used to target that QSO's own
replies (standard operating practice: reply on the frequency the other
station is actually listening on, not always your own calling
frequency), all via the optional `freqHz` on `sendFt8` (see the protocol
section below). The same targeting is available manually: hovering the
FT8 spectrum shows a 50Hz-snapped frequency tag, and clicking it sets that
as the next transmission's frequency (marked with the same amber marker
used for an in-progress guided QSO). Absent a guided QSO or a manual
click, a fresh CQ goes out at a default TX frequency of **1500Hz**,
tracked per-session: clicking a new frequency on the spectrum updates
that default too, so it sticks for the rest of the session (until the
page is reloaded) rather than reverting after the next send — see
`docs/ui-notes.md`'s "Default FT8 TX frequency" note. This is still guidance, not automation: every suggested
message still has to be reviewed and sent by the operator, same as any
other composer text — see `docs/ui-notes.md`'s "What's still Phase 3
(explicitly not built)" note on why full auto-sequencing (deciding *and
transmitting* without a human per message) is a deliberate scope
boundary, not a missing feature.

## Audio levels, HTTPS, several browsers and the screen

- **Microphone access (PTT/TX audio) requires HTTPS** when accessing from
  any device other than the Pi itself — over plain HTTP on a LAN address,
  `navigator.mediaDevices` is unavailable entirely in the browser, not
  just degraded. RX (speaker) audio and everything else works fine over
  plain HTTP. The server supports TLS directly via `TLS_CERT_PATH`/
  `TLS_KEY_PATH` env vars — see `docs/pwa-notes.md` for cert generation
  options and trade-offs.
- Service worker/installability also wants HTTPS, but degrades gracefully
  (`docs/pwa-notes.md`).
- No arbitration between multiple clients transmitting simultaneously
  (`docs/ui-notes.md`) — everyone has equal control.
- **USB audio levels are maxed on every server start**, on both sides of
  the link: the Linux/ALSA side (best-effort, via `amixer`) so the USB
  codec doesn't get left at some unpredictable gain — see
  `docs/audio-notes.md` for how to disable this — *and* the radio's own
  internal levels for the same signal path (CI-V `1A 05 00 60`/`00 65`,
  "AF output level to ACC/USB"/"MOD input level from USB" — see
  `docs/civ-notes.md`, and `CIV_MAXIMIZE_USB_LEVELS` above to disable
  just that half). A real caveat either way: 100% capture/level risks
  clipping on transmit depending on your radio's own input sensitivity,
  worth checking your actual TX audio quality.

The page also requests a **Screen Wake Lock** as soon as it loads, so a
phone's own screen timeout doesn't interrupt an operator mid-QSO while
they're just listening/watching rather than actively touching the
screen — re-requested automatically whenever the page becomes visible
again after being backgrounded (the browser force-releases the lock
while hidden). Requires a secure context (`https://`, same as the
service worker — see `docs/pwa-notes.md`) and a browser that implements
the API; degrades to the phone's normal screen-timeout behavior
otherwise, with no other effect on the app. See `docs/ui-notes.md`.

## Compressed audio

The server encodes each compressed format once for all the browsers that
use it, and only while one does. On a Raspberry Pi 4 the Opus encoder
should take a few per cent of one core (it took 1% on a desktop). The
codec code that both ends share is `src/client/audio-codec.js`.
