---
name: browser-automation
description: "Drive Chrome/Chromium with no dependencies to fetch JS-rendered pages, take screenshots, execute JS and harvest endpoint inventories (headless fallback + playwright-cli)"
whenToUse: When you need to render an SPA / get JS-generated content / screenshot for evidence / batch-fetch pages (the first choice when the Kimi extension is unavailable)
role: recon
enabled: true
---

# Browser automation (headless Chrome)

Local: `/usr/bin/chromium` 150.0.7871.181, `DISPLAY=:10.0`, Node v22.23.2.

## 1. Zero dependencies: chromium command line (steadiest)
```bash
CHROME=/usr/bin/chromium
FLAGS="--headless=new --no-sandbox --disable-gpu --disable-dev-shm-usage --virtual-time-budget=8000"

# 1) Fetch the rendered DOM (works for SPAs too)
$CHROME $FLAGS --dump-dom "https://target.example.com/" 2>/dev/null > runs/page.html

# 2) Plain text only
$CHROME $FLAGS --dump-dom "https://target.example.com/" 2>/dev/null \
  | python3 -c "import sys,re;h=sys.stdin.read();print(re.sub(r'<[^>]+>',' ',re.sub(r'(?is)<(script|style).*?</\1>',' ',h)))" | head -200

# 3) Screenshot for evidence
$CHROME $FLAGS --window-size=1440,900 --screenshot=runs/shot-$(date +%s).png "https://target.example.com/"

# 4) Access with cookies (reusing a login session: export cookies from Burp/browser, then write them in)
$CHROME $FLAGS --user-data-dir=/tmp/rt-profile --dump-dom "https://target.example.com/admin"

# 5) Generate a PDF
$CHROME $FLAGS --print-to-pdf=runs/page.pdf "https://target.example.com/"
```

### Harvesting the front-end endpoint inventory (a recon priority)
```bash
# Run a chunk of JS with chromium and output the result
$CHROME $FLAGS --dump-dom "https://target.example.com/" 2>/dev/null > runs/page.html
python3 - <<'PY'
import re, json, pathlib
html = pathlib.Path('runs/page.html').read_text(errors='ignore')
paths = set(re.findall(r'["\'](/(?:api|rest|v[0-9]|admin|user|order|upload|file)[A-Za-z0-9_\-/{}.:]{0,80})["\']', html))
print('\n'.join(sorted(paths)))
PY
# Then download the JS assets one by one and extract from them:
grep -oE 'src="[^"]+\.js[^"]*"' runs/page.html | sed 's/src="//;s/"$//' | while read u; do
  case "$u" in http*) url="$u";; /*) url="https://target.example.com$u";; *) url="https://target.example.com/$u";; esac
  curl -s "$url" | grep -oE '["\'](/(api|rest|v[0-9])[A-Za-z0-9_\-/{}.:]{0,80})["\']' | tr -d '"'"'" >> runs/interfaces.txt
done
sort -u runs/interfaces.txt
```

## 2. playwright-cli (when you need interaction/waiting/multiple pages)
**The browser is already installed locally** (`~/.cache/ms-playwright/chromium-1243`, the one-off `npx playwright install chromium` is done). Note: **the default chrome channel errors out with `Chromium distribution 'chrome' is not found`, you must pass `--browser chromium`**.

```bash
PW="npx --yes @playwright/cli@latest"
$PW -s=recon1 open --browser chromium "https://target.example.com/"   # open (-s names the session)
$PW -s=recon1 snapshot                                                # accessibility tree + @e element refs
$PW -s=recon1 eval "() => document.title"                             # execute JS
$PW -s=recon1 find "login"                                            # search text in the snapshot
$PW -s=recon1 click "@e5"                                             # click
$PW -s=recon1 fill "@e7" "admin"                                      # fill a form
$PW -s=recon1 screenshot --path runs/pw.png                           # screenshot
$PW -s=recon1 --persistent --profile runs/pw-profile open --browser chromium URL   # reuse a login session
$PW -s=recon1 close                                                   # close the session
```

Reusing login sessions: `--persistent --profile <dir>`; the profile keeps cookies after the first login, so opening it again later with the same profile is already logged in.
Common subcommands: `open / goto / snapshot / find / eval / click / fill / press / upload / screenshot / resize / reload / go-back / close / list`.

## 3. Which one to pick
| Scenario | Use |
|---|---|
| Only page content/screenshots/endpoint inventory | chromium command line (zero dependencies, fastest) |
| Need to click/fill forms/wait/multiple tabs | playwright-cli (`--browser chromium`)|
| Need to reuse the user's real login session | Kimi WebBridge (skill `kimi-webbridge`, requires the extension) |

## Cautions
- `--no-sandbox` is for the local drill environment only; do not carry that flag into production.
- Write captured URLs/titles back to `redteam_asset_add` (the `url`/`title` fields), keep the endpoint inventory in `runs/` and reference it in the attack chain.
- Screenshots and page content may contain sensitive data; land them in `runs/` only, never write them into the asset library.
