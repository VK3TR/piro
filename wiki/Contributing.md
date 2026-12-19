## Making a change

- Bump the build with every change to the web app: `CACHE_NAME` in
  `src/client/sw.js` and the "**Current build**" line at the top of
  `README.md`, together (`test/readme-version.test.js` checks they match). The
  new cache name makes browsers load the new files.
- Add a "### <title> (vN)" section at the end of `docs/ui-notes.md`: what
  changed, any real bug and its cause, and the tests.
- Update the wiki where it applies: the operator pages, the
  [WebSocket Protocol](WebSocket-Protocol), the test list in [Testing](Testing),
  the [Configuration Reference](Configuration-Reference) and
  [Troubleshooting](Troubleshooting). The wiki's pages are the files in
  the repository's `wiki/` folder: change them in the same pull request
  as the code. When the pull request merges, a workflow
  (`.github/workflows/wiki.yml`) copies them to the wiki. Don't edit pages
  in the wiki's web editor: the next publish overwrites them.
- Write docs and UI text in plain, short sentences.
- If you publish a fork, set `SOURCE_CODE_URL` to it, so the title's link
  points to the source of the version that is actually running.

## Ported code

Several modems are JavaScript ports of other programs. Each port has a
folder in `third_party/` with what was ported, what differs, how it was
checked against the original, and the original's licence notice:

| Mode | Ported from | Notes |
|---|---|---|
| JTTY | WSJT-X 3.3 | [`third_party/jtty/`](https://github.com/VK3TR/piro/blob/main/third_party/jtty/README.md) |
| Olivia | fldigi (Pawel Jalocha) | [`third_party/olivia/`](https://github.com/VK3TR/piro/blob/main/third_party/olivia/README.md) |
| Feld-Hell | fldigi | [`third_party/feldhell/`](https://github.com/VK3TR/piro/blob/main/third_party/feldhell/README.md) |
| SSTV receive | slowrx (Oona Räisänen) | [`third_party/sstv/`](https://github.com/VK3TR/piro/blob/main/third_party/sstv/README.md) |
| WSPR | wsprd and wsprsim (WSJT-X) | [`third_party/wsjtx-wsprd/`](https://github.com/VK3TR/piro/blob/main/third_party/wsjtx-wsprd/README.md) |
| EasyPal | QSSTV (and Dream) | [`third_party/qsstv-drm/`](https://github.com/VK3TR/piro/blob/main/third_party/qsstv-drm/README.md) |
| VarAC messages and CQ slots | hfmodem (W9SSJ) | [`third_party/hfmodem/`](https://github.com/VK3TR/piro/blob/main/third_party/hfmodem/README.md) |
| JS8 | JS8Call-improved (Jordan Sherer and the JS8Call-improved team) | [`third_party/js8call/`](https://github.com/VK3TR/piro/blob/main/third_party/js8call/README.md) |
| VARA HF modem | Xara (x0rro), compiled to WebAssembly, not ported | [`third_party/xara/`](https://github.com/VK3TR/piro/blob/main/third_party/xara/README.md) |
| RNNoise (patched demo) | xiph/rnnoise | [`third_party/rnnoise/`](https://github.com/VK3TR/piro/blob/main/third_party/rnnoise/README.md) |

The DeepCW and HamNoise models are in `models/`, each with its `LICENSE`
and `NOTICE.md`. Keep these notices when you change the code.
