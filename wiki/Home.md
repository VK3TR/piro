PiRO is a web app for remote control of an Icom transceiver. It runs as one
Node.js service on a Raspberry Pi (or any small Linux machine) connected to
the radio by USB, or to an IC-7300MK2 over its own network interface. You
open it in a browser on your network and get frequency, mode and PTT
control, receive and transmit audio, a spectrum scope and waterfall, and a
set of digital-mode and noise-reduction tools. It needs no Hamlib, no
separate audio server and no extra apps.

![PiRO screenshot](https://raw.githubusercontent.com/VK3TR/piro/main/gallery/piro.png)

Written by VK3TR. Licensed AGPL-3.0-only (see [Credits and Licence](Credits-and-Licence)).
The source code is at <https://github.com/VK3TR/piro>.

## Warning!
Out of the box PiRO has NO login or password - so don't present it to the big bad internet or some rando will start controlling your rig! Always put it behind a firewall or VPN, or turn on the login (`LOGIN_PROXY`; see [Internet Access and Login](Internet-Access-and-Login)).

PiRO does accept the WebSocket only from its own page, so another web site
open in a browser on your network can't reach the radio through it. If
you put PiRO behind a reverse proxy that changes the host name, see
`ALLOWED_ORIGINS` in the [Configuration reference](Configuration-Reference).
To let people in from the internet, put a login in front of it: see
[Access from the internet with a login](Internet-Access-and-Login).

## For radio operators

| Page | What it covers |
|---|---|
| [What PiRO Does](What-PiRO-Does) | The features, in short |
| [Installing](Installing) | What you need, and the steps from a fresh Pi to the app in a browser, including the radio's settings |
| [Debian Install Guide](Debian-Install-Guide) | The same steps, with more explanation |
| [Running as a Service](Running-as-a-Service) | Starting PiRO at boot with systemd |
| [Optional Components](Optional-Components) | RNNoise, HamNoise, DeepCW, FreeDV RADE, whisper.cpp and Deepgram |
| [Using PiRO](Using-PiRO) | The screen, and sharing the radio between browsers |
| [Internet Access and Login](Internet-Access-and-Login) | Letting people in from the internet, with a login |
| [WordPress Login](WordPress-Login) | Members sign in with a club WordPress account |
| [Other Programs](Other-Programs) | The rigctl port, and the Icom LAN server for wfview and RS-BA1 |
| [Icom LAN Setup](Icom-LAN-Setup) | Using an IC-7300MK2 over its network interface |

**Modes**

| Page | What it covers |
|---|---|
| [Voice Modes](Voice-Modes) | SSB, AM and FM: PTT, noise reduction, squelch and speech to text |
| [CW](CW) | The paddle, sending text and the three decoders |
| [Text Modes](Text-Modes) | RTTY, JTTY, Olivia and Feld-Hell |
| [JS8](JS8) | JS8 messages |
| [VARA Chat](VARA-Chat) | VarAC-style chat over VARA HF |
| [FT8 and FT4](FT8-and-FT4) | Decoding, sending, and the guided QSO |
| [WSPR](WSPR) | Receive, transmit, and unattended receive |
| [Current Conditions](Current-Conditions) | The band conditions table |
| [FreeDV](FreeDV) | RADE digital voice |
| [Pictures](Pictures) | SSTV, EasyPal and Radiofax |

**Reference**

| Page | What it covers |
|---|---|
| [Configuration Reference](Configuration-Reference) | Every setting (environment variable) |
| [Updating](Updating) | Getting a new version |
| [Troubleshooting](Troubleshooting) | Common problems and fixes |
| [Hardware Diagnostics](Hardware-Diagnostics) | Tests to run against a real radio |

## For developers

| Page | What it covers |
|---|---|
| [Developer Guide](Developer-Guide) | Architecture, design rules and project layout |
| [Components in Detail](Components-in-Detail) | The scope, waterfall colours, CW decoders, FT8 internals and audio |
| [WebSocket Protocol](WebSocket-Protocol) | Every request and event between the browser and the server |
| [Testing](Testing) | Running the tests, and what each test file covers |
| [Contributing](Contributing) | Making a change, and ported code |

Developer notes that change with the code stay in the repository's
[`docs/`](https://github.com/VK3TR/piro/tree/main/docs) folder: the radio
command history (`civ-notes.md`), one section per build (`ui-notes.md`),
and the audio and PWA notes.
