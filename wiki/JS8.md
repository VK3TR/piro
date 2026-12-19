**JS8** is the TTY button's fourth choice. It is
[JS8Call](https://github.com/JS8Call-improved/JS8Call-improved)'s
keyboard mode at **Normal** speed: 8-tone FSK, 50 Hz wide, in 15-second UTC
slots like FT8, with messages sent a frame (about 6 to 15 characters) a
slot. PiRO's receiver and transmitter are a JavaScript port of
JS8Call-improved 3.0's; nothing else needs to be installed. JS8Call's
other speeds (Fast, JS8 40, Slow, JS8 60) are not supported yet.

Selecting JS8 puts the radio on USB with DATA MODE on, and tunes to the
band's JS8 frequency, JS8Call's own list:

| Band | 160 m | 80 m | 40 m | 30 m | 20 m | 17 m | 15 m | 12 m | 10 m | 6 m |
|---|---|---|---|---|---|---|---|---|---|---|
| Dial (MHz) | 1.8435 | 3.578 | 7.078 | 10.130 | 14.078 | 18.104 | 21.078 | 24.922 | 28.078 | 50.318 |

Band buttons then go to each band's. Signals sit 300 to 2700 Hz above the
dial, mostly between 1000 and 2000 Hz.

**Receiving.** At the end of each slot the server decodes every JS8 signal
in the passband (in a worker; about a second on a PC, a few on a Pi). The
JS8 panel (under the S-meter) shows:
- the status line: listening, decoding, or how a message is going out,
  and your transmit offset;
- **CQ**, which sends `CQ CQ CQ` and the first four characters of
  `STATION_GRID` in the next slot;
- **Heard**: the stations heard (from their CQs, heartbeats and directed
  messages), newest first. Tap one to start a message to it;
- the band activity: one line per message, its frames joined in order
  (time, offset in Hz, S/N, text), as JS8Call's band activity shows them.
  A line still waiting for its next frame has an amber edge; a message
  to you a green one; your own messages are in amber. Tap a line to start
  a reply.

A browser that connects is sent the recent activity. S/N is as JS8Call
reports it, which reads about 7 dB lower than FT8's figures for the same
signal; JS8 Normal decodes down to about −26 dB on that scale.

**Sending.** Type a message and press **Send** (or Enter). The text goes
out in capitals, as JS8Call sends it:
- start it with a callsign to send it to that station: `VK2ABC SNR?`,
  `VK2ABC HELLO`, `VK2ABC 73`. JS8Call's directed commands (`SNR?`,
  `GRID?`, `INFO?`, `HEARING?`, `ACK`, `MSG`, `AGN?` and the rest) are sent
  as their compact codes;
- `@ALLCALL` (or a group such as `@JS8`) sends to everyone;
- anything else goes out as `VK2IO: your text`, so others know who sent it.

The message is cut into frames and sent one a slot from the next slot
boundary, at the **Offset** (the lowest tone, 300 to 2700 Hz; type it, or
click the audio spectrum). Each frame keys the radio for about 13 seconds.
**Send** becomes **Stop** while a message is waiting or going out; Stop
drops the rest and releases PTT at once.

Limits:
* 300 characters, and at most 40 frames (10 minutes on the air, the class
  licence's limit for a remotely controlled transmission). A longer message
  is refused; shorten it.
* No automatic replies and no heartbeats, ever. JS8Call answers some
  queries (`SNR?`, `GRID?`, `INFO?` and others) by itself; PiRO only shows
  them, and you reply if you choose to.
* Transmitting needs `STATION_CALLSIGN`; without it JS8 receives only.
* Leaving JS8, or the last browser leaving, stops a message being sent.

**PSK Spot.** The FT8 **PSK Spot** button is shown in JS8 too (the same
setting). While it is on, the stations a decode names as its sender (CQs,
heartbeats, directed messages) are reported to
[PSK Reporter](https://pskreporter.info) as mode "JS8", at the dial
frequency plus their offset, with their grid if they sent one.

**Timing.** Frames start 0.5 s into the slot, as JS8Call's do. PiRO allows
`VARA_AUDIO_LATENCY_MS` (500 ms by default) for the sound card's delay, so
it writes the audio at the slot boundary.

**How far it has been tested.** The port was checked against JS8Call's
code tables, and round trip: text to frames to audio, through simulated
noise, overlapping signals and timing errors, and back to text. On air
(30 October 2026), PiRO called CQ and worked VK2PKH, running
JS8Call 3.0.3, through a full QSO: S/N reports, INFO, free text both ways
and 73s. In the same half hour it decoded other stations' CQs,
heartbeats and directed messages from +2 to −25 dB (WW8O, in the USA, at
−25), between 500 and 2550 Hz. Only the Normal speed has been used. See
[`third_party/js8call/README.md`](https://github.com/VK3TR/piro/blob/main/third_party/js8call/README.md).
