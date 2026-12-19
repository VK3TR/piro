```bash
cd ~/PiRO
git pull
npm install
sudo systemctl restart piro
```

The web app caches itself in the browser through a service worker. That cache
is renamed (the version number in `src/client/sw.js`) whenever the client
files change, so a normal refresh picks up an update. If you edit the client
files yourself, bump that version number too. If a page still looks old, do
one hard refresh (Ctrl+Shift+R, or Cmd+Shift+R on a Mac).
