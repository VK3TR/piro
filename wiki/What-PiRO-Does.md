- **Rig control** over CI-V: frequency, mode, band, filter, PTT, TX power,
  S-meter, SWR and more.
- **Audio** both ways in the browser, using the radio's built-in USB sound
  codec through ALSA. Compressed audio (Opus, about 24 kbit/s each way)
  for use away from home over a VPN or mobile data. See
  [Compressed audio for remote use](Voice-Modes#compressed-audio-for-remote-use).
- **Spectrum scope and waterfall** from the radio's CI-V scope data (opt-in).
- **A CW decoder** (DeepCW, a neural decoder) and an RTTY decoder.
- **RTTY, JTTY, Olivia and Feld-Hell**: one "TTY" button selects RTTY, then
  cycles through [JTTY](https://wsjt.sourceforge.io/) (WSJT-X's new text
  mode), [Olivia 8/250](https://en.wikipedia.org/wiki/Olivia_MFSK) (the
  robust MFSK keyboard mode) and
  [Feld-Hell](https://en.wikipedia.org/wiki/Hellschreiber) (text sent as a
  picture), all ported to JavaScript here and the last two compatible with
  fldigi. In all four, a text box and a Send button replace PTT; received
  text is decoded as it arrives, or for Feld-Hell painted in the scope and
  read from the picture as text. See
  [RTTY, JTTY, Olivia and Feld-Hell](Text-Modes).
- **JS8**: the TTY button's fourth choice is
  [JS8Call](https://github.com/JS8Call-improved/JS8Call-improved)'s
  keyboard mode at Normal speed, ported to JavaScript: every signal in the
  passband is decoded each 15-second slot, and what you type goes out a
  frame a slot. See [JS8](JS8).
- **Speech to text** (copy aid): the **STT** checkbox below Filter shows
  received speech as text under the S-meter, using
  [whisper.cpp](https://github.com/ggml-org/whisper.cpp) on the Pi (or
  another computer) or [Deepgram](https://deepgram.com) in the cloud, with
  the callsigns spelled in it picked out. An aid to copying, not a log. See
  [Speech to text](Voice-Modes#speech-to-text-copy-aid).
- **VARA chat**: the TTY button's fifth choice is a VARA HF modem for
  keyboard QSOs with VARA Chat and VarAC users. It runs
  [Xara](https://github.com/x0rro/xara), an open-source VARA-compatible
  modem, on the Pi. See [VARA chat](VARA-Chat).
- **EasyPal**: the Image button's second choice receives digital SSTV
  pictures sent by EasyPal or QSSTV (HamDRM), with Reed-Solomon recovery
  of lost segments, and sends a photo from the phone's camera or a chosen
  picture. See [EasyPal](Pictures#easypal).
- **Radiofax**: the Image button's third choice receives HF weather
  charts, such as the Bureau of Meteorology's VMC (Charleville) and VMW
  (Wiluna) broadcasts, drawn in place of the spectrum as they arrive. See
  [Radiofax](Pictures#radiofax).
- **SSTV** (the Image button): receive pictures in 25 modes (Martin, Scottie, Robot, PD,
  Wraase, Pasokon), recognised automatically from their VIS header, drawn as
  they arrive and then slant-corrected, with a strip of recent pictures to
  view full size or save; and send a photo from the phone's camera or an
  image file, cropped and tagged with your callsign, followed by an FSK ID
  and a CW ID. See [SSTV](Pictures#sstv).
- **FT8**: band-activity decoding, manual TX, and a guided QSO sequence that
  suggests each reply (you still send every message yourself), and a chime
  when someone calls you. Optional PSK Reporter spotting.
- **WSPR** (the third choice of the DIGI button, after FT8 and FT4): receive
  and transmit, with the decoder ported to JavaScript from WSJT-X's wsprd.
  Spots go to [wsprnet.org](https://www.wsprnet.org). It can also receive
  on its own when nobody is connected. See [WSPR](WSPR).
- **Current conditions**: a link beside "Band" opens a table that rates
  each band Great to Dismal for your station (from WSPR spots PiRO decoded)
  and for your local area (from wsprnet.org spots of WSPR reporters around
  your grid). See [Current conditions](Current-Conditions).
- **FreeDV RADE** digital voice, with optional reporting to the
  [FreeDV Reporter](https://qso.freedv.org) map.
- **A noise reducer for received audio**: "HamNoise" (a neural denoiser
  trained on HF signals). RNNoise is also supported but hidden for now.
- **A port for other programs** (opt-in): loggers and other programs that
  can use Hamlib's "NET rigctl" can read and set the frequency and mode,
  and (if you allow it) key the radio, through PiRO. Control only, no
  audio. See [Other programs: the rigctl port](Other-Programs).
- **An Icom LAN server** (opt-in): programs written for Icom's network
  protocol, such as wfview and Icom's RS-BA1, can connect to PiRO as if to a
  networked Icom radio, with CI-V, audio and the scope. While one has the
  radio, PiRO pauses. See [Other programs: the Icom LAN server](Other-Programs#other-programs-the-icom-lan-server).
- **A voice squelch** for SSB, AM and FM: mutes the hiss between overs by
  listening for the pitch of a voice, so it needs no level setting and
  ignores carriers and static crashes. See [Voice squelch](Voice-Modes#voice-squelch).

PiRO is made for Icom radios with a USB CI-V port and USB audio codec. The
CI-V address table covers the IC-7300, IC-7610, IC-9700, IC-705, IC-7100,
IC-7850 and IC-7851, and `IC-7300` is the default model. Spectrum-scope
behaviour varies by radio and firmware (see `docs/civ-notes.md`).
