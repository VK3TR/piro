## What you need

| | |
|---|---|
| Computer | A Raspberry Pi 3, 4, 5 or Zero 2 W, or any Linux machine. Use a **64-bit** OS: the CW 3 decoder needs `onnxruntime-node`, which has no 32-bit ARM build. |
| OS | Raspberry Pi OS or Debian 12 "Bookworm" or newer. Other distributions work if you adjust the package names. |
| Node.js | 18 or newer. 20 or 22 is recommended. |
| Radio | An Icom transceiver connected by USB. The one cable gives a CI-V serial port and, on most models, a USB audio codec. |
| System packages | `alsa-utils` (audio), `git`. `build-essential` and `python3` are only needed if `npm install` has to compile the serial-port module itself. |
| Accurate clock | FT8 works in UTC 15-second slots, so the clock must be right. Raspberry Pi OS runs `systemd-timesyncd` by default. A Pi has no battery clock, so it needs the network at boot. |

## Installing PiRO

These steps take a fresh Raspberry Pi OS or Debian install as far as the app
running in a browser. The [Debian Install Guide](Debian-Install-Guide) has the same steps with
more explanation.

**1. Update the system and install the packages.**

```bash
sudo apt update && sudo apt full-upgrade -y
sudo apt install -y git alsa-utils build-essential python3
```

**2. Install Node.js 20 or newer.** Debian's own package is often too old.
NodeSource gives a current version on both ARM and x86:

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
node --version      # must print v20 or higher
```

**3. Get PiRO and install its Node dependencies.**

```bash
git clone https://github.com/StevPem/piro.git ~/PiRO
cd ~/PiRO
npm install
npm test            # optional: runs the unit tests, no radio needed
```

**4. Let your user open the serial port and audio device.** Log out and back
in afterwards. (The systemd service in the next section does not need this,
because it adds the groups itself. You need it to run PiRO by hand.)

```bash
sudo usermod -a -G dialout,audio $USER
```

<a id="radio-settings"></a>
**5. Set up the radio.** PiRO can't change these over CI-V, so set them on
the radio. The menu names are the IC-7300's; other Icom radios have
similar ones.

CI-V (Menu > Set > Connectors > CI-V):

- **CI-V USB Port**: **Unlink from [REMOTE]**, so the USB port uses its
  own baud rate below.
- **CI-V USB Baud Rate**: PiRO's `CIV_BAUD_RATE` must match it. The
  default is 19200. Scope use usually needs 115200.
- **CI-V Transceive**: ON.
- **CI-V Address**: note it (0x94 is the IC-7300 factory default).

Audio (Menu > Set > Connectors):

- **MOD Input > DATA OFF MOD**: **MIC,USB**. This lets the browser's
  microphone transmit in SSB, AM and FM. Without it the radio keys up but
  sends its own microphone, not yours. With MIC,USB the radio's
  front-panel microphone is live too, so anything it hears in the shack
  goes on the air with the remote operator. Choose **USB** instead if
  nobody uses the radio's own microphone.
- **MOD Input > DATA MOD**: **USB**. Needed for FT8, RTTY, SSTV and every
  other data mode. Without it the radio keys up but sends nothing.
- **MOD Input > USB MOD Level** and **ACC/USB Output Select > AF Output
  Level**: PiRO sets both to maximum when it starts. Set
  `CIV_MAXIMIZE_USB_LEVELS=false` to keep your own.
- **ACC/USB Output Select**: **AF** (the default), so the received audio
  reaches PiRO.
- **USB SEND/Keying > USB SEND**: **OFF** (the default). Linux raises the
  serial port's DTR and RTS lines when PiRO opens it. If USB SEND used one
  of them, the radio could transmit as soon as PiRO starts.
- **USB SEND/Keying > USB Keying (CW)**: OFF, unless you use the CW
  paddle. See [CW](CW).

**6. Connect the radio and find its devices.**

```bash
ls /dev/ttyUSB* /dev/ttyACM*     # CI-V serial port, usually /dev/ttyUSB0
arecord -l                       # the radio's USB audio codec, e.g. "card 1: CODEC"
```

The audio device name for PiRO is `plughw:<card name>,0`, for example
`plughw:CODEC,0`.

**7. Start it.**

```bash
CIV_SERIAL_PATH=/dev/ttyUSB0 \
CIV_RADIO_MODEL=IC-7300 \
CIV_BAUD_RATE=19200 \
AUDIO_RX_DEVICE=plughw:CODEC,0 \
npm start
```

**8. Open `http://<pi-hostname-or-ip>:8080`** in a browser on the same
network. You should see the frequency display filled in and the status light
showing "Connected". Press Ctrl+C to stop it, then continue to
[Running PiRO as a systemd service](Running-as-a-Service) to
make it start at boot.

Leave out `AUDIO_RX_DEVICE` if you only want CI-V control. Audio, and the
decoders that use it, are then switched off.

The radio's CI-V port usually shows up as `/dev/ttyUSB0` or
`/dev/ttyACM0`. Check `dmesg` after plugging it in. If you have other
USB serial devices, a udev rule gives the radio a name that never
changes.

**Microphone access from other devices.** Browsers only allow the microphone
on HTTPS pages (or `localhost`). To transmit from a phone or laptop, serve
PiRO over HTTPS with `TLS_CERT_PATH` and `TLS_KEY_PATH`. For a quick
self-signed certificate:

```bash
sudo mkdir -p /etc/piro
sudo openssl req -x509 -newkey rsa:2048 -keyout /etc/piro/key.pem -out /etc/piro/cert.pem \
  -days 825 -nodes -subj "/CN=$(hostname).local"
sudo chown $USER /etc/piro/key.pem /etc/piro/cert.pem && sudo chmod 600 /etc/piro/key.pem   # the service runs as you
```

Browsers show a warning for self-signed certificates the first time. See
`docs/pwa-notes.md` for alternatives (mkcert, a reverse proxy) and for
installing PiRO to a home screen.
