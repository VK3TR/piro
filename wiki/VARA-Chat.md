**VARA** is the TTY button's fifth choice. It is the VARA HF modem that
[VARA Chat](https://rosmodem.wordpress.com/) and
[VarAC](https://www.varac-hamradio.com/) use for keyboard QSOs. PiRO runs
[Xara](https://github.com/x0rro/xara), an open-source modem compatible with
VARA HF, compiled to WebAssembly, on the Pi. Nothing else needs to be
installed.

VARA works differently from the other TTY modes. You connect to one
station, and the two modems then exchange frames: each frame is
acknowledged, and anything lost is sent again. Text arrives complete or not
at all. The modem keys the transmitter itself, for its own frames and its
acknowledgements.

Selecting VARA puts the radio on USB with DATA MODE on, and tunes to the
band's VarAC calling frequency. Band buttons then do the same. These are
VarAC's own frequencies, used worldwide; check that they suit the band plan
before you call.

| Band | Dial frequency, USB (MHz) |
|---|---|
| 160 m | 1.995 |
| 80 m | 3.595 |
| 40 m | 7.105 |
| 30 m | 10.133 |
| 20 m | 14.105 |
| 17 m | 18.107 |
| 15 m | 21.105 |
| 12 m | 24.927 |
| 10 m | 28.105 |
| 6 m | 50.330 |

**The VARA panel** (under the S-meter):

- **Status**, at the top right: "listening (500 Hz)", "calling VK3ABC…",
  or in a QSO the other station, the link's S/N, its speed and any text
  still to send. It also shows "transmitting" and "channel busy".
- **CQ** sends a short CQ frame with your callsign, on the calling
  frequency. VARA Chat and VarAC users who are listening see it and can
  connect to you there. (It names no slot, as a VarAC CQ does; see below.)
- **Callsign** and **Connect** call a station. While calling, Connect
  reads **Stop**; in a QSO it reads **Disconnect**.
- **QSYD** and **QSYU**, right of CQ, move 750 Hz down or up (one VarAC
  slot). Off the calling frequency, the status line says how far
  ("calling freq +1.5 kHz"). Outside a QSO they move your radio. In a QSO
  they ask the other station to move with you, as VarAC's QSY does (see
  below); they come on once the other station has said it is ready to QSY,
  and are off while a QSY is under way.
- **Heard** lists the stations heard calling CQ, and VarAC beacons,
  newest first. A VarAC CQ shows its slot ("F6JON +750"), a beacon reads
  "beacon". Tap one to put its callsign in the box; its tooltip gives the
  S/N and the time, and for a VarAC beacon its locator and what it offers
  (VMail, email, AI, BBS).
- **The conversation**: received text in white, your own in amber, and
  PiRO's notes about the link ("Connected to VK3ABC (500 Hz)") in grey.

In a QSO, type a line and press **Send** (or Enter).

**Answering a VarAC CQ.** VarAC sends its CQ on the calling frequency,
then waits for an answer about 2 minutes on a "slot": 750 to 3750 Hz above
or below. The slot is the CQ callsign's suffix: F6JON-11 is F6JON waiting
750 Hz up, -12 1500 Hz up and so on to -15; -1 to -5 are 750 to 3750 Hz
down; -9 is a beacon, not a CQ. PiRO reads this for you. Tap the CQ in
Heard, then **Connect**: PiRO moves to the slot and calls the plain
callsign (F6JON). When the QSO ends, or no one answers, it goes back to
where it was. After the 2 minutes the caller has left the slot, so Connect
then calls from the calling frequency instead.

**Talking to VarAC.** VarAC sends each message as its length, a space,
then the text in UTF-8, and puts tags in the text. PiRO does the same:
- On connecting, each side sends an opening report: "de VK2IO <R+05>", the
  S/N it hears the other at. PiRO sends yours, and shows theirs as "F6JON
  reports your signal at +5 dB".
- `VARA_NAME`, `VARA_QTH` and `STATION_GRID` (if set) follow it, as
  VarAC's name, QTH and locator.
- Tags the other station sends are put into words (name, QTH, locator,
  "is closing the QSO"); tags PiRO doesn't know are shown as they are.
- **Disconnect** first sends VarAC's goodbye (`<DISC>`), then ends the
  link once it has gone.
- **On the calling frequency** VarAC sends no reports. The station that
  was called says it is ready to QSY (`<Q>`, or `<AWQ>` if its operator
  is away), and the caller asks to move the QSO to a slot. PiRO does the
  same: called there, it sends `<Q>`. Calling there, once the other
  station is ready, it asks it to move by itself, as VarAC does: to the
  first slot (+750, −750, +1500, −1500 Hz … ±3750) that no VarAC CQ has
  been heard waiting on in the last 15 minutes. Once a QSY has finished
  (or failed), QSYD/QSYU ask for another.
- **QSY in a QSO** is VarAC's handshake. PiRO follows a request from the
  other station (`<QSYF>` with a frequency, or `<Q:225>`, i.e. +2250 Hz):
  once its modem has acknowledged it, the radio moves, waits for `<TL>`
  ("I've arrived"), replies `<QSYR>`, and each side sends its report on
  the new frequency. Asking works the other way round: `<Q:75>` (+750 Hz,
  the form stock VarAC sends), move once
  it has been delivered, `<TL>`, then wait for `<QSYR>`. Each step is given
  a minute; the status line shows how far it has got. A request for more
  than 4 kHz away isn't followed. When a QSO that was moved off the calling
  frequency ends, PiRO goes back to it, as VarAC does.
- **Beacons and notices:** VarAC's beacons, which carry the station's
  locator and what it offers, are listed in Heard and noted ("Beacon from
  OH8XAT (KP10RQ; offers VMail, email, AI, BBS)"). Its VMail notices are
  noted too ("OH8XAT has VMail waiting for HB9FIH").
- **Times:** everything heard outside your own QSO (CQs, beacons, VMail
  notices, broadcasts) starts with the UTC time it was heard, e.g.
  "12:15Z CQ from W7BTM (…)". Notes about your own link (Calling,
  Connected, QSY) and the chat itself have no time. PiRO can't collect
  VMail yet.
- A station that sends plain text instead (VARA Chat, probably) is shown
  as it comes, and from then on PiRO answers it in plain text too.

These formats come from [hfmodem](https://hfmodem.ssj.lol/) by Saul St
John, W9SSJ, which worked them out from recordings of VarAC on air. See
[`third_party/hfmodem/README.md`](https://github.com/VK3TR/piro/blob/main/third_party/hfmodem/README.md).

**PSK Spot.** The FT8 **PSK Spot** button is shown in VARA too (the same
setting). While it is ticked, every station heard is reported to
[pskreporter.info](https://pskreporter.info/): each CQ and beacon, and the
station you connect to, with the S/N the modem measured, at the dial
frequency plus 1500 Hz (VARA's centre). The mode is "VARAC", the name
VarAC's own reports use, so on the map they appear with VarAC users'
(choose VARAC in the mode list). Reports go out in a batch every 5
minutes, with FT8's. It needs `STATION_CALLSIGN`. (Before v117 the mode
was "VARA", so those reports are listed apart from VarAC's.)

**Other stations can call you.** While VARA is selected the modem listens,
answers a call by itself, and keys the radio. Leave VARA selected only while
you are there. Picking another mode, or the last browser leaving, ends VARA;
a QSO still open is dropped without a goodbye (no `<DISC>`), so press
Disconnect first.

**Speed.** The modem runs unregistered, as VARA HF does without a licence
key. At 500 Hz a short line takes about 10 to 15 seconds to arrive.

**Limits.**
* No single transmission may last more than 30 seconds (VARA's frames last
  a few seconds). A longer one is stopped.
* A QSO with nothing sent or received for 10 minutes is disconnected.
* The usual PTT watchdog (ten minutes) still applies.
* VARA needs `STATION_CALLSIGN`, and audio at 48 kHz (the default).
* Not yet: calling CQ on a slot as VarAC does (PiRO's CQ stays on the
  calling frequency), choosing a free slot by itself, sending beacons,
  VMail, BBS and file transfer.

**Bandwidth.** `VARA_BW` sets it: 500 Hz (the default, used on the VarAC
calling frequencies), 2300 or 2750 Hz. Both stations must use the same.

**Audio delay.** VARA's acknowledgements must arrive in time, so the modem
must know how far its transmit audio lags. `VARA_AUDIO_LATENCY_MS` (500 by
default, the usual sound-card buffer) tells it. If calls never connect,
see [Troubleshooting](Troubleshooting).

**How far it has been tested.** Receiving is checked against real VarAC
traffic: recordings of 14.105 and 7.105 MHz from public KiwiSDRs (October
2026), which PiRO's modem decodes as VarAC sends it (beacons from 15
stations, VMail notices, a broadcast to ALL, CQ frames). The same
recordings show VarAC's sequence on the calling frequency (`<Q>` or
`<AWQ>`, then `<Q:n>`, `<QSYR>` and the reports on the slot), which is
what PiRO does. On air (28 October 2026), PiRO called ZL2TNB, running
VarAC, on 14.105: it connected, ZL2TNB answered `<AWQ>`, PiRO moved the
QSO to 14.10575 by itself, both sent reports (ZL2TNB heard PiRO at
+10 dB), chat text was exchanged, and PiRO went back to 14.105 after.
Beyond that one QSO, transmitting has only been tested between two PiRO
stations through a simulated channel; not yet with VARA Chat. Xara's author reports testing
Xara against VARA HF 4.9.0. See
[`third_party/xara/README.md`](https://github.com/VK3TR/piro/blob/main/third_party/xara/README.md).
