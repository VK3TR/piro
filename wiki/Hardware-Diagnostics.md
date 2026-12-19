The `test/manual-*.js` scripts talk to a real radio. Stop the service first,
because they need the serial port. None of them transmits.

If you key CW with the USB cable (`CW_KEY_LINE`), the scripts drop that
line too, as PiRO does: opening the port raises it, which would key the
radio in CW with break-in on. They take `CW_KEY_LINE` from the shell, or
else from `/etc/piro/piro.env`, and print which (for example "CW key line:
DTR (from /etc/piro/piro.env)"). Other programs that open the radio's
serial port (a terminal program, Hamlib, a logger on a PC) don't know to:
leave break-in off when you're not sending CW.

```bash
node test/manual-civ-test.js /dev/ttyUSB0            # basic CI-V check (optionally add the address: 0x94)
node test/manual-scope-test.js /dev/ttyUSB0          # does your radio deliver scope data? (may need CIV_BAUD_RATE=115200)
node test/manual-scope-span-diagnostics.js /dev/ttyUSB0   # scope span slider rejected ("Radio rejected request")
node test/manual-smeter-diagnostics.js /dev/ttyUSB0       # S-meter shows wrong values; prints the raw reply bytes
node test/manual-txpower-diagnostics.js /dev/ttyUSB0      # TX power setting rejected (NG)
node test/manual-ws-test.js ws://<pi-hostname-or-ip>:8080 # talk to a running server's WebSocket
node test/manual-wspr-live.js QF22                        # Current conditions "Local area": the wspr.live queries from this machine (no radio needed)
```

If you open an issue about one of these, include the script's full output and
what the radio's front panel showed. `docs/civ-notes.md` explains the common
causes.
