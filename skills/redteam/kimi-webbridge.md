---
name: kimi-webbridge
description: "Drive the user's real Chrome/Chromium through the Moonshot Kimi browser extension (WebBridge): navigate, read pages, click, fill forms, execute JS, take screenshots"
whenToUse: When you need to reuse a browser login session to reach a backend, a page that requires JS rendering, or a real browser fingerprint
role: recon
enabled: true
---

# Kimi WebBridge (browser extension + local daemon)

Installed and running: daemon **v2.0.8** (systemd service `kimi-webbridge`, starts at boot), listening on `127.0.0.1:10086`, binary `~/.kimi-webbridge/bin/kimi-webbridge`.

## Current state (measured 2026-09)
- Daemon: **managed by systemd** (`/etc/systemd/system/kimi-webbridge.service`, `enabled` + `active`, `Restart=on-failure`).
  Check status: `systemctl status kimi-webbridge`; restart with `sudo systemctl restart kimi-webbridge`.
  **Do not run `kimi-webbridge start`/`upgrade` by hand any more** — that spawns a stray process and systemd goes inactive instead; to upgrade use
  `sudo systemctl stop kimi-webbridge && ~/.kimi-webbridge/bin/kimi-webbridge upgrade && sudo systemctl start kimi-webbridge`.
- Extension: **Kimi WebBridge v2.0.8, auto-installed from the Chrome Web Store by enterprise policy** (extension ID `fldmhceldgbpfpkbgopacenieobmligc`).
  The policy files `/etc/opt/chrome/policies/managed/kimi-webbridge.json` and `/etc/chromium/policies/managed/kimi-webbridge.json`
  both set `ExtensionSettings.force_installed` + `ExtensionInstallForcelist`, so **any Chrome / Chromium profile comes with the extension, auto-updates and stays enabled**.
- Chrome 137+ ignores `--load-extension` (the `--disable-features=…` escape hatch is dead too), so **do not go back to the unpacked-load route**.
- If `status` shows `extension_connected: false`: 99% of the time it is just **no browser running**; start any browser (`kimi-chrome` or click the Chrome/Chromium icon) and it connects within 5 seconds.
- For simply fetching page content, prefer the `browser-automation` skill (faster, no browser window needed); **when you must reuse a real login session, this skill is mandatory**

## Prerequisites
1. The daemon is running: `~/.kimi-webbridge/bin/kimi-webbridge status` should show `"running": true` (starts at boot, normally nothing to do).
2. **A browser must be running** (the extension only keeps the connection while the browser process lives). Launcher `~/.local/bin/kimi-chrome`:
   - starts Chrome with the **default profile** by default (carries the real login sessions — that is where the bridge's value lies);
   - `KIMI_BROWSER=chromium kimi-chrome` switches to Chromium; `KIMI_PROFILE=/path kimi-chrome` selects a separate profile (no login sessions).
3. Check the connection:
```bash
curl -s http://127.0.0.1:10086/status | python3 -m json.tool
# You must see "extension_connected": true, otherwise later commands will fail
```

## How to call it
```bash
WB=http://127.0.0.1:10086/command
call() { printf '%s' "$2" > /tmp/wb.json; curl -s -X POST $WB -H 'Content-Type: application/json' --data-binary @/tmp/wb.json; }
```
> Any JSON containing non-ASCII (e.g. CJK) text always goes through a temp file + `--data-binary`; do not inline it with echo/heredoc.

### Common actions
```bash
# Open a page (new tab)
call navigate '{"action":"navigate","args":{"url":"https://target.example.com/login","newTab":true,"group_title":"recon"},"session":"recon1"}'

# Read the page's plain text (most common)
call evaluate '{"action":"evaluate","args":{"code":"(() => document.body.innerText.slice(0,6000))()"},"session":"recon1"}'

# Get the accessibility tree (with @e element refs for later click/fill)
call snapshot '{"action":"snapshot","args":{},"session":"recon1"}'

# Run arbitrary JS: harvest the front-end endpoint inventory (a recon/interface-discovery gem)
call evaluate '{"action":"evaluate","args":{"code":"(() => {const s=new Set();for(const e of performance.getEntriesByType(\"resource\"))s.add(e.name);const m=document.documentElement.innerHTML.match(/[\\\"\\x27]\\/(api|v[0-9])\\/[a-zA-Z0-9_\\-\\/{}]+/g)||[];m.forEach(x=>s.add(x));return [...s].slice(0,200).join(\"\\n\")})()"},"session":"recon1"}'

# Click / fill a form
call click '{"action":"click","args":{"ref":"@e12"},"session":"recon1"}'
call fill  '{"action":"fill","args":{"ref":"@e15","value":"admin"},"session":"recon1"}'

# Screenshot (returns a file path, not base64)
call screenshot '{"action":"screenshot","args":{"path":"$DSH_HOME/redteam/engagements/<TARGET>/runs/shot.png"},"session":"recon1"}'

# Capture network requests (to find endpoints)
call network '{"action":"network","args":{},"session":"recon1"}'

# List/close tabs
call list_tabs '{"action":"list_tabs","args":{},"session":"recon1"}'
call close_session '{"action":"close_session","args":{},"session":"recon1"}'
```
Raw CDP passthrough (advanced): `{"action":"cdp","args":{"method":"Network.getAllCookies"}}`.

## How to use it in the red-team flow
- **Endpoint discovery**: open the site → `evaluate` to grab resource timing + endpoint paths inside the page's JS → hand the endpoint inventory to the vulnerability-detection role for IDOR/unauthorized-access testing.
- **Logged-in pages**: a backend the user is already logged into in the browser can be read directly with `navigate` + `evaluate`, no need to log in again.
- **JS-rendered sites**: more faithful than curl; you get the DOM after the SPA renders.
- Discovered URLs/titles are written back to `redteam_asset_add` as usual (`tool="kimi-webbridge"`).

## Limitations (make sure you know them)
- **No headless**: a graphical session is required (locally `DISPLAY=:10.0` is available).
- Chrome/Edge only; cross-origin iframes are not supported; `click`/`fill` are synthetic events, so CAPTCHAs/banking controls will not work.
- The extension and daemon versions are tightly coupled: if `update_available` in `status` is non-empty, upgrade the daemon with the systemd stop → `upgrade` → start flow above; the extension auto-updates to the latest version via policy.
- Linux is not in the official support matrix (works, but not guaranteed).

## Fallback without the extension
See skill `browser-automation` (the zero-dependency headless chromium approach).
