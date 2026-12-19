Pick **SSB**, **AM** or **FM**, tap **Speaker**, and use **PUSH TO TALK**.
The microphone needs HTTPS, and the radio's **DATA OFF MOD** must be
MIC,USB or USB ([radio settings](Installing#radio-settings)). Set **Mic** so your audio drives the radio
properly: tap the meter's title until it says **ALC**, then talk and watch
it.

PiRO sets the radio's USB audio levels to maximum when it starts, both in
Linux and in the radio (`CIV_MAXIMIZE_USB_LEVELS=false` leaves the
radio's alone). Check your transmit audio: on some radios full level may
be too much.

Two things help with a noisy band:

- **HamNoise** cleans up the received audio with a neural network trained
  on HF signals. It picks a CW or a voice model to suit the mode. See
  [HamNoise](Optional-Components#hamnoise-hamnoise-button).
- **Squelch** mutes the hiss between overs. See below.

Neither changes what the decoders hear: they always read the radio's own
audio.

## Voice squelch

The **Squelch** button (beneath HamNoise) mutes the hiss between overs in
SSB, AM and FM. It is one setting for everyone, like HamNoise.

The radio's own squelch opens on level, so on HF it needs resetting as
the noise changes, and it opens on carriers and static crashes. PiRO's
listens for the pitch of a voice instead: the envelope of speech repeats
80 to 300 times a second as the voice's pitch wanders. Noise, a steady
carrier, CW and static don't do that, and two carriers beating together
do it at a pitch that never moves.
- It opens within about 0.2 s of a voice starting, and plays the audio
  0.3 s behind so the start of the over isn't lost.
- It stays open for 1.5 s after the voice stops, so it doesn't chop
  between words.
- In testing it opened on a synthetic voice 3 dB below the noise (in the
  receiver's bandwidth) and stayed shut at 10 dB below. Very weak stations may
  stay muted: switch it off for them.
- A new pair of carriers can open it for about a second before it works
  out they are a tone.
- In CW, with DATA mode on, or in FT8, FreeDV and the other digital modes,
  the button says **Paused** and all the audio passes.
- With HamNoise on, it judges HamNoise's cleaned-up audio.
- The decoders never see it: they read the radio's audio directly.
- Between overs nothing is sent to the browsers, which saves data on a
  phone.

It was tuned on a real 285 s recording of an SSB contact (with a weak
station, static crashes and AGC) and on synthetic audio. Not yet tried on
the air with PiRO; the Pi's CPU use is estimated from a desktop (about 2%
of a core there).

## Speech to text (copy aid)

Tick **STT** (below the Filter button) to show received speech as text,
in a panel under the S-meter. It is a copy aid: something to glance at
when a word or a callsign is hard to catch. It is not a log, and nothing
is saved. It needs whisper.cpp set up on the server (see
[whisper.cpp](Optional-Components#whispercpp-stt-checkbox)), or a Deepgram key (see
[Deepgram](Optional-Components#deepgram-stt-in-the-cloud)); otherwise the panel says so.
Below, "Whisper" is whisper.cpp; with Deepgram the overs are found and
cut the same way, and each one takes well under a second.

- PiRO listens for speech with the voice squelch's detector (the pitch of
  a voice), and sends each over to Whisper when it ends: about 1.5 s after
  the speaker stops. The text appears a few seconds later (how long
  depends on the computer and the model). Whisper is told how long the
  over is, so a short over is quicker (Whisper otherwise works on 30 s
  every time).
- A long over is sent in pieces of up to 10 s (`STT_MAX_SEGMENT_SEC`) as
  it goes, so its text appears while the station is still talking, on the
  same line. Each piece is cut at the quietest moment of its last 2 s
  (usually a gap between words), and Whisper is given the text before it,
  so it carries on the sentence. A callsign spelled across a cut is still
  found. Shorter pieces mean text sooner, but a little less context for
  Whisper, and a word can still be split where nobody pauses.
- The status line shows the last over's length and how long it took, or
  "nothing kept" if Whisper heard no words worth showing.
- Each line starts with the UTC time the over began. Words Whisper wasn't
  sure of are grey. Callsigns spelled in the over ("Victor Kilo Three
  Tango Romeo") are added after it in letters, `[VK3TR]`.
- It works only in voice modes: SSB, AM and FM with DATA mode off and no
  app mode on, and FreeDV. The STT checkbox and panel show only in those
  modes. Left ticked in another mode, STT waits, hidden, and carries on
  when you go back to a voice mode. It pauses while you transmit (your own
  speech is never sent).
- In FreeDV, STT hears the decoded speech (what you hear from the
  speaker), not the modem tones.
- Every browser sees the same text, and the setting. STT is off by
  default, and turns off when the last browser leaves.

**What to expect.** Whisper was trained on clean speech. On a strong SSB
signal it copies well; near the noise it gets words wrong, and that is
when you need it most, so check by ear. On noise alone Whisper can make
up text ("Thank you for watching."). PiRO drops what Whisper's own rule
calls silence (likely not speech *and* unsure of its words) and text it is
known to invent, but some will get through. It is given a short QSO-like prompt (the phonetic
alphabet, "five nine", QTH, 73) so it expects radio talk.

With Deepgram, the same holds: strong signals copy well, weak ones less
so. Deepgram rarely makes up text from noise, but the same filters
apply. It is given keyterms instead of a prompt (see
[Deepgram](Optional-Components#deepgram-stt-in-the-cloud)), and it writes numbers as
figures ("Victor Kilo 3 Tango Romeo"); callsigns are still found.

**How far it has been tested.** PiRO's side was checked with synthetic
voices in noise and a stand-in for Whisper, and against a real
`whisper-server` (started, sent overs, stopped) loaded with whisper.cpp's
small test model, which answers but transcribes nothing. It has not yet
been tried with a real Whisper model or on air, so how well it copies SSB
is still to be seen. Deepgram support was checked against a stand-in for
its API (the request, the keyterms, the key, its answer), not yet against
the real service or on air.

## Compressed audio for remote use

Mic packets must contain complete 16-bit sample frames and at most 500 ms
of audio. Invalid packets and playback errors raise an `audio-error` event;
later valid packets and radio controls keep working.

Full audio is raw 16-bit PCM: about 770 kbit/s each way at 48 kHz. That
is fine at home, but too much for most mobile data or a slow VPN. The
**Audio** button beside Speaker switches this browser between:
- **Audio: full**: raw PCM, as before.
- **Audio: Opus**: Opus at about 24 kbit/s each way (`AUDIO_OPUS_BITRATE`),
  16 kHz audio. The browser uses its built-in codec (WebCodecs): Chrome,
  Edge, Samsung Internet, Firefox on a desktop, and Safari 26 or later.
- **Audio: ADPCM**: 12 kHz ADPCM at 48 kbit/s, in plain JavaScript, for
  browsers without WebCodecs Opus (Firefox on Android, older Safari). A
  browser that can play Opus but not record it receives Opus and sends
  ADPCM; the button's tooltip says which.

Each browser chooses for itself, so a phone away from home can use Opus
while a tablet at home stays on full audio. A page opened by a home
address (192.168.x.x, 10.x.x.x, 172.16-31.x.x, `localhost`, a `.local` or
`.lan` name, or a name with no dots, like `piro`) starts on full audio;
any other address (a VPN such as Tailscale, or a domain name) starts
compressed. A choice made with the button is remembered by that browser.

Compressed audio plays 0.2 s behind, so short network delays don't break
it up. On any audio, if more than half a second more than that builds up
(after the network stalls), the backlog is skipped.

The server does the same at its end. If a browser's connection can't keep
up, the server stops sending it audio, scope and spectrum until it has
caught up (about a second of full audio waiting, or a few seconds of
compressed), so you hear a short gap rather than the band falling further
and further behind. Decoded text, pictures and the radio's settings are
never skipped. If this happens often, switch that browser to compressed
audio.

The decoders (FT8, CW, RTTY and the rest) always work from the radio's
full-quality audio on the Pi, whatever the browsers receive. Compression
only affects what you hear and what your microphone sends. Not tested on
air: speech sent compressed from a phone has not been checked on a real
transmission.
