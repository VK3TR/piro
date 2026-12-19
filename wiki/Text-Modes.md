The **TTY** button steps through six text modes:

1. The first click selects the radio's RTTY mode, and the button now reads **RTTY**.
   Selecting RTTY also tunes to the middle of the band's digital-modes segment
   in the WIA band plan (e.g. 14.091 MHz on 20 m; see the table below), and band
   buttons then do the same.
2. The next click switches to **JTTY**, and the button reads **JTTY**.
   Entering JTTY also tunes to the standard JTTY dial frequency for the current
   band (e.g. 14.090 MHz on 20 m; the list is the WSJT-X 3.3 beta's and is marked
   preliminary), and band buttons then go to each band's JTTY frequency.
3. The next click switches to **Olivia** (Olivia 8/250), and the button reads
   **Olivia**. Entering Olivia tunes to the band's Olivia calling frequency
   (e.g. 14.0715 MHz dial on 20 m), and band buttons then go to each band's.
4. The next click switches to **JS8** (see [JS8](JS8)), and the button
   reads **JS8**. Entering JS8 tunes to the band's JS8 frequency (14.078 MHz
   dial on 20 m).
5. The next click switches to **VARA** (see [VARA chat](VARA-Chat)), and
   the button reads **VARA**. Entering VARA tunes to the band's VarAC
   calling frequency (14.105 MHz dial on 20 m).
6. The next click switches to **Feld-Hell**, and the button reads
   **Feld-Hell**. Entering Feld-Hell tunes so a signal on the band's Feld-Hell
   frequency (e.g. 14.063 MHz on 20 m) comes out at the audio tone (dial
   14.062 MHz with the default 1000 Hz tone), and band buttons then go to
   each band's.
7. The next click goes back to **RTTY**, and so on round.
8. Picking any other mode (LSB, USB, AM, FM, CW, FT8, FreeDV) puts the button
   back to **TTY**.

While a TTY mode is selected, a text box and a **Send** button replace the
PTT button (in VARA, Send works only during a QSO; in JS8 it sends from the next slot). Enter in the text box also sends. While a message is going out,
Send turns into **Stop**, which cuts the transmission short and releases PTT.
The Space bar does not key the microphone in these modes. The text box starts
with a CQ built from `STATION_CALLSIGN` (if set), and keeps whatever you
type when you switch between the modes.

