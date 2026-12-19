PiRO works with just the steps above. Each feature in this section needs
something extra, and each one switches itself off cleanly (the button does
nothing and an error is shown) if its part is missing.

| Feature | What it needs | Where |
|---|---|---|
| CW decoders, RTTY, FT8, scope, "HamNoise" button | Nothing extra: they are bundled and installed by `npm install` | |
| "CW 3" decoder (DeepCW) | The bundled model and `onnxruntime-node` (installed by `npm install`) | [DeepCW](#deepcw-cw-3-decoder) |
| "RNN" button (hidden for now) | A patched `rnnoise_demo` that you build | [RNNoise](#rnnoise-rnn-button) |
| FreeDV RADE mode | `rade_c` built and installed | [FreeDV RADE](#freedv-rade) |
| "STT" checkbox (speech to text) | whisper.cpp's `whisper-server` built, and a Whisper model (or one running on another computer) | [whisper.cpp](#whispercpp-stt-checkbox) |
| "STT" checkbox, in the cloud instead | A Deepgram account and API key, and an internet connection | [Deepgram](#deepgram-stt-in-the-cloud) |

## RNNoise ("RNN" button)

**Hidden for now.** The RNN button is not shown in the app (since v84);
the server's RNNoise support is unchanged. To show it again, set
`RNNOISE_IN_UI` to `true` near the top of the RNN section in
`src/client/app.js`. The rest of this section describes it when shown.

[RNNoise](https://github.com/xiph/rnnoise) is a small neural network that
removes noise from speech. PiRO runs RNNoise's example program,
`rnnoise_demo`, as a background process and sends the received audio through
it. It is not installed by `npm install`, and **PiRO needs a modified copy of
`rnnoise_demo`**.

**Why it is modified.** Stock `rnnoise_demo` always writes fully denoised
audio. On weak HF signals that tends to mute the signal along with the noise.
The patched copy in [`third_party/rnnoise/rnnoise_demo.c`](https://github.com/VK3TR/piro/blob/main/third_party/rnnoise/rnnoise_demo.c)
takes an optional third argument, `wet`, and writes
`wet × denoised + (1 − wet) × original`. PiRO's "RNN" button steps through
several `wet` levels (by default 25%, 50%, 75% and 100%), so you can choose how
hard to filter. With `wet` left out the patched program behaves exactly like
stock RNNoise. PiRO always passes `wet`, so an unpatched build will not work.

**Build and install it** (a Pi 4 takes a few minutes):

```bash
sudo apt install -y build-essential autoconf automake libtool pkg-config curl
git clone https://github.com/xiph/rnnoise.git ~/rnnoise
cd ~/rnnoise
cp ~/PiRO/third_party/rnnoise/rnnoise_demo.c examples/rnnoise_demo.c   # the patch
./autogen.sh          # this also downloads RNNoise's trained model
./configure
make
sudo install -m 755 examples/rnnoise_demo /usr/local/bin/rnnoise_demo
```

`autogen.sh` downloads the model file from the RNNoise project, so the Pi
needs internet access for that step. The patched file was written against
RNNoise's current example, which calls `rnnoise_create(NULL)` to use the built-in
model. If a future RNNoise release changes `examples/rnnoise_demo.c`
substantially, re-apply the small change by hand: add the optional `wet`
argument and the blend line shown in the patched file.

**Check it.** This should create `/tmp/out.raw`, the same size as the input
minus one frame, with no error:

```bash
head -c 960000 /dev/zero > /tmp/in.raw     # 10 s of silence, 48 kHz 16-bit mono
rnnoise_demo /tmp/in.raw /tmp/out.raw 0.5 && ls -l /tmp/out.raw
```

**Tell PiRO where it is.** If it is on the `PATH` (`/usr/local/bin` is, even
under systemd) you need nothing. Otherwise set `RNNOISE_BIN=/full/path`. To
change the blend levels set `RNNOISE_WET`, a comma-separated list such as
`RNNOISE_WET=0.3,0.6,1.0`. The number of values sets the number of button
levels.

RNNoise only changes the audio you hear in the browser. The CW, RTTY, FT8
and FreeDV decoders always read the raw audio. It requires
`AUDIO_RX_DEVICE`.

## HamNoise ("HamNoise" button)

[HamNoise](https://github.com/e04/HamNoise) is a neural denoiser trained on HF
signals, with separate CW and voice models. Its WebAssembly models are
bundled in `models/hamnoise/`, so there is nothing to install. PiRO picks the
CW or voice model to match the radio's mode. It is switched on with the
"HamNoise" button after "NR" (or under "RNN" when that is shown; the two are
mutually exclusive).

HamNoise has two model generations. PiRO defaults to `classic`, which is light
enough for a Raspberry Pi. HamNoise's own newer `v2` models use roughly 36 to
53% of real time on a fast PC, and a Pi cannot keep up with them: the server
pins at 100% CPU. Set `HAMNOISE_QUALITY=v2` only on hardware that you have
tested.

In the author's testing, HamNoise helps on moderate signals (around S4 and up) where
RNNoise, which was trained on general speech noise rather than HF noise, is
more likely to mute them.

## DeepCW ("CW 3" decoder)

The model is bundled in `models/deepcw/` and runs in Node through
`onnxruntime-node`, which `npm install` fetches. It needs a 64-bit OS on a Pi.
If `onnxruntime-node` cannot load, the "CW 3" decoder is unavailable, and
since v84 that is the only CW decoder the app shows. The other two still
work: show them again with `CW_DECODERS_IN_UI` (see the CW section).

## FreeDV RADE

FreeDV mode needs the compiled tools from
[rade_c](https://github.com/freedv/rade_c): `radae_tx`, `radae_rx` and
`lpcnet_demo`, plus `librade.so`. Follow rade_c's own README to build it (it
uses CMake), then install the three programs and the shared library where
PiRO can find them:

```bash
cd ~/rade_c      # wherever you built it
find . \( -name radae_tx -o -name radae_rx -o -name lpcnet_demo -o -name 'librade.so*' \) -type f   # locate the build outputs
sudo install -m 755 <path>/radae_tx <path>/radae_rx <path>/lpcnet_demo /usr/local/bin/
sudo cp -a <path>/librade.so* /usr/local/lib/ && sudo ldconfig
```

PiRO finds the tools through the `PATH`, or through `RADE_TX_BIN`,
`RADE_RX_BIN` and `LPCNET_DEMO_BIN`. It also uses `stdbuf` from GNU coreutils,
which is already present on Debian and Raspberry Pi OS. `docs/ui-notes.md`
("The RADE codec bridge") describes the pipeline, and `RADE_TX_GAIN` (default
`4`) sets the TX drive. Adjust it by ear and by your radio's power meter or ALC
if the transmit level seems low or distorted. RADE is installed separately,
and nothing else in PiRO needs it.

## whisper.cpp ("STT" checkbox)

Speech to text uses [whisper.cpp](https://github.com/ggml-org/whisper.cpp)
(MIT), OpenAI's Whisper in plain C++. PiRO talks to its HTTP server,
`whisper-server`. Build it and fetch a model:

```bash
sudo apt install -y git cmake build-essential
sudo git clone https://github.com/ggml-org/whisper.cpp /opt/whisper.cpp
sudo chown -R "$USER" /opt/whisper.cpp
cd /opt/whisper.cpp
cmake -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build -j4 --target whisper-server
sh ./models/download-ggml-model.sh base.en-q5_1     # about 60 MB
```

Then add these to `/etc/piro/piro.env` and restart PiRO (`sudo systemctl restart piro`):

```
STT_WHISPER_SERVER=/opt/whisper.cpp/build/bin/whisper-server
STT_MODEL=/opt/whisper.cpp/models/ggml-base.en-q5_1.bin
STT_THREADS=4
```

PiRO starts `whisper-server` when STT is ticked and stops it when it is
unticked (or the last browser leaves), so the model only uses memory (a
few hundred MB for `base.en`) while STT is on. Loading takes a few seconds.

**Which model.** `base.en-q5_1` is a good start on a Pi 5. On a Pi 4 use
`tiny.en-q5_1` (faster, less accurate), or run the server on a faster
computer instead. The `.en` models are English only, and better at it.
`small.en-q5_1` is more accurate again, but too slow for a Pi.

**On another computer.** Build whisper.cpp there the same way, start it
with `whisper-server -m models/ggml-base.en-q5_1.bin --host 0.0.0.0 --port
8178 -l en`, and set `STT_URL=http://that-computer:8178` instead of the two
settings above. The audio of each over is sent to it over your network.

## Deepgram (STT, in the cloud)

Instead of whisper.cpp, speech to text can use
[Deepgram](https://deepgram.com), a paid speech-to-text service. Nothing
runs on the Pi, so it never falls behind, and its Nova-3 model copies
better than the Whisper models a Pi can run. But:

- **The received audio leaves your station.** Each over is sent to
  Deepgram's servers (in the USA) over the internet.
- **It costs money.** Deepgram charges by the minute of audio sent, so
  only by the overs heard while STT is ticked, not the silence between.
  See Deepgram's pricing page.
- **It needs the internet.** Without it, STT shows an error; untick it, or
  set up whisper.cpp as well and switch back.

Create an account at [deepgram.com](https://deepgram.com), make an API key
in its console, and add it to `/etc/piro/piro.env`, then restart PiRO
(`sudo systemctl restart piro`):

```
DEEPGRAM_API_KEY=your-key
```

With only a key set, PiRO uses Deepgram. If whisper.cpp is set up too,
add `STT_ENGINE=deepgram` to choose Deepgram (or `STT_ENGINE=whisper` to
go back). The status line ends with "Deepgram (cloud)" while it is used.

Optional settings:

- `DEEPGRAM_MODEL`: `nova-3` by default.
- `DEEPGRAM_KEYTERMS`: words and phrases Deepgram listens out for,
  separated by commas. By default: the phonetic alphabet, the numbers
  (with "niner"), "five nine", and CQ, QSL, QRZ, QTH, QSY, "seventy
  three", over, roger and copy. Your own list replaces it. Up to 100;
  spaces in a phrase can be written as spaces or `%20`. Nova-3 calls these
  keyterms; older models get them as keywords.
- `DEEPGRAM_LANGUAGE`: `en` by default. See Deepgram's documentation for
  the languages each model takes.

Keep the key private: anyone with it can spend your credit. PiRO only
sends it to Deepgram, never to browsers or the log.
