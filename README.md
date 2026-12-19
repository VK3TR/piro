# PiRO

PiRO is a web app for remote control of an Icom transceiver. It runs as one
Node.js service on a Raspberry Pi (or any small Linux machine) connected to
the radio by USB, or to an IC-7300MK2 over its own network interface. You
open it in a browser on your network and get frequency, mode and PTT
control, receive and transmit audio, a spectrum scope and waterfall, and a
set of digital-mode and noise-reduction tools. It needs no Hamlib, no
separate audio server and no extra apps.

![PiRO screenshot](gallery/piro.png)

Written by VK3TR. Licensed AGPL-3.0-only (see [Licence](#licence)).

**Current build: v180.** This is the version the app shows next to its title.
It is the `CACHE_NAME` number in `src/client/sw.js`, which goes up with every
change to the web app.

## The documentation is in the wiki

Everything about installing, using and developing PiRO is in the
**[PiRO wiki](https://github.com/VK3TR/piro/wiki)**.

| To... | Read |
|---|---|
| See what PiRO can do | [What PiRO Does](https://github.com/VK3TR/piro/wiki/What-PiRO-Does) |
| Install it | [Installing](https://github.com/VK3TR/piro/wiki/Installing) and [Running as a Service](https://github.com/VK3TR/piro/wiki/Running-as-a-Service) |
| Use it | [Using PiRO](https://github.com/VK3TR/piro/wiki/Using-PiRO), then the page for each mode |
| Let people in from the internet | [Internet Access and Login](https://github.com/VK3TR/piro/wiki/Internet-Access-and-Login) |
| Change a setting | [Configuration Reference](https://github.com/VK3TR/piro/wiki/Configuration-Reference) |
| Fix a problem | [Troubleshooting](https://github.com/VK3TR/piro/wiki/Troubleshooting) |
| Work on the code | [Developer Guide](https://github.com/VK3TR/piro/wiki/Developer-Guide), [WebSocket Protocol](https://github.com/VK3TR/piro/wiki/WebSocket-Protocol) and [Testing](https://github.com/VK3TR/piro/wiki/Testing) |

## Warning!

Out of the box PiRO has **no login or password**. Don't put it on the
internet as it is, or a stranger could control your radio. Keep it behind
a firewall or a VPN, or turn on the login (`LOGIN_PROXY`; see
[Internet Access and Login](https://github.com/VK3TR/piro/wiki/Internet-Access-and-Login)).

## Quick start

On Raspberry Pi OS or Debian, with Node.js 20 or newer:

```bash
git clone https://github.com/VK3TR/piro.git ~/PiRO
cd ~/PiRO
npm install
npm start
```

Then open `http://<pi-address>:8080` in a browser. Set up the radio first
(CI-V baud rate, USB audio, DATA MOD): the
[Installing](https://github.com/VK3TR/piro/wiki/Installing) page has every
step.

## Contributing

Issues and pull requests are welcome. Run `npm test` before you send a
change; it needs no radio. See
[Contributing](https://github.com/VK3TR/piro/wiki/Contributing) for what
every change needs.

The wiki's pages are the files in [`wiki/`](wiki/). Change them in the same
pull request as the code. When it merges to `main`, a workflow publishes
them to the wiki. Edits made in the wiki's web editor are overwritten.

Developer notes that change with the code stay in [`docs/`](docs/): the
radio command history (`civ-notes.md`), one section per build
(`ui-notes.md`), and the audio and PWA notes.

## Credits

Several of PiRO's features are built on the work of others. The full list
is on the wiki: [Credits and Licence](https://github.com/VK3TR/piro/wiki/Credits-and-Licence).
The licence notices of the code and models PiRO includes are in
`third_party/` and `models/`.

## Licence

PiRO is licensed under the GNU Affero General Public License, version 3
only (AGPL-3.0-only); see [`LICENSE`](LICENSE). Some of the code and
models it includes come under other licences (AGPL, GPL, ISC, BSD,
Apache and MIT), which allow this. Their notices are in `third_party/` and
`models/`.

The AGPL asks that people who use your PiRO over a network can get its
source code. The title at the top of the page ("PiRO", or your
`SCREEN_TITLE`) is a link to it: to PiRO's repository,
<https://github.com/StevPem/piro>, unless you set `SOURCE_CODE_URL`. If you
run a copy you have changed, set `SOURCE_CODE_URL` to where your changed
source is.
