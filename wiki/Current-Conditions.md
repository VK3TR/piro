The **Current conditions** link to the right of "Band" (inside the Band
panel on a phone) opens a window with
a table: **Band**, **My QTH** and **Local area**, one row per WSPR band
(160 m to 6 m). Each cell is tagged by range, how far the stations heard
were: the farthest spot of each station, and of those the 80th percentile,
so one freak spot doesn't decide it.

| Tag | Range |
|---|---|
| Great | 10,000 km or more |
| Good | 5,000 km or more |
| Average | 2,500 km or more |
| Bad | 1,000 km or more |
| Dismal | less than 1,000 km, or nothing heard |

- **My QTH** comes from the WSPR spots PiRO decoded itself in the last 90
  minutes: while you run WSPR, or from unattended receive and its band
  cycle (which visits every band about once an hour). A band PiRO listened
  to and heard nothing on is Dismal. A band it hasn't listened to is N/A.
- **Local area** comes from the spots of every WSPR reporter in your
  4-character grid square and the 8 squares around it (a 3 x 3 block
  centred on your square), in the last 60 minutes. These are wsprnet.org's
  spots. wsprnet.org has no open query interface, so PiRO reads them from
  [wspr.live](https://wspr.live), a free public copy of the wsprnet.org
  database. It asks at most every 10 minutes, and only when the window is
  opened. A band with no spots is N/A. This column works without WSPR
  running, but needs the Pi to have internet access.

Under each tag is the range, the number of stations heard and, for the
local area, the number of reporters. Both columns use `WSPR_GRID` (or
`STATION_GRID`); without one, everything is N/A. The window's note gives
the squares, the time windows and when the local area was last fetched.
