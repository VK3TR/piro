**DIGI** selects FT8. Press it again for FT4, and again for WSPR. PiRO
puts the radio on USB with DATA MODE on, and tunes to the band's FT8 (or
FT4) frequency. Band buttons then go to that mode's frequency on each
band.

- The band-activity table lists what is decoded each 15-second slot (7.5 s
  in FT4): UTC, time offset (dt), audio frequency, SNR and the message. The scope shows the
  0 to 3 kHz audio, as in WSJT-X.
- The composer below it holds the next message. It starts with a CQ made
  from `STATION_CALLSIGN` and `STATION_GRID`. **Send** transmits it at the
  start of the next slot.
- **Guided QSOs.** Tap a CQ in the table, or call CQ and wait for an
  answer. PiRO then fills in each reply the exchange needs (grid, report,
  acknowledgement, RR73 or 73) as the other station's messages are
  decoded. The QSO's lines are highlighted. Replies go out on the other
  station's frequency. By default PiRO only suggests -- you press Send for
  each message -- unless **Auto** is on (below).
- **Auto.** The **Auto** button beside Send (amber when armed) transmits the
  guided-QSO replies for you, so you don't press Send for each one. You still
  start each QSO -- tap a station, or call CQ -- and Auto then runs the
  exchange to completion, timing each reply to its slot; the sequencing is
  done on the server, so it stays reliable even over a remote link. Call CQ
  with Auto on and PiRO answers whoever comes back (the strongest in a
  pileup) and re-sends your CQ up to `FT8_AUTO_CQ_REPEATS` times (default 5;
  `0` to only watch) if no one answers -- the status line shows the attempt,
  e.g. `2/5`. Reload the page or briefly lose the link and the QSO is picked
  back up; if no browser returns, PiRO disarms Auto so it never transmits
  unattended. Click Auto again for manual Send.
- **Transmit frequency.** Tap the spectrum to choose it (to the nearest
  50 Hz). It starts at 1500 Hz and stays where you put it until you
  reload the page.
- **Someone calling you.** When a message to your callsign is decoded
  (`VK3TR K1ABC FN42`, also `VK3TR/P` or `<VK3TR>`), every browser in FT8
  plays three rising notes and shows it in amber. Each caller chimes once,
  until they have been quiet for 2 minutes. CQs and other QSOs never
  chime. A browser only plays sound once the page has been tapped.
- Tick **PSK Spot** to send what you decode to
  [PSK Reporter](https://pskreporter.info).

Two things must be right for FT8 to work:

- The Pi's clock. Check `timedatectl` shows "System clock synchronized:
  yes".
- On an IC-7300, Menu > Set > Connectors > MOD Input > **DATA MOD** must be
  **USB**. PiRO can't change this over CI-V. Without it the radio keys up
  but sends nothing. See [step 5 of Installing PiRO](Installing#radio-settings).
