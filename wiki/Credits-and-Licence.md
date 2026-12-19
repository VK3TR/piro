## Credits
Several of the cooler features in this app are built on the work of others:
- FreeDV support = https://github.com/freedv/rade_c
- FT8/FT4 support = https://github.com/e04/ft8ts
- CW 2 decoder = https://github.com/dawsonjon/HamFist
- CW 3 decoder = https://github.com/e04/web-deep-cw-decoder
- HamNoise denoiser = https://github.com/e04/HamNoise
- RNnoise denoiser = https://jmvalin.ca/demo/rnnoise/
- JTTY support = Ported to JS from https://wsjtx.github.io/wsjtx/index.html
- Olivia support = Ported to JS from Pawel Jalocha's (SP9VRC) MFSK code in fldigi, https://github.com/w1hkj/fldigi
- Feld-Hell support = Ported to JS from fldigi's Feld-Hell modem and font, https://github.com/w1hkj/fldigi
- SSTV receiver = Ported to JS from slowrx by Oona Räisänen (OH2EIQ), https://github.com/windytan/slowrx
- EasyPal (HamDRM) receiver and transmitter = Ported to JS from QSSTV by Johan Maes (ON4QZ) and M. Bos (PA0MBO), https://github.com/ON4QZ/QSSTV, whose transmitter builds on Dream by Volker Fischer (TU Darmstadt)
- WSPR support = Ported to JS from wsprd and wsprsim (K1JT, K9AN) in WSJT-X, https://wsjtx.github.io/wsjtx/index.html
- Speech to text = whisper.cpp by Georgi Gerganov and contributors (MIT), https://github.com/ggml-org/whisper.cpp, running OpenAI's Whisper models (MIT); used as a separate program, not bundled. Or Deepgram (https://deepgram.com), a paid cloud service, used through its HTTP API with your own key
- VarAC messages and slots = Ported to JS from hfmodem by Saul St John (W9SSJ), https://github.com/sstjohn/hfmodem
- JS8 = Ported to JS from JS8Call-improved by Jordan Sherer (KN4CRD) and the JS8Call-improved team, https://github.com/JS8Call-improved/JS8Call-improved
- VARA chat = Xara, an open-source VARA-compatible modem by x0rro (MIT), compiled to WebAssembly, https://github.com/x0rro/xara. VARA is by Jose Alberto Nieto Ros (EA5HVK).

## Licence

PiRO is licensed under the GNU Affero General Public License, version 3
only (AGPL-3.0-only); see [`LICENSE`](https://github.com/VK3TR/piro/blob/main/LICENSE). Some of the code and
models it includes come under other licences (AGPL, GPL, ISC, BSD,
Apache and MIT), which allow this. Their notices are in `third_party/` and
`models/`.

The AGPL asks that people who use your PiRO over a network can get its
source code. The title at the top of the page ("PiRO", or your
`SCREEN_TITLE`) is a link to it: to PiRO's repository,
<https://github.com/StevPem/piro>, unless you set `SOURCE_CODE_URL`. If you
run a copy you have changed, set `SOURCE_CODE_URL` to where your changed
source is.
