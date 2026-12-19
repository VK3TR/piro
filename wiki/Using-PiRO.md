Open `http://<pi-hostname-or-ip>:8080` (or `https://` if you set up a
certificate) in a browser. A phone works well. You can add PiRO to the
home screen: see
[`docs/pwa-notes.md`](https://github.com/VK3TR/piro/blob/main/docs/pwa-notes.md).

## The screen

From the top:

- **Connected (2)**, at the top right: whether this browser is connected
  to PiRO, and how many browsers are connected now, yours included.
- **Frequency.** Tap it to type a new one, in MHz, or **drag the box left
  and right to tune** — a slow drag steps in 100 Hz, a fast swipe in 1 kHz.
  On a desktop you can **scroll the wheel** over it: over a single digit it
  steps that digit's place, elsewhere 100 Hz a notch (1 kHz with Shift). A
  row of ticks slides under the green centre mark as it changes. The
  **−10**, **−1**, **+1** and **+10** kHz buttons step it too, and
  **hold one down** to repeat — it speeds up the longer you hold. It is
  shown in groups, like 14.195.000.
- **Band**: 160 m to 6 m. In the digital and picture modes a band button
  goes to that mode's usual frequency on the band (see each mode below).
  **Current conditions**, beside "Band", opens the band conditions table
  (see [Current conditions](Current-Conditions)).
- **Band, Mode and RX Functions on a phone.** Each is a panel that starts
  closed. Tap its header to open or close it. The Band and Mode headers
  show the current band and mode, so you can see them with the panel
  closed. On a wide screen (900 px or more) the panels are always open.
- **Mode**: two rows of four.
  - **SSB**, **AM**, **FM** and **CW** are the radio's own modes. SSB picks
    the usual sideband (LSB below 10 MHz, USB above). Press it again to
    swap sidebands. It reads **LSB** or **USB** while selected.
  - **TTY** steps through RTTY, JTTY, Olivia, JS8, VARA and Feld-Hell.
  - **DIGI** steps through FT8, FT4 and WSPR.
  - **FreeDV** is RADE digital voice.
  - **Image** steps through SSTV, EasyPal and Radiofax.

  Each button shows the mode it is in.
- **RX-ANT** (IC-7300MK2 only, under RX Functions) switches both receive
  connectors together. Off uses the main antenna directly. On sends the main
  antenna to RX-ANT OUT and receives from RX-ANT IN. An unconnected input
  can make reception go quiet. On USB use `CIV_RADIO_MODEL=IC-7300MK2`
  for the standard B6 address. LAN identifies the radio automatically.
- **Receive buttons**: **P.Amp** (Off, 1, 2), **NR**, **Notch** and
  **Filter** (1, 2, 3). Each press steps to the next setting. Below them
  are **HamNoise** (see [HamNoise](Optional-Components#hamnoise-hamnoise-button)) and
  **Squelch** (see [Voice squelch](Voice-Modes#voice-squelch)).
- **Meter.** Tap its title to choose what it shows: **S-meter**, **SWR**
  or **ALC**, then round again. The labels under the bar change to match.
  Each browser remembers its own choice.
  - **S-meter**: S0 to S9, then +10 to +60 dB (red over S9). While you
    transmit it shows SWR instead, as the S-meter reads nothing then.
  - **SWR**, while you transmit: 1.0 to 5.0, green up to 1.5, amber to 3,
    red above. On receive it says "on transmit".
  - **ALC**, while you transmit: the radio's ALC meter as a percent of its
    scale (CI-V reports 0 to 120). Use it with **Mic** to set your drive.
    On receive it says "on transmit". Not yet checked against the radio's
    own ALC meter.
- **The controls row**: **Speaker**, **Audio**, **Tuner**, **Tune**, **Mic**
  and **Power**, on one line. Each shows its name small above its setting.
- **Speaker** starts the received audio. Browsers only play sound after a
  tap, so it starts off. **Audio** picks full or compressed audio for this
  browser (see [Compressed audio for remote use](Voice-Modes#compressed-audio-for-remote-use)).
- **Tuner** turns the antenna tuner on and off. **Tune** starts one tune.
- **Mic**: microphone gain for this browser, +20 dB to −20 dB (0 dB to
  start). Shown whenever the PTT button is. Microphones differ a lot
  between phones, laptops and headsets, so each browser has its own
  setting and remembers it. It changes only your voice from this
  browser's microphone (including FreeDV), not the digital modes, whose
  audio is made on the Pi. Above about 80% of full scale, peaks are
  rounded off rather than clipped hard. Watch the **ALC** meter while you
  talk to set it. Not tested on air.
- **TX Adjust**: software drive for the digital and data modes (FT8/FT4,
  WSPR, JS8, RTTY, SSTV, FreeDV and the rest) — the counterpart to
  **Mic** for the audio PiRO generates on the Pi, so it shows only in those
  modes. A compact dB value; tap it for a slider. Attenuation only, 0 dB
  down to a floor (`DIGITAL_TX_GAIN_MIN_DB`, −50 dB by default): like
  WSJT-X's Pwr slider, set it while watching the **ALC** meter. Unlike
  **Mic**, it is one shared setting for the radio, so every browser sees the
  same value.
- **Power**: 100, 75, 50, 25 or 5 W (1 to 5 W in WSPR).
- **Spectrum scope and waterfall**, if `CIV_SCOPE_ENABLED=true` and your
  radio sends scope data. It stays centred on your frequency. **Scope
  Span** sets its width, 2.5 to 500 kHz (100 kHz to start). Tap the trace
  or the waterfall to tune there: to the nearest kHz, or exactly in CW and
  RTTY. The **RX Gain** slider (0 to 255) is on the right. In the digital
  and picture modes the scope shows the 0 to 3 kHz audio from the radio
  instead, like WSJT-X's waterfall.
  The waterfall's colours run up to S9, then turn white at S9+60 (see
  [Waterfall colours](Components-in-Detail#waterfall-colours)).
- **PUSH TO TALK**: hold the button, or hold the Space bar. The microphone
  needs HTTPS (see [Installing PiRO](Installing#installing-piro)). In CW and in the
  text modes the PTT button is replaced (see below).
- **Notes**, under PTT, for messages to the other operators (see below).

The buttons show what the radio is really set to, including changes made
on its front panel. On HTTPS the page also keeps a phone's screen on, so
it doesn't lock while you listen.

**The 10-minute limit.** PiRO stops any transmission that has gone on for
10 minutes. The Australian class licence requires this for remotely
controlled stations. The server does it, so it works even if your browser
crashes or the network drops. Modes that transmit without PTT (CW text,
for example) have their own limits.

PiRO doesn't wait that long when it knows something is wrong. If the
browser holding PTT disconnects, or stops answering the server's pings
for about 15 to 30 seconds (a phone that lost its signal), PTT is released
at once. PiRO also sends PTT off to the radio when the service stops or
crashes. That emergency unkey cancels queued transmissions and blocks new
RF starts while shutdown puts settings back.

**No changes while transmitting.** While the radio is transmitting (voice,
the CW paddle, CW text, or a digital or picture mode), the frequency, band,
mode and the radio's other settings can't be changed: PiRO says "Can't
change that while transmitting." in every browser that tries. Stop or
release PTT first. A change part-way through a transmission could put the
microphone or more power on the air, or move the signal. Stop, PTT release
and the abort buttons always work.

**When the radio doesn't confirm it has stopped.** After a transmission
PiRO waits for the radio to confirm it has unkeyed, trying a few times.
Only then does it put back what it changed for the transmission (DATA
mode, power, the RTTY tuning). If the radio never confirms, every browser
shows "PTT release not confirmed: the radio may still be transmitting",
the radio is left as it was, and the 10-minute limit still applies. Check
the radio, then press Stop or release PTT to try again. Once the radio
confirms, PiRO puts the settings back, except one you changed by hand
meanwhile, which it leaves as you set it and says so.

## Sharing the radio

Several people can have PiRO open at once, on any device. The number in
brackets after **Connected**, at the top right, is how many browsers have
it open now, yours included.

- Every browser shows the same radio settings and the same mode. Pick SSTV
  on one phone and the others switch to SSTV too. A browser opened later
  starts in the same mode. What you are typing, and an FT8 QSO you are
  working, stay in your own browser.
- Everyone has the same control. Nothing stops two people transmitting at
  once, and two microphones at once garble the audio. Agree who has the
  radio: the notes help.
- **You hear each other transmit.** In SSB, AM, FM and FreeDV, what one
  person says into their phone while transmitting is also played in every
  other browser, as if it were received audio (the radio itself is silent
  while transmitting). That makes a group net work. You don't hear
  yourself. It is off in the data modes (FT8, RTTY, SSTV and the rest) and
  with DATA mode on. To turn it off, set `TX_AUDIO_ECHO=off`.
- When the last browser closes, PiRO stops any transmission and the
  receivers. Phones disconnect often, so don't rely on a page staying open.

**Notes.** Under the PTT button is a box for short notes to the other
people using the radio, for example "VK3ABC: on 40 m FT8 until 16:30" or
"can I have it after the net?". Type one and press Enter or Send; it
appears in every browser with the time, and the three most recent are
shown, newest first. In the other browsers a new note plays a short chime
and flashes the screen once (on a device set to reduce motion, only the
notes light up). Opening or reconnecting PiRO makes no sound. Nobody signs
in, so put your callsign in the note. The notes are kept on the Pi (a
browser opened later sees them) and cleared after an hour with no new
note, or two minutes after the last browser closes. Browsers only play
sound once the page has been tapped, and a phone that is locked or has the
browser in the background usually won't chime at all.
