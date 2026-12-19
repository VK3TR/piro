The **Image** button selects SSTV on the first press, EasyPal on the
second and Radiofax on the third (then SSTV again).

## SSTV

The **Image** button's first press turns on SSTV (slow-scan television). It puts the radio
on the band's usual sideband (LSB below 10 MHz, USB above; DATA MODE only
while sending) and tunes to the band's SSTV frequency. Band buttons then do
the same:

| Band | Frequency (MHz) | Sideband |
|---|---|---|
| 40 m | 7.171 | LSB |
| 20 m | 14.230 | USB |
| 15 m | 21.340 | USB |
| 10 m | 28.680 | USB |
| 6 m | 50.950 | USB |

The usual 160 m (1.890 MHz) and 80 m (3.730 and 3.845 MHz) frequencies are
outside the Australian allocations, so on those bands, and on 30, 17 and
12 m, which have no usual SSTV frequency, the band buttons tune as normal.
The table is `SSTV_FREQUENCIES` in `src/client/app.js`.

The PTT button stays the ordinary voice PTT (for talking about the
pictures); pictures are sent with the panel's Send button (below). The
scope shows the 0-3 kHz audio spectrum with faint lines at 1200 Hz (sync),
1500 Hz (black) and 2300 Hz (white) to tune by.

The receiver waits for the VIS header that starts every SSTV picture, which
names its mode, and handles 25 modes: Martin M1-M4, Scottie S1, S2 and DX,
Robot 36, 72, 24 and the black-and-white 8, 12 and 24, PD 50, 90, 120,
160, 180, 240 and 290, Wraase SC-2 120 and 180, and Pasokon P3, P5 and P7.
It measures how far the signal is from the standard tones from the header
(so it copies a station up to about 150 Hz off), and its frequency
measurement gets more averaging as the signal gets noisier. The picture
panel under the S-meter fills in line by line as the picture arrives, with
the mode, line count and offset above it. When the picture ends, the
receiver finds the sync pulses' slope, which is how far the other station's
sound card clock is off, and redraws the picture straight. It then joins
the strip of recent pictures (the last 12, kept by the server, so another
browser or a reload sees them too).

* **Stop** ends the picture now and keeps what has arrived. A picture also
  ends by itself if the sync pulses stop for 12 lines (the signal has gone),
  and when you transmit.
* **Save** downloads the picture shown as a PNG, at its own resolution.
* Tap the picture to open it full size (pinch to zoom; tap again to close).
  Thumbnails show older pictures.
* Set `SSTV_SAVE_DIR` to have the server save every picture there as well.

Picture sizes are 320 × 256 for Martin, Scottie, Wraase and PD 50/90,
320 × 240 for Robot, 512 × 400 for PD 160 and 640 × 496 for PD 120/180/240
and Pasokon (800 × 616 for PD 290). On a phone the panel is about 360-430
points wide, which on a 2-3× screen is at least as many pixels as the
picture has.

