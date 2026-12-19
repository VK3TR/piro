A service starts PiRO at boot, restarts it if it stops, and keeps its log in
the journal. Two files in [`deploy/`](https://github.com/VK3TR/piro/tree/main/deploy) do the work: `piro.service` (the
unit) and `piro.env.example` (all your settings).

**1. Put your settings in `/etc/piro/piro.env`.**

```bash
cd ~/PiRO
sudo install -D -m 644 deploy/piro.env.example /etc/piro/piro.env
sudo nano /etc/piro/piro.env      # set CIV_SERIAL_PATH, CIV_RADIO_MODEL, CIV_BAUD_RATE,
                                  # AUDIO_RX_DEVICE, STATION_CALLSIGN, ... and save
```

**2. Install the unit.** This fills in your username, the PiRO folder and the
path to Node:

```bash
sed -e "s|@USER@|$USER|" -e "s|@DIR@|$PWD|" -e "s|@NODE@|$(command -v node)|" \
  deploy/piro.service | sudo tee /etc/systemd/system/piro.service > /dev/null
```

The unit runs PiRO as your user, adds the `dialout` and `audio` groups for it,
and reads `/etc/piro/piro.env`.

If the radio is switched off or its USB cable is pulled, PiRO exits and
systemd starts it again every 5 seconds until the radio is back. Run by
hand (`npm start`), PiRO just exits; start it again when the radio is on.

**3. Enable and start it.**

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now piro
systemctl status piro               # should say "active (running)"
journalctl -u piro -f               # live log; Ctrl+C to leave
```

**Everyday commands.**

```bash
sudo systemctl restart piro         # after editing /etc/piro/piro.env
sudo systemctl stop piro            # frees the serial port (only one program can hold it)
sudo systemctl disable piro         # stop it starting at boot
```

**Notes.**

- Only one program can use the CI-V serial port at a time. Stop the service
  before running a manual diagnostic script or another CAT program.
- Under systemd the `PATH` is minimal but includes `/usr/local/bin`, which is
  where the instructions above put `rnnoise_demo` and the RADE tools. If you
  installed them elsewhere, set `RNNOISE_BIN` and the `RADE_*_BIN` variables
  to full paths in `/etc/piro/piro.env`.
- USB devices can appear a moment after boot. If the radio is switched on
  later than the Pi, `Restart=on-failure` brings PiRO back up when it exits.
  For a device name that never changes, write a udev rule for the radio's
  serial number and point `CIV_SERIAL_PATH` at it.
- If you already run an older install under another unit name (for example
  `icom-rig-pwa`), keep using that name in the commands above, or disable it
  and install this one. Do not run two services on the same port.

**Hardening.** The unit limits what PiRO, and the programs it starts, can
do. They can't gain privileges, and they get a private `/tmp`. They can't
write to `/usr`, `/boot` or `/etc`, or change kernel settings. Network use
is limited to what PiRO needs. The serial port, the sound card and your
home folder are untouched. `systemd-analyze security piro` rates it about
4 ("OK"), where the unit without these lines rated 9 ("UNSAFE"). These
lines have not yet been tried on a Pi. If something stops working (a save
folder can't be written, a helper program won't start), turn the setting
off with an override, then tell us which:

```bash
sudo systemctl edit piro            # add, for example:
                                    #   [Service]
                                    #   ProtectSystem=no
sudo systemctl restart piro
```

An install made before v133 has the old unit. To get these lines, re-run
step 2 above (it rewrites `/etc/systemd/system/piro.service`; your settings
in `/etc/piro/piro.env` are kept), then `sudo systemctl daemon-reload` and
`sudo systemctl restart piro`.
