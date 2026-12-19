**FreeDV** selects RADE digital voice (it reads **RADE V1** while on). It
needs the `rade_c` programs installed: see [FreeDV RADE](Optional-Components#freedv-rade).
PiRO puts the radio on the usual sideband for the frequency, with DATA MODE
on. There are no FreeDV calling frequencies, so it stays where you are.

Talk with **PUSH TO TALK** as usual: PiRO turns your voice into the RADE
signal, and decodes received RADE back into speech for your speaker.

**FDV Spot** reports your station to the [FreeDV Reporter](https://qso.freedv.org)
map, with the status message you **Set**. It needs `STATION_CALLSIGN` and
`STATION_GRID`. `FREEDV_REPORTER_ENABLED=0` turns reporting off altogether.
`RADE_TX_GAIN` sets the transmit drive: adjust it with the radio's power
meter and ALC.
