In **CW** the PTT button becomes a CW panel.

**Paddle.** **DOT** and **DASH** work as an iambic paddle, at the speed in
the **WPM** box (15 to start); hold both to alternate. You hear a sidetone
in the browser straight away. The radio sends your keying a fixed moment
later (a quarter of a second, `CW_PADDLE_DELAY_MS`, plus the network's own
delay), with the dots, dashes and gaps exactly as long as you keyed them.
The server holds each element for that moment and replays it on its own
clock, so an uneven network doesn't change the timing; only a stall longer
than the delay stretches one gap. The delay can't be avoided over a
network, but the other station can't tell: what matters for CW is even
timing.

For the most exact timing, let PiRO key the radio through the USB cable's
key line:
1. On the radio: **Menu > Set > Connectors > USB SEND/Keying > USB Keying
   (CW)**: choose **DTR** (or RTS). It can't be the same line as USB SEND,
   which can stay OFF.
2. In `/etc/piro/piro.env`: `CW_KEY_LINE=dtr` (the same line), and restart
   PiRO.

PiRO then turns semi break-in on while you key (the radio only transmits
on the key with break-in on) and puts it back after. Without
`CW_KEY_LINE`, the paddle keys with CI-V PTT as before, timed the same way
but a few milliseconds less exactly. Over the home network you can lower
`CW_PADDLE_DELAY_MS` (to 100, say); on a poor mobile link, raise it.

Only one browser keys at a time. Keying stops when that browser
disconnects, and after 10 minutes of continuous keying. Not tested on air:
neither way of keying has been tried on a real transmission yet.

One thing to know with `CW_KEY_LINE`: Linux raises a serial port's DTR and
RTS lines whenever the port is opened. PiRO drops the key line in the same
moment, but with break-in left on the radio could send a click of carrier
when PiRO starts. Leave break-in off when you're not sending CW (PiRO turns
it on only while you key), and try it first into a dummy load.

For text you type, use CW text below: the radio's own keyer sends it.

**CW text.** Above the Dot/Dash buttons is a text box and **Send**. Type a message (or use the CQ it starts with) and press Send or
Enter: PiRO hands the text to the radio's own CW keyer (CI-V command `17`),
which sends it at the speed in the **WPM** box (6–48 WPM on the radio's
keyer). Because the radio does the keying, the timing is exact at any
speed, unlike the paddle. For each message PiRO:

* checks that the radio is in CW or CW-R;
* sets the keyer to the WPM box's speed;
* turns semi break-in on if it was off (the radio only transmits CI-V CW
  with break-in on);
* gives the keyer the text 30 characters at a time, retrying while the
  radio's buffer is full;
* waits until the radio has finished transmitting, then puts the keyer
  speed and break-in back as they were.

Send turns into **Stop** while it goes out, which stops the radio's keyer
at once. Every browser sees the progress. Letters, digits and
`/ ? . , : ' ( ) = + " @ -` can be sent; `^` joins the next two letters
into one prosign (`^AR`, `^SK`), as on the radio's own keyer memories.

After Stop or a radio error, PiRO reads back the transmit state before
putting speed and break-in back. If receive cannot be confirmed, it reports
the problem and keeps settings locked. It checks for receive in the
background and puts settings back once the radio has stopped. Changes
made at the radio while waiting are kept. This applies to USB and LAN.
The CW button stays **Stop** while receive is unconfirmed, so you can
retry the stop command.
Anything else is left out, and the status line says what was dropped.
Messages are limited to 300 characters and under 9 minutes. PTT isn't used,
so the 10-minute PTT cut-off doesn't apply; the length limit stands in for
it. Not yet tested on air.

**CW decoder.** In CW, a ticker under the S-meter shows the CW PiRO
decodes from the received audio. It uses DeepCW, a neural decoder, which
works on 5 to 20 s of audio at a time, so text arrives in bursts every few
seconds. Like any CW decoder it does well on clean signals and less well
on weak or noisy ones. It needs `AUDIO_RX_DEVICE` and a 64-bit OS on a Pi
(see [DeepCW](Optional-Components#deepcw-cw-3-decoder)). Two older decoders are still there
but hidden; see [CW decoders](Components-in-Detail#cw-decoders) in Part 2.