**RTTY band frequencies.** RTTY has no calling frequencies, so PiRO starts
you in the middle of each band's narrowband digital segment from the WIA's
band plan (the WIA Technical Advisory Committee's
[HF digimodes paper](https://www.wia.org.au/members/bandplans/data/documents/TAC%20Band%20Plans%20-%20HF%20Digimodes%20170103.pdf)),
to tune around from. The radio's RTTY mode displays the mark frequency.

| Band | WIA digital segment (MHz) | PiRO tunes to (MHz) |
|---|---|---|
| 160 m | 1.800–1.810 | 1.805 |
| 80 m | 3.620–3.640 | 3.630 |
| 40 m | 7.040–7.060 | 7.050 |
| 30 m | 10.130–10.140 | 10.135 |
| 20 m | 14.070–14.112 | 14.091 |
| 17 m | 18.100–18.110 | 18.105 |
| 15 m | 21.070–21.125 | 21.0975 |
| 12 m | 24.920–24.930 | 24.925 |
| 10 m | 28.050–28.150 | 28.100 |

6 m has no segment in the paper, so its band button works as usual. The same
paper proposes moving 80 m to 3.570–3.600 MHz (where most of the world's
80 m RTTY is) and widening the 30, 17, 15, 12 and 10 m segments; the table is
`RTTY_FREQUENCIES` in `src/client/app.js` if the plan changes. Busy RTTY is
often elsewhere in the segment (on 20 m, 14.080–14.099), and keep clear of
the beacons at 14.100, 18.110, 21.150 and 24.930 MHz.

**RTTY** sends your text as audio-frequency-shift keying (AFSK): 45.45 baud,
170 Hz shift, with mark always the **higher** of the two RF frequencies, as
RTTY convention requires. The radio's own RTTY mode does not transmit audio
from USB (it keys FSK from its RTTY keying line, so on its own it would just
send a steady carrier). So when you press Send in RTTY, PiRO:

1. reads the frequency the radio shows in RTTY mode, which is the mark frequency;
2. switches to **LSB** with DATA MODE on below 10 MHz, or **USB** with DATA
   MODE on from 10 MHz up, and moves the dial so the mark lands exactly on
   that frequency;
3. keys PTT and plays the tones (on LSB, mark 2125 Hz and space 2295 Hz audio,
   dial 2125 Hz above the mark; on USB, mark 2295 Hz and space 2125 Hz audio,
   dial 2295 Hz below the mark; either way space ends up 170 Hz below mark);
4. puts the radio back in RTTY mode, with its filter, on the mark frequency.
   This also happens if you press Stop or something goes wrong.

The page keeps showing RTTY and the mark frequency throughout, and the status
line says which sideband was used. The "Reverse" tick-box swaps mark and space
for transmit as well as receive, and the radio's RTTY-R mode is kept reversed.
As with FT8, the IC-7300's DATA MOD setting must be USB for the audio to reach
the transmitter. Tested against PiRO's own decoder and a stub radio, not on air.

**RTTY receive.** In RTTY, a ticker under the S-meter shows the RTTY
decoded from the received audio. The scope marks the space tone with a
blue dashed line 170 Hz below your frequency. If a signal decodes as
nonsense, tick **Reverse**: RTTY stations don't all use the same polarity.

**JTTY** is a mode from WSJT-X 3.3 (beta): 4-tone Gaussian FSK at 31.25 baud,
no time slots, one to sixteen 1.9-second frames per message, with strong
error correction (a K=10 convolutional code and a CRC). Text is packed into
the fewest frames, so "CQ VK3TR CQ" takes one frame while free text takes
one frame per five characters. A message can be up to 80 characters. Selecting
JTTY puts the radio on USB with DATA MODE on, as FT8 does. Transmission starts
the moment you press Send, with the lowest tone at `JTTY_TX_FREQ_HZ` (1450 Hz
by default, so the signal sits around 1500 Hz). The **TX freq** box above the
text field sets the frequency for the next message.

**JTTY receive.** While JTTY is selected, a table under the composer lists
messages as they are decoded: UTC time, audio frequency, SNR and text. A line
shows in amber and grows frame by frame while the message is still arriving;
a lost frame shows as " ... ". The spectrum scope switches to the same 0-3 kHz
audio spectrum FT8 uses, with an amber marker at your transmit frequency;
click the spectrum, or tap a decoded line, to move that frequency onto a
station. Decoding happens on the Pi in a worker thread and
only runs while JTTY is selected and you are not transmitting. It searches
`JTTY_RX_LOW_HZ`..`JTTY_RX_HIGH_HZ` (by default the whole 200-2900 Hz
passband) plus two fixed channels around 1350 and 1650 Hz. The default `economy` effort keeps the load low on a Raspberry Pi 4;
see `JTTY_RX_QUALITY`.

The encoder and decoder are JavaScript ports of WSJT-X's; see
[`third_party/jtty/README.md`](https://github.com/VK3TR/piro/blob/main/third_party/jtty/README.md) for what was ported
and how both were checked against WSJT-X's own programs. The receiver is not
tested over the air, and, as with WSJT-X itself, noise can occasionally
produce a false decode.

**Olivia** is the 8-tone, 250 Hz-wide variant of
[Olivia MFSK](https://en.wikipedia.org/wiki/Olivia_MFSK), the most common
starting point on HF: 31.25 baud, each block of 64 symbols carrying three
characters with strong error correction, so text goes at about 1.5
characters a second and copies at around −14 dB S/N. It is compatible with
fldigi's Olivia 8/250. Selecting Olivia puts the radio on USB with DATA MODE on,
as JTTY does. The **Centre** box sets the audio centre frequency (1500 Hz by
default, `OLIVIA_FREQ_HZ`) used both for sending and for receiving; click the
spectrum to move it. Like fldigi, PiRO starts every transmission with the
short start tones at the band edges and ends it with stop tones. A message
can be up to 300 characters (about 3.5 minutes on air). Characters 128-255 are
sent with fldigi's 8-bit escape, and characters beyond that as ".".

**Olivia receive.** While Olivia is selected, the panel under the S-meter
shows received text as a running transcript, with your own transmissions
inline in amber, and a line giving the time, the S/N figure and how far the
signal is from the centre. The receiver searches 125 Hz either side of the
centre, so a station a little off frequency is still copied; **Tune to
signal** moves the centre onto it, so your reply goes out where that station
is. As with fldigi, text appears about four blocks (8 s) after it is sent,
because the receiver averages over several blocks before deciding.
Decoding runs on the Pi in a worker thread, only while Olivia is selected
and you are not transmitting.

PiRO filters out the junk characters fldigi prints with its squelch off, in
two ways. A block is only shown if its own S/N is strong enough, as well as
the averaged one, and blocks containing control codes that text never uses
are dropped. In testing that removed every false character from 1,000 s of
plain noise (fldigi printed 59 a minute) without losing any copy down to
−14 dB. A strong neighbouring Olivia signal just outside the search window
can still leave a stray character or two. Set `OLIVIA_SQUELCH=off` to get
fldigi's exact behaviour.

The Olivia modem is a JavaScript port of Pawel Jalocha's code in fldigi; see
[`third_party/olivia/README.md`](https://github.com/VK3TR/piro/blob/main/third_party/olivia/README.md) for what was
ported and how it was checked against a reference program built from
fldigi's own source. It has not yet been tested over the air.

**Feld-Hell** is the classic Hellschreiber mode: each character is drawn,
column by column, from a 7-dot-high font and sent by keying a single tone on
and off (17.5 columns a second, 122.5 baud, about 2.5 characters a second, a
signal some 350 Hz wide). There is no code to decode at the other end; the
receiver paints the tone as a picture and you read it, which is why
Feld-Hell copies through noise and fading that would garble a coded mode.
PiRO also reads the picture as text for you (see below).
Selecting Feld-Hell puts the radio on USB with DATA MODE on, as JTTY and
Olivia do. The **Tone** box sets the audio frequency (1000 Hz by default,
`HELL_TONE_HZ`), used both for sending and for receiving; click the spectrum
on a signal to move it there (to the nearest 10 Hz). Transmissions are sent
exactly as fldigi sends them, with its default font and 2 ms keying shape,
and begin and end with "...". A message can be up to 400 characters (under
three minutes); characters the font does not have are sent as a blank gap.

**Feld-Hell receive.** While Feld-Hell is selected, the scope's upper part
still shows the 0-3 kHz audio spectrum (with an amber marker at the tone),
but its waterfall becomes the received picture, scrolling in from the right
as it arrives. As in fldigi, each column is shown twice, one copy above the
other (the previous column under the current one): Feld-Hell has no synchronisation, so text drifts up or down the
picture, and this way a whole line of it is always in view. Text that slopes
means the other station's timing is slightly off; it is still readable.
The receiver listens about 150 Hz either side of the tone. It is cheap enough
to run on the Pi's main thread, and only runs while Feld-Hell is selected and
you are not transmitting.

**Feld-Hell text.** Below the picture, a **Feld-Hell text** panel shows what
PiRO reads from it. It matches the picture against the font fldigi (and
PiRO) send with, letter by letter, allowing for where each letter sits up or
down the picture and for slant, and prints what it reads about two seconds
behind the picture. Your own transmissions appear in amber, as in Olivia's
panel, and a browser opened later is sent the recent text. In tests through
PiRO's own transmitter and receiver, with random callsign-like text:

| Signal (S/N in 3 kHz) | 10 dB | 3 dB | 0 dB | −3 dB | −6 dB | −9 dB |
|---|---|---|---|---|---|---|
| Characters wrong | 0.6% | 0.3% | 1.3% | 5.5% | 33% | 95% |

Timing errors of ±0.1% (text sloping in the picture) make no difference.
To keep noise from being printed as letters, it waits for a run of good
matches before printing anything: no false characters were printed in five
minutes of noise alone. So on a weak signal it may print nothing, or only
part of it, while you can still read the picture. Trust the picture.

Limits:
* It only reads fldigi's default Feld-Hell font ("hell 12"). Another font,
  "wide" Hell (each column sent twice) or hand-sent Hell won't read.
* Several lower-case letters are drawn exactly like capitals in this font,
  so they read as capitals; the ones drawn differently (such as e and k)
  read as lower case.
* fldigi's opening "..." isn't printed: dots are too small to start the
  text, because noise fits them too easily. The closing "..." is.
* Deep fading loses the faded part, as it does for your eye.
* It costs a few percent of a Pi's CPU while Feld-Hell is selected. It has
  not yet been tested on real off-air signals.

The Feld-Hell modem is a JavaScript port of fldigi's; see
[`third_party/feldhell/README.md`](https://github.com/VK3TR/piro/blob/main/third_party/feldhell/README.md) for what was
ported and how the transmitter was checked against fldigi's own code. It has
not yet been tested over the air.

Transmit is refused if the radio is already transmitting. The usual PTT
watchdog (ten minutes) still applies.