The receiver is a JavaScript port of slowrx by Oona Räisänen OH2EIQ (ISC
licence); see [`third_party/sstv/README.md`](https://github.com/VK3TR/piro/blob/main/third_party/sstv/README.md)
for what was ported, the differences, and how it was checked (including
against audio from PySSTV, an independent encoder). It runs in a worker
thread, only while SSTV is selected and you are not transmitting. Not yet
tested over the air. The picture drawn while it arrives is not yet
slant-corrected, so from a station whose sound card is well off it leans
until it is redrawn at the end.

**Sending a picture.** Under the received pictures, **Camera** opens the
phone's camera (on a computer it opens a file chooser) and **Choose image**
picks an existing picture. The picture appears at the size and shape that
will be sent (320 × 256 for the default Scottie 1), filling the frame:

* **drag** it to choose what is shown, and **pinch**, scroll or use **Zoom**
  to get closer;
* the **callsign** (from `STATION_CALLSIGN`, editable) and an optional
  **second line** (for example a report, "UR 595", or a locator) are drawn
  in white with a dark outline on a translucent box, in the **corner** you
  choose. The tag is made as large as fits within half the picture's
  width and half its height, box included (160 × 128 pixels
  at most in Scottie 1);
* **Send** shows the mode and how long it takes (about 1 minute 56 seconds
  for Scottie 1 with the IDs). What is in the preview is exactly what is
  sent.

Sending works as for RTTY: the Pi encodes the picture (in a worker thread),
turns DATA MODE on so the radio takes USB audio, keys PTT, plays it, and
puts everything back afterwards, including if you press **Stop**. After the
picture come the **FSK ID** (the callsign as the short 1900/2100 Hz burst
that MMSSTV, slowrx and similar programs show as the sender's call) and a
**CW ID** ("DE" and the callsign at 20 WPM, 800 Hz). The sent picture joins
the strip, marked as sent.

While a picture is being prepared and sent, a progress box under **Send a
picture** shows the time sent and the total (for example `0:42 / 1:57`), a
bar marked where the picture ends and the IDs begin, what is going out now
(`VIS header`, `Picture · line 112 of 256`, `FSK ID`, `CW ID`) and the time
left, with a **Stop** button. The picture also fills in on the SSTV screen
above as it goes out, the part not yet sent dimmed, with a green line where
it has got to. Every browser connected to PiRO shows this, including one
opened part-way through, so a transmission started on one phone can be
watched or stopped from another.

The mode is set on the Pi with `SSTV_TX_MODE` (Scottie 1, `S1`, by
default; any of the receiver's mode ids, e.g. `M1`, `R36`, `PD120`).
SSTV is a full-power tone for one to four minutes, much harder on the
radio than voice: set `SSTV_TX_POWER_W` to send at lower power (it is put
back afterwards), or turn the power down yourself. `SSTV_FSK_ID=off` and
`SSTV_CW_ID=off` leave out the IDs; with no `STATION_CALLSIGN` there are
none. The usual 10-minute PTT cut-off still applies.

The encoder follows N7CXI's mode specifications: for Martin 1, Robot 36
and PD-120, its tones match PySSTV's, an independent encoder, to within a
few hertz throughout; Scottie modes include the starting sync pulse the
specification calls for. Sending has been tested with PiRO's own receiver
and a stub radio, not on air.

## EasyPal

The **Image** button's second press turns on **EasyPal** receive: digital
SSTV as EasyPal and QSSTV send it (HamDRM, a form of Digital Radio
Mondiale). The picture is sent as a file (usually JPEG or JPEG 2000) over
an OFDM signal about 2.4 kHz wide. PiRO receives and sends it.

- The radio goes to **USB**, on the band's EasyPal (digital SSTV) calling
  frequency if it has one: 7.173 MHz (40 m), 10.144 MHz (30 m), 14.233 MHz
  (20 m) or 21.337 MHz (15 m), as commonly listed. On other bands it stays
  where it is. The band buttons do the same while EasyPal is on. EasyPal is
  always USB: a USB signal heard on LSB is a mirror image and won't decode.
  The audio spectrum
  replaces the RF scope; a signal tuned right fills the space between the
  two guide lines (400 and 2750 Hz). The receiver copes with a mistuning of
  a few hundred hertz and shows it.
- Like Radiofax, EasyPal turns the radio's **NR** and **auto notch** off and
  selects **FIL1**, and puts them back when you leave
  (`EASYPAL_RADIO_SETUP=off` stops this). NR upsets the phase of the
  carriers, and the auto notch attacks the pilot tones.
- The panel shows what the receiver hears: the mode (A, B or E), the
  bandwidth, the QAM, the S/N, the sender's callsign and how many segments
  of the file have come. While a plain JPEG comes in, its top part is shown
  as it grows. When the file is complete it is shown, described, and added
  to the strip of recent ones (the last 8, for pages that open later). Tap
  the picture for full size; **Save** saves the file (a JPEG 2000 picture
  as the JPEG it was shown as, at most 1600 pixels across; `EASYPAL_SAVE_DIR`
  keeps the original).
- Files sent with Reed-Solomon protection (EasyPal's and QSSTV's `.rs1` to
  `.rs4`) are put back together when some segments are lost, once enough
  have arrived. A plain file needs every segment.
- `EASYPAL_SAVE_DIR` also saves every file, as it was sent.

The receiver is a JavaScript port of QSSTV's, run in a worker thread on
the server: 1 to 2% of a desktop CPU core (measured), so a few percent of a Pi's. It was checked against QSSTV's own
receiver on signals made by QSSTV's own transmitter, in all 72 mode
combinations and with noise, mistuning, clock errors, echoes and fading;
see [`third_party/qsstv-drm/README.md`](https://github.com/VK3TR/piro/blob/main/third_party/qsstv-drm/README.md).
A recording of a real EasyPal transmission found online (mode A, 64-QAM, a
10-megapixel JPEG 2000 photo sent with Reed-Solomon) decoded completely.
Not tested yet on a signal PiRO receives off air.

### Sending

Under the EasyPal picture, **Send a picture** offers **Camera** (the
phone's camera) and **Choose image**.

- The whole picture is sent, keeping its shape, fitted within 800 x 600.
  You can put your callsign (and a second line) in a corner, as for SSTV.
- **Send** shows the settings and the longest it will take. The server
  then makes the picture fit that time: it picks the best JPEG quality
  that fits (30 to 90), and makes the picture smaller if even quality 30
  is too big. It is sent as a JPEG, with Reed-Solomon protection
  (`.rs2` by default), named `CALL-YYYYMMDD-HHMMSS` (UTC).
- PiRO puts the radio in **DATA MODE** (and confirms it), sets the
  power if `EASYPAL_TX_POWER_W` is set, keys PTT and sends. Afterwards it
  puts the power and DATA MODE back. The radio must be on USB.
- Every browser shows the progress, the picture going out and a **Stop**
  button. A sent picture is added to the strip, marked "Sent".
- Sending stops if the last browser disconnects. The 10-minute PTT limit
  applies, and `EASYPAL_TX_SECONDS` can't be more than 540.

The settings are fixed on the Pi, as SSTV's mode is: `EASYPAL_TX_MODE`
(B), `EASYPAL_TX_BANDWIDTH` (2.5 kHz), `EASYPAL_TX_QAM` (16),
`EASYPAL_TX_PROTECTION` (high), `EASYPAL_TX_INTERLEAVE` (short),
`EASYPAL_TX_RS` (rs2) and `EASYPAL_TX_SECONDS` (90). The callsign sent in
every frame is `STATION_CALLSIGN`. Mode B, 16-QAM, high protection sends
about 290 bytes a second; the start and end of each transmission add
about 16 s. Guide, for mode B, 16-QAM and RS2:

| Time allowed | JPEG size | A photo is sent at about |
|---|---|---|
| 90 s | 15 kB | 430-550 pixels across |
| 120 s | 22 kB | 520-640 pixels across |
| 180 s | 34 kB | 640-800 pixels across |

The transmitter is a JavaScript port of QSSTV's. Its audio was checked
against QSSTV's own transmitter with the same file: the same frames, and
the same samples to within 2 parts in 32768, in modes A, B and E, both
interleaves and all three QAMs; QSSTV's receiver decodes it. Fitting the
picture and making 90 s of audio takes about 1.5 s on a desktop; expect
several seconds on a Pi (not measured).

**Tested on air** once, on 25 October 2026: a picture sent with the
defaults from an IC-7300 on 28.690 MHz was recorded on a KiwiSDR
(vk3jst.ddns.net) and decoded completely, at about 9 dB S/N. 42 of its
176 segments were lost and put back by Reed-Solomon. The first 22 s of
the recording is a test fixture. EasyPal itself has not been tried, but it uses the same
format.

## Radiofax

The **Image** button selects SSTV on the first press, EasyPal on the
second and **Radiofax** on the third (then SSTV again). Its label reads
"SSTV", "EasyPal" or "Fax" while one is on. Radiofax receives HF weather charts: frequency-modulated audio around
1900 Hz (black 1500 Hz, white 2300 Hz), 120 lines a minute, IOC 576, 1810
pixels a line. That is what the Bureau of Meteorology sends. It receives
only, on USB with DATA MODE off.

While Radiofax is on, the chart coming in is drawn where the spectrum
usually is, newest line at the bottom; tap it to open it full size. Below
the spectrum, the Radiofax panel shows what the receiver is doing, and has
**Start now**, **Stop** and **Save** buttons and the last few charts.

Below the S-meter are buttons for the VMC (Charleville, Qld) and VMW
(Wiluna, WA) frequencies, in order of their broadcast hours (UTC, from the
Bureau's technical guides). The ones not on the air now are dimmed, and
the one the radio is on is lit. A button tunes the radio 1.9 kHz below the
listed frequency, on USB, so the signal's centre is at 1900 Hz. Entering
Radiofax tunes the first button on the air now, unless the radio is
already on one of them.

Entering Radiofax also sets the radio up for fax: **NR off**, **auto notch
off** and **FIL1** (its widest filter). NR smears every quick black/white
change, so thin vertical lines vanish and text strokes come out hollow;
the auto notch attacks steady tones, which is what a white or black area
is. Leaving Radiofax (or the last browser closing) puts back whatever was
changed, unless you changed it yourself in the meantime; the filter is
only put back if the mode is still the same. `FAX_RADIO_SETUP=off` turns
this off.

| Station | Frequency (kHz) | Hours (UTC) |
|---|---|---|
| VMC, VMW | 5100, 7535, 10555, 11030, 13920, 15615 | all day |
| VMC | 2628 | 09-19 |
| VMW | 5755 | 11-21 |
| VMC | 20469 | 19-09 |
| VMW | 18060 | 21-11 |

How a chart is received:
- The start signal (black and white alternating at 300 Hz for 5 s) starts
  a chart.
- About 30 s of phasing lines follows: black, with one white pulse at the
  start of each line. PiRO lines the chart up on the pulse. It also
  measures how far the pulse drifts from line to line, which is the
  difference between the sender's clock and the Pi's sound card. Each line
  is then made that much longer or shorter, so the chart isn't slanted. The
  measurement is shown as "clock ±N ppm".
- PiRO looks for phasing lines all the time, so a chart still lines up if
  its start signal was missed, or if **Start now** was pressed during the
  phasing.
- A few phasing lines spoilt by noise (a static crash, a fade) don't end
  the phasing: it takes three bad lines in a row. So the whole 30 s is
  measured, and none of it is drawn as part of the chart.
- The clock is only measured from the phasing when the measurement is
  good to 25 ppm. Otherwise the phasing still lines the chart up, and the
  line length stays as it was.
- The clock error is kept (the median of the last 5, in
  `FAX_STATE_FILE`), so a chart without phasing, or the first one after a
  restart, starts with the right line length.
- Any chart whose clock wasn't measured from its own phasing is
  straightened when it ends: PiRO tries slants of up to 1.5 pixels a line
  and keeps the one that lines up its vertical edges best (frames, grids,
  coasts, the left edge of text), then shifts each line back. The chart
  then says "slant corrected". The slant found also counts as a clock
  measurement for later charts. Its left edge stays wherever the line
  happened to start, unless phasing lined it up.
- When a chart ends, noise damage is mended: a line spoilt across its
  width by a static crash (up to 3 in a row) is replaced by a blend of the
  lines either side, and patches of speckle much worse than the lines
  around them are smoothed. Clean drawing, text and grids are left alone.
  A deep fade that wipes out more lines can't be recovered. The chart
  then says how many lines were mended. `FAX_CLEANUP=off` turns this off.
- The stop signal (450 Hz) ends the chart. So do a new start signal,
  **Stop**, leaving Radiofax, transmitting, or 25 minutes.
- **Start now** begins a chart straight away, for a broadcast that is
  already under way. Its left edge is then wherever the line happens to
  start, and the clock correction is the last one measured.

Each chart is kept as a PNG (the last 6, for pages that open later; a page
that opens part-way through a chart is sent it so far). `FAX_SAVE_DIR`
also saves them to a folder. The receiver is PiRO's own JavaScript, run on
the server: 0.6% of a desktop CPU core (measured), so a few percent of a
Pi's. Not tested on an off-air signal yet.
