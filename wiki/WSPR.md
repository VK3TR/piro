WSPR is the third choice of the **DIGI** button: FT8, then FT4, then WSPR,
then FT8 again. It puts the radio on USB with DATA MODE on and tunes to the
band's WSPR frequency (for example 7.0386 MHz on 40 m and 14.0956 MHz on
20 m). Band buttons then go to that band's WSPR frequency. The WSPR signals
are 1400-1600 Hz up; the spectrum marks that window.

WSPR runs in 2-minute slots that start on even UTC minutes. PiRO decodes
every slot it isn't transmitting in. The decoder is WSJT-X's `wsprd`,
ported to JavaScript (`src/audio/wspr-rx.js`); see
`third_party/wsjtx-wsprd/README.md`. It runs in a worker thread and takes a
few seconds per slot. The spots are listed newest first (time, SNR, time
offset, frequency, callsign, grid, power in dBm; tap-and-hold a row for the
drift). Every browser sees the same list, and a page that opens later gets
the recent spots.

Spots go to wsprnet.org after each slot, the way WSJT-X sends them (a
"wsprstat" report when nothing was heard). PiRO sends them over HTTPS; if
wsprnet.org doesn't accept HTTPS, it uses plain HTTP, as WSJT-X does, and
says so once in the log. This needs `STATION_CALLSIGN`
and `WSPR_GRID` (or `STATION_GRID`); `WSPR_UPLOAD=off` turns it off. The
panel shows whether the last upload worked.

While WSPR is on, the **Power** menu offers 1-5 W, and the radio is held at
5 W or less (checked again before each transmission). The power from before
is put back when you leave WSPR.

Tick **Transmit** to transmit too. About one slot in five is then picked at
random, never two in a row, as WSJT-X does with "Tx Pct 20"; the panel says
when the next one is. A transmission starts 1 s into its slot and lasts
110.6 s. It sends `STATION_CALLSIGN`, the first 4 characters of the grid and
the radio's power in dBm (1 W is 30, 2 W is 33, 3-5 W are 37). The transmit
audio frequency is 1500 Hz unless you change it (1410-1590 Hz, in the box
or by tapping the spectrum). WSPR transmits only a plain callsign of up to 6
characters, so not one with a `/`. Transmit stops when the last browser
leaves. Unticking Transmit, or leaving WSPR, stops a transmission straight
away. Not tested on air.

**Unattended receive** (`WSPR_UNATTENDED=on`, off by default): 10 minutes
after the last browser disconnects, PiRO tunes the radio to the WSPR
frequency of the band it is on (20 m if it isn't near one), on USB with
DATA on, and receives and uploads spots by itself. It never transmits then.
Every 6 minutes (three slots; `WSPR_BAND_MINUTES` changes this) it moves
on to the next band: 160, 80, 40, 30, 20, 17, 15, 12, 10 and 6 m, then
round again. `WSPR_SKIP_BANDS` leaves bands out (for example
`160m,6m` for an antenna that doesn't suit them), and `WSPR_BAND_CYCLE=off`
keeps it on the one band. Each slot is decoded and reported on the band it
was heard on.

Straight after each band change it starts the radio's antenna tuner (the
same as the Tune button). This is the only time unattended WSPR transmits:
a tuning carrier for a few seconds, before receiving starts on the new
band. Tuning has its own limit: if the radio still reports tuning or
transmitting after 15 s, PiRO switches the tuner off, which ends the tune,
sends PTT off, and switches the tuner back on. A browser that connects
during a tune waits for it to finish before the radio is put back. Not
tested on air. When a browser connects, it stops
and puts the frequency, mode and DATA mode back.
