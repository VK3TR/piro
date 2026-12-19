PiRO has no login unless you turn one on. To open it to a group, such as
club members, put a login proxy in front of it and set `LOGIN_PROXY=on`.
[oauth2-proxy](https://oauth2-proxy.github.io/oauth2-proxy/) works: it
signs people in through the club's web site (for example a WordPress site
with an OAuth or OpenID Connect server plugin) and only then passes them
to PiRO, WebSocket included. A web server such as Caddy in front of it
provides HTTPS, which the microphone needs.

With `LOGIN_PROXY` on, the login is mandatory:

- PiRO listens on this Pi only (127.0.0.1), so only a proxy on the same
  Pi can reach it.
- Every page, file and WebSocket needs the signed-in user that the proxy
  passes on (`X-Forwarded-User` or `X-Forwarded-Email`). Without one PiRO
  answers 401 "Login required". The log shows who connects.
- The only page without a login is the "Logged out" page.
- PiRO won't start with a setting that leaves a way round the login:
  `WS_HOST` other than 127.0.0.1, or the rigctl port open to other
  computers (`RIGCTL_HOST`). The Icom LAN server has its own username and
  password.

On the Pi, in `/etc/piro/piro.env`:

```bash
LOGIN_PROXY=on
# Log out after this many minutes with no taps, clicks or keys
# (60 unless set; off for none).
#IDLE_LOGOUT_MINUTES=60
```

Leave `TLS_CERT_PATH` and `TLS_KEY_PATH` unset: the web server in front
does HTTPS. In oauth2-proxy's config:

```toml
upstreams = ["http://127.0.0.1:8080/"]   # PiRO's WS_PORT
pass_user_headers = true                  # the default: PiRO needs them
# The page shown after an idle logout must load without a login.
skip_auth_routes = ["GET=^/logged-out\\.html$"]
```

- **Idle logout.** With the login on, a browser with no taps, clicks or
  keys for an hour (`IDLE_LOGOUT_MINUTES`) shows a warning for the last
  minute, then closes its connection and goes to oauth2-proxy's sign-out
  (`IDLE_LOGOUT_URL`). That ends with a "Logged out" page. Its **Log in
  again** button goes back to PiRO through the login. If the person is
  still signed in to the club web site, they come straight back in.
- **An expired login.** When the WebSocket keeps failing, PiRO checks
  whether a login is needed. If so, it reloads the page, and the proxy
  shows its sign-in page.
- Don't forward the Icom LAN server ports to the internet unless you
  mean to: its own password is its only protection.
- If the proxy changes the `Host` header, set `ALLOWED_ORIGINS` to the
  address members browse to.

[WordPress Login](WordPress-Login) is a step-by-step
guide for a WordPress site with the OpenID Connect Server plugin, with
oauth2-proxy and Caddy on the Pi. It includes a WordPress snippet
([`deploy/wordpress/piro-login.php`](https://github.com/VK3TR/piro/blob/main/deploy/wordpress/piro-login.php)) and
an oauth2-proxy config
([`deploy/oauth2-proxy.cfg.example`](https://github.com/VK3TR/piro/blob/main/deploy/oauth2-proxy.cfg.example)).
