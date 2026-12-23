/**
 * Skill fixup copy (zero dependencies, plain ESM)
 *
 * Purpose: power the console's "skill library" tab — every **unavailable** skill must be able to tell the user
 * straight away "how to fix it", instead of only reporting "what is missing". `skill-availability.js` decides
 * (missing env var / missing tool / unfilled placeholder / shadowed by a same-named skill) and this file turns
 * each verdict class into executable English steps:
 *   · `TOOL_FIXES`   —— per-tool installation (consistent with `scripts/redteam-setup.sh`: whatever can be automated points at that script)
 *   · `SKILL_FIXES`  —— per-skill extra repair steps (FOFA_KEY, VPS address, browser extension…)
 *   · `toolNameOfPath` / `fixesForIssue` —— turn verdicts such as "this path does not exist" into concrete advice
 *
 * Copy conventions: English, one sentence saying "what this is / how to add it", commands always wrapped in
 * backticks, never invent URLs or version numbers, no markdown emphasis in the body (the panel renders plain text).
 * The advice `fixesForIssue()` gives per verdict branch is **single-line** (so it cannot collapse when rendered as a
 * list item); the fallback to `SKILL_FIXES` may contain line breaks — skill copy may run 1–3 lines.
 */

/** The repository's one-shot repair entry point (tool downloads and the FOFA_KEY/VPS guidance all live in this single script). */
const SETUP = 'bash $DSH_HOME/redteam/setup.sh --yes'

/** Fallback advice when we have no idea what is missing. */
const GENERIC_FIX = 'Have the user run `' + SETUP + '` to fill in tools and configuration (idempotent, safe to repeat; missing pieces are downloaded, corrupt ones deleted and re-fetched); '
  + 'changes to `$DSH_HOME/.env` only take effect after restarting `dsh web`; if it still fails, reinstall the redteam plugin and run the check again.'

/** What the toolkit attachment actually ships. Never write "just extract it from the attachment when missing". */
const TOOLKIT_TARBALL = 'the release asset `dsh-redteam-mode-<version>-toolkit.tar.gz` of upstream dsh-redteam-mode (it currently holds only a README, a few skill md files and redteam-setup.sh — none of the binaries or scripts below)'

/* ── per-tool fixes ───────────────────────────────────────────────────────── */

const FRP_FIX = {
  what: 'frp intranet tunnelling: `frps` runs on the VPS as the server, `frpc` runs on the target as the client (two binaries from the same release archive)',
  install: 'Run `' + SETUP + '` once to extract `frpc` + `frps` into `$DSH_HOME/redteam/toolkit/frp/`; '
    + 'when the script does not cover it, fetch `frp_<version>_linux_amd64.tar.gz` by hand from the fatedier/frp GitHub releases, then put `frpc`/`frps` in that same directory and `chmod +x` them',
}

const LIGOLO_FIX = {
  what: 'ligolo-ng TUN tunnel (`proxy` server + `agent` on the target side), an alternative channel to chisel/frp that needs root to create the virtual interface',
  install: 'Run `' + SETUP + '` to install into `$DSH_HOME/redteam/toolkit/ligolo/proxy` and `.../ligolo/agent`; '
    + 'or fetch `proxy_*_linux_amd64.tar.gz` / `agent_*_linux_amd64.tar.gz` from the nicocha30/ligolo-ng GitHub releases, then place them under `toolkit/ligolo/` with the names above and `chmod +x`',
}

export const TOOL_FIXES = {
  /* ── binaries that setup.sh downloads into toolkit/ ── */
  fscan: {
    what: 'Intranet all-in-one scanner (liveness/ports/service identification/28 classes of weak password/unauthorized access/high-risk vulnerabilities, v2.2.1)',
    install: 'Run `' + SETUP + '` to fetch it into `$DSH_HOME/redteam/toolkit/fscan/fscan`; '
      + 'if only `fscan.zip` arrived and was not extracted, unpack the `fscan` binary by hand and `chmod +x` it; if the script still cannot fetch it, download the binary for the matching platform from the shadow1ng/fscan GitHub releases (including `fscan_windows_x64.exe`, `fscan_linux_arm64`) into that directory',
  },
  gogo: {
    what: 'Intranet mapping and fingerprinting engine (v2.15.0, active+passive fingerprints, key-information extraction, nuclei template POCs)',
    install: 'setup.sh only hints at gogo and never downloads it automatically (upstream asset names are not stable): run `' + SETUP + '` to see the hint, '
      + 'then fetch the binary for your platform from the chainreactors/gogo GitHub releases yourself — main program into `$DSH_HOME/redteam/toolkit/gogo/gogo`, Windows/arm64 variants (`gogo_windows_amd64.exe`, `gogo_linux_arm64`) into the same directory, all `chmod +x`',
  },
  suo5: {
    what: 'suo5: the core intranet-breach tool that builds a SOCKS5 tunnel over WebShell/HTTP (v2.2.0, static Go, no dependencies)',
    install: 'Run `' + SETUP + '` to install into `$DSH_HOME/redteam/toolkit/suo5/suo5-linux-amd64`; '
      + 'or fetch `suo5-linux-amd64` from the zema1/suo5 GitHub releases into that path and `chmod +x` it',
  },
  chisel: {
    what: 'chisel HTTP tunnel (server and client are the same binary, v1.12.0)',
    install: 'Run `' + SETUP + '` to install into `$DSH_HOME/redteam/toolkit/chisel/chisel`; '
      + 'or fetch `chisel_<version>_linux_amd64.gz` from the jpillora/chisel GitHub releases, `gunzip` it and `chmod +x`',
  },
  frp: FRP_FIX,
  frpc: FRP_FIX,
  frps: FRP_FIX,
  subfinder: {
    what: 'Passive subdomain enumeration (ProjectDiscovery, v2.16.0, multi-source aggregation)',
    install: 'Run `' + SETUP + '` to install into `$DSH_HOME/redteam/toolkit/subfinder/subfinder`; '
      + 'or fetch `subfinder_<version>_linux_amd64.zip` from the projectdiscovery/subfinder GitHub releases, unzip it into that directory and `chmod +x`',
  },
  dnsx: {
    what: 'Bulk DNS resolution / brute force / wildcard filtering (ProjectDiscovery, v1.3.1)',
    install: 'Run `' + SETUP + '` to install into `$DSH_HOME/redteam/toolkit/dnsx/dnsx`; '
      + 'or fetch `dnsx_<version>_linux_amd64.zip` from the projectdiscovery/dnsx GitHub releases, unzip it into that directory and `chmod +x`',
  },
  naabu: {
    what: 'High-speed port scanning (ProjectDiscovery, v2.6.1; SYN needs root, non-root adds `-scan-type c`)',
    install: 'Run `' + SETUP + '` to install into `$DSH_HOME/redteam/toolkit/naabu/naabu`; '
      + 'or fetch `naabu_<version>_linux_amd64.zip` from the projectdiscovery/naabu GitHub releases, unzip it into that directory and `chmod +x`',
  },
  httpx: {
    what: 'HTTP liveness/title/status-code/tech-stack probing (the ProjectDiscovery build, v1.12.0; `/usr/bin/httpx` is the CLI of the Python httpx library, not this)',
    install: 'Run `' + SETUP + '` to install into `$DSH_HOME/redteam/toolkit/httpx/httpx`; '
      + 'or fetch `httpx_<version>_linux_amd64.zip` from the projectdiscovery/httpx GitHub releases, unzip it into that directory and `chmod +x`; '
      + 'on the command line call it through the wrapper script `pd-httpx` (see the `pd-httpx` entry)',
  },
  ksubdomain: {
    what: 'Stateless subdomain brute force (knownsec ksubdomain v0.7, faster than dnsx brute force, needs root to send packets)',
    install: 'Run `' + SETUP + '` to install into `$DSH_HOME/redteam/toolkit/ksubdomain/ksubdomain`; '
      + 'or fetch the linux archive from the knownsec/ksubdomain GitHub releases, unzip it into that directory and `chmod +x`',
  },
  ligolo: LIGOLO_FIX,
  'ligolo-proxy': LIGOLO_FIX,
  'ligolo-agent': LIGOLO_FIX,
  gowitness: {
    what: 'Bulk web page screenshots as evidence (sensepost/gowitness)',
    install: 'Run `' + SETUP + '` to install into `$DSH_HOME/redteam/toolkit/gowitness/gowitness`; '
      + 'or fetch `gowitness-<version>-linux-amd64` from the sensepost/gowitness GitHub releases into that directory and `chmod +x` it — '
      + 'make sure the download is complete (a truncated binary is present with the right permissions yet produces zero output when run)',
  },
  oneforall: {
    what: 'OneForAll subdomain collection bundle (v0.4.5, source + `.venv`, slow but thorough)',
    install: 'Run `' + SETUP + '` to drop the source into `$DSH_HOME/redteam/toolkit/oneforall/OneForAll-0.4.5/` and build its `.venv` dependencies; '
      + 'failing to install it does not block the main path — `subfinder` + `ksubdomain` are a fine substitute',
  },
  vps: {
    what: 'VPS login (`REDTEAM_VPS_HOST` / `REDTEAM_VPS_KEY`) and the relay script `vps.sh`: the landing end for reverse shells, payload delivery and tunnel exits',
    install: 'Run `' + SETUP + '` and it walks you through writing the VPS address and private-key path; keep the key at `$DSH_HOME/redteam/toolkit/vps/id_rsa` with `chmod 600` (verify connectivity with '
      + '`ssh -i $DSH_HOME/redteam/toolkit/vps/id_rsa -o BatchMode=yes <user>@<ip> \'echo ok\'`); '
      + 'the script `$DSH_HOME/redteam/toolkit/vps/vps.sh` is not in the toolkit attachment: write it yourself as an executable script following the subcommands of the `vps-reverse-shell` skill (at least `serve <port>` and `exec`) and `chmod +x` it',
  },
  'nuclei-templates': {
    what: 'nuclei template library (13,000+ templates; `nuclei -t` and `redteam_poc_search` both rely on it)',
    install: 'Run `' + SETUP + '` and it installs into `~/.local/nuclei-templates`; you can also run `nuclei -update-templates` on its own (no more than once a week); '
      + 'fewer than 1000 templates means the download was incomplete — run it again and confirm with `nuclei -tl` that the library is intact',
  },

  /* ── referenced by skills, but not downloaded by setup.sh and not in the toolkit attachment ── */
  dirsearch: {
    what: 'Directory/file brute force (Python, v0.5.0, large wordlists, report friendly, ships its own runtime)',
    install: 'Not on the setup.sh download list: fetch the source archive from the maurosoria/dirsearch GitHub releases and put it in `$DSH_HOME/redteam/toolkit/dirsearch/` '
      + '(make sure `toolkit/dirsearch/dirsearch` is executable, `chmod +x`); `feroxbuster` / `ffuf` / `gobuster` can stand in temporarily',
  },
  behinder: {
    what: 'Behinder v4.1 client + encrypted shell templates (`toolkit/Behinder/server/*.jsp|php|aspx`, the mainstay for WebShell delivery)',
    install: 'setup.sh does not download it, and neither does ' + TOOLKIT_TARBALL + '. Get the client from the Behinder release page yourself and put it in `toolkit/Behinder/`; '
      + 'if you only need the shell templates, just keep the seven templates in `toolkit/Behinder/server/` (no GUI needed — `sed` can swap the key and generate one); it needs `java -jar`, so Java must be installed locally',
  },
  godzilla: {
    what: 'Godzilla v4.0.1 client (`godzilla.jar`, GUI generates fully encrypted JSP/PHP/ASPX payloads)',
    install: 'setup.sh does not download it, and neither does ' + TOOLKIT_TARBALL + '. Get `godzilla.jar` from the Godzilla release page yourself and put it in `toolkit/Godzilla/`; '
      + 'it needs Java (`apt install openjdk-17-jre`) and a graphical session (`DISPLAY=:10.0`) to start',
  },
  antsword: {
    what: 'AntSword (Loader + source directory; the first launch asks for the source directory `antSword-2.1.16`)',
    install: 'setup.sh does not download it, and neither does ' + TOOLKIT_TARBALL + '. Get the Loader and source directory from the official AntSword repository and put them in `toolkit/AntSword/` ('
      + '`toolkit/AntSword/AntSword-Loader-v4.0.3-linux-x64/AntSword` must be executable)',
  },
  netexec: {
    what: 'netexec (nxc) intranet lateral-movement / protocol enumeration tool (`toolkit/netexec/`; `apt install netexec` also works on Kali)',
    install: '`apt install netexec`; the local toolkit build lives in `$DSH_HOME/redteam/toolkit/netexec/`, '
      + 'so extract it from ' + TOOLKIT_TARBALL + ' when missing, or follow the official docs and `pipx install netexec`',
  },

  /* ── local scripts/binaries that skills mention and setup.sh does not handle ── */
  'pd-httpx': {
    what: 'Wrapper script for ProjectDiscovery httpx (`~/.local/bin/pd-httpx`) — avoids a name clash with the CLI of the Python httpx library',
    install: 'First run `' + SETUP + '` to install `$DSH_HOME/redteam/toolkit/httpx/httpx`, then recreate the wrapper and make it executable: '
      + '`printf \'#!/usr/bin/env bash\\nexec "\${DSH_HOME:-$HOME/.dsh}/redteam/toolkit/httpx/httpx" "$@"\\n\' > ~/.local/bin/pd-httpx && chmod +x ~/.local/bin/pd-httpx`',
  },
  'kimi-chrome': {
    what: 'Launcher script for a browser the Kimi WebBridge extension can drive (`~/.local/bin/kimi-chrome`)',
    install: 'Install a browser first: `apt install google-chrome-stable` (or `apt install chromium`); then create `~/.local/bin/kimi-chrome`: '
      + 'by default `exec /usr/bin/google-chrome --no-first-run --no-default-browser-check "$@"`, switch to `/usr/bin/chromium` when `KIMI_BROWSER=chromium`, '
      + 'start it with a `systemctl start kimi-webbridge` as a backstop for the daemon, and finally `chmod +x ~/.local/bin/kimi-chrome`',
  },
  'kimi-webbridge': {
    what: 'Kimi WebBridge local daemon (systemd service `kimi-webbridge`, listening on `127.0.0.1:10086`; skills use it to drive a real browser)',
    install: 'The daemon lives at `~/.kimi-webbridge/bin/kimi-webbridge` and is managed by `/etc/systemd/system/kimi-webbridge.service`: '
      + 'after reinstalling run `sudo systemctl enable --now kimi-webbridge`, then confirm `"running": true` with `~/.kimi-webbridge/bin/kimi-webbridge status`; '
      + 'the browser extension is installed automatically from the Chrome Web Store by enterprise policy (ID `fldmhceldgbpfpkbgopacenieobmligc`) — on Chrome 137+ do not load it unpacked',
  },
  chromium: {
    what: 'Chromium browser (the zero-dependency way to dump rendered DOM / take screenshots / generate PDFs headlessly, `/usr/bin/chromium`)',
    install: '`apt install chromium` (`google-chrome-stable` works too); usage: `/usr/bin/chromium --headless=new --no-sandbox --dump-dom <url>`, '
      + 'add `--screenshot=runs/shot.png` for a screenshot',
  },
  'playwright-cli': {
    what: 'Playwright CLI (browser automation when you need clicks/waits/multiple tabs, `npx --yes @playwright/cli@latest`)',
    install: '`npx --yes @playwright/cli@latest`; when the browser is missing run `npx playwright install chromium`; '
      + 'always pass `--browser chromium` when calling it (the default chrome channel fails with `Chromium distribution \'chrome\' is not found`)',
  },

  /* ── system tools (setup.sh only checks them; install the missing ones with apt) ── */
  nmap: {
    what: 'Port/service/script scanning (ships with Kali, the workhorse for active scanning)',
    install: '`apt install nmap`; SYN scanning (`-sS`) needs `sudo`, use `-sT` without it',
  },
  masscan: {
    what: 'Ultra-fast port scanning (carpet a large address range; very noisy)',
    install: '`apt install masscan`; sending packets needs root, so always bound `--rate` and the authorized range first',
  },
  nuclei: {
    what: 'Template-driven vulnerability scanning (the workhorse for Nday/1day detection; locally at `/usr/bin/nuclei`)',
    install: '`apt install nuclei`; then top up the template library too: `nuclei -update-templates` (templates live in `~/.local/nuclei-templates`)',
  },
  sqlmap: {
    what: 'SQL injection detection and exploitation',
    install: '`apt install sqlmap`',
  },
  ffuf: {
    what: 'Web fuzz / directory brute force (fastest and most flexible; multiple wordlists, vhost, parameter fuzzing)',
    install: '`apt install ffuf`',
  },
  feroxbuster: {
    what: 'Recursive directory brute force (Rust, follows directory depth automatically; first choice for directory brute force)',
    install: '`apt install feroxbuster`',
  },
  gobuster: {
    what: 'Lightweight directory/DNS/vhost brute force (dir/dns/vhost modes)',
    install: '`apt install gobuster`',
  },
  hydra: {
    what: 'Online weak-password brute force (50+ protocols: SSH/FTP/RDP/SMB/MySQL/MSSQL/Web forms)',
    install: '`apt install hydra`',
  },
  john: {
    what: 'John the Ripper offline hash cracking (CPU route, good for small wordlists and rules)',
    install: '`apt install john`; if wordlists are missing run `apt install wordlists` then `gunzip /usr/share/wordlists/rockyou.txt.gz`',
  },
  hashcat: {
    what: 'hashcat offline hash/password cracking (GPU first; very slow on CPU)',
    install: '`apt install hashcat`; start with `hashcat --identify hashes.txt` to confirm the mode number (e.g. NTLM `-m 1000`, Kerberoast `-m 13100`)',
  },
  wpscan: {
    what: 'WordPress vulnerability and user enumeration scanning',
    install: '`apt install wpscan`; when the vulnerability database is needed, follow the prompt and run `wpscan --update`',
  },
  nikto: {
    what: 'Web server configuration and known-issue scanning',
    install: '`apt install nikto`',
  },
  whatweb: {
    what: 'Web fingerprinting (CMS/framework/middleware/version)',
    install: '`apt install whatweb`',
  },
  amass: {
    what: 'Subdomain enumeration and asset mapping (OWASP Amass)',
    install: '`apt install amass`; passive mode `amass enum -passive -d <domain>`',
  },
  theharvester: {
    what: 'Public-source email/subdomain/host collection (theHarvester)',
    install: '`apt install theharvester`',
  },
  msfconsole: {
    what: 'Metasploit framework (`exploit/multi/handler` to catch reverse shells, `web_delivery` to deliver payloads)',
    install: '`apt install metasploit-framework` (provides `msfconsole`); run `msfdb init` on first use',
  },
  searchsploit: {
    what: 'Local Exploit-DB search (find public POCs by component/version)',
    install: '`apt install exploitdb` (provides `searchsploit`); update the database with `searchsploit -u`',
  },
  proxychains4: {
    what: 'Proxy the TCP traffic of a single command into the intranet (used together with a socks5 tunnel)',
    install: '`apt install proxychains4`; only ever point `-f` at a temporary config under `runs/` (e.g. `proxychains4 -f runs/proxychains-1080.conf ...`) — never edit `/etc/proxychains4.conf`',
  },
  socat: {
    what: 'Full-TTY reverse shell listener / port forwarding (steadier than nc, gives you a PTY)',
    install: '`apt install socat`',
  },
  nc: {
    what: 'netcat: reverse shell listener and connectivity testing (`nc -lvnp <port>`)',
    install: '`apt install netcat-traditional` (provides `nc`; the Debian `netcat-openbsd` package works too)',
  },
  tmux: {
    what: 'Session persistence: listeners and tunnels must run inside tmux, otherwise an SSH disconnect loses them',
    install: '`apt install tmux`; usage: `tmux new -s handler`, `tmux a -t handler`',
  },
  impacket: {
    what: 'Impacket protocol suite (PtH/PsExec/WMI/DCOM/Kerberos/credential dumping; Kali ships 61 `impacket-*` commands)',
    install: '`apt install python3-impacket`; common commands `impacket-wmiexec` / `impacket-psexec` / `impacket-secretsdump` / `impacket-GetNPUsers`',
  },
  enum4linux: {
    what: 'SMB/domain environment enumeration (users, shares, groups, password policy)',
    install: '`apt install enum4linux` (newer releases also ship `enum4linux-ng`)',
  },
  'redis-cli': {
    what: 'Redis client (read-only probing of unauthorized Redis, and webshell writing)',
    install: '`apt install redis-tools` (provides `redis-cli`)',
  },
  mysql: {
    what: 'MySQL/MariaDB client (connect to unauthorized / weak-password MySQL and pull data)',
    install: '`apt install default-mysql-client` (`mariadb-client` on Kali)',
  },
}

/* ── per-skill fixes ───────────────────────────────────────────────────────── */

export const SKILL_FIXES = {
  'active-scan': 'Install the scanners: `apt install nmap masscan`; if `toolkit/naabu/naabu` is missing run `' + SETUP + '`.'
    + 'Without root, add `-scan-type c` to naabu; SYN scans with nmap/masscan require `sudo`; confirm the target is inside the authorized scope before scanning.',

  'asset-correlation': 'A pure store/relink skill — it depends on no external tool and reads no environment variables; when it is unavailable it is usually a missing skill file or an old plugin version — '
    + 'reinstall the redteam plugin, restart `dsh web`, then confirm the `redteam_asset_link` tool is available.',

  'browser-automation': 'Install a browser: `apt install chromium` (or `google-chrome-stable`); for the playwright route also run `npx playwright install chromium`.'
    + 'Always pass `--browser chromium` when calling it (the default chrome channel fails with `Chromium distribution \'chrome\' is not found`).',

  'chisel-tunnel': 'Fetch the binary `toolkit/chisel/chisel`: run `' + SETUP + '`.\n'
    + 'Both tunnel ends need the VPS: make sure `$DSH_HOME/.env` has `REDTEAM_VPS_HOST` / `REDTEAM_VPS_USER` / `REDTEAM_VPS_KEY`, '
    + 'and run `set -a; . "$DSH_HOME/.env"; set +a` before the command; `.env` changes require restarting `dsh web`, and remember to open the tunnel port in the security group.',

  'cn-proxy-pool': 'Depends only on `curl` / `python3` (`apt install curl` when missing); unavailability usually means a missing skill file — reinstall the plugin and restart `dsh web`.'
    + 'Specify a proxy per command only, with `-proxy` / `-x` / `--proxy`; never touch the machine-wide system proxy or `/etc/proxychains4.conf`.',

  'credential-attack': '`apt install hydra hashcat john`; for wordlists run `sudo apt install wordlists` then `gunzip /usr/share/wordlists/rockyou.txt.gz`.'
    + '`hashcat` is very slow without a local GPU, so prefer small wordlists plus rules (`-r /usr/share/hashcat/rules/best64.rule`).',

  'dir-bruteforce': '`apt install feroxbuster ffuf gobuster`; `toolkit/dirsearch/dirsearch` is not on the setup.sh download list — '
    + 'fetch the source from the maurosoria/dirsearch GitHub releases into `$DSH_HOME/redteam/toolkit/dirsearch/` and make sure it is executable.',

  'fofa-recon': 'Configure `FOFA_KEY`: sign in at <https://fofa.info> → personal centre → API Key.\n'
    + 'Write it into `$DSH_HOME/.env` (`FOFA_KEY=your key`, `chmod 600`) or `export FOFA_KEY=…` temporarily, then restart `dsh web` for it to take effect in this process; '
    + 'self-test with `curl -s "https://fofa.info/api/v1/info/my?key=$FOFA_KEY"`, which must return `"error":false`.\n'
    + 'The user can also run `' + SETUP + '` (the script writes it and validates it on the spot).',

  'frp-tunnel': 'Fetch `toolkit/frp/frps` and `toolkit/frp/frpc`: run `' + SETUP + '` (it extracts both binaries at once).\n'
    + 'The VPS side needs `REDTEAM_VPS_HOST` / `REDTEAM_VPS_KEY` (`$DSH_HOME/.env`); run `set -a; . "$DSH_HOME/.env"; set +a` before the command, '
    + 'restart `dsh web` after the change, and open the frps listening port in the cloud security group.',

  'fscan-intranet': 'Fetch `toolkit/fscan/fscan`: run `' + SETUP + '`; if only `fscan.zip` arrived, extract `fscan` by hand and `chmod +x` it.\n'
    + 'The `<YOUR_VPS_IP>` in the skill body is a placeholder: write `REDTEAM_VPS_HOST=<real IP>` in `$DSH_HOME/.env` and restart `dsh web`, '
    + 'or edit `$DSH_HOME/skills/fscan-intranet.md` directly and replace `<YOUR_VPS_IP>` with the real address (payload service: `vps.sh serve 9100` on the VPS).',

  'gogo-intranet': 'setup.sh does not download `gogo` automatically: fetch the binary for your platform from the chainreactors/gogo GitHub releases, '
    + 'put it at `$DSH_HOME/redteam/toolkit/gogo/gogo` (Windows/arm64 variants in the same directory) and `chmod +x` it.\n'
    + 'Fill the `<YOUR_VPS_IP>` placeholder the way `fscan-intranet` does: set `REDTEAM_VPS_HOST` in `.env` and restart `dsh web`, '
    + 'or edit `$DSH_HOME/skills/gogo-intranet.md` and replace the placeholder directly.',

  'kimi-webbridge': 'Two things — browser extension and launcher: the extension is installed automatically from the Chrome Web Store by enterprise policy (ID `fldmhceldgbpfpkbgopacenieobmligc`), '
    + 'and on Chrome 137+ do not use `--load-extension` any more; without Chrome/Chromium run `apt install chromium` or install `google-chrome-stable` first.\n'
    + 'Create the launcher `~/.local/bin/kimi-chrome` (starts `/usr/bin/google-chrome` by default, switches to Chromium with `KIMI_BROWSER=chromium`) and `chmod +x` it; '
    + 'start the daemon with `sudo systemctl enable --now kimi-webbridge`.\n'
    + 'When `extension_connected` is `false` in `curl -s http://127.0.0.1:10086/status`, open the browser (`kimi-chrome`) first and check again.',

  'lateral-movement': '`apt install python3-impacket enum4linux smbclient` (Kali ships 61 `/usr/bin/impacket-*`); for offline cracking `apt install hashcat`.'
    + 'Every command against an intranet target must go through the tunnel: `proxychains4 -f runs/proxychains-<port>.conf ...`; never change the system `proxychains` configuration.',

  'nuclei-scan': '`apt install nuclei`; if the template library `~/.local/nuclei-templates` is missing run `nuclei -update-templates` (running `' + SETUP + '` installs it too).'
    + 'After an update, confirm with `nuclei -tl` that the library is intact; fewer than 1000 templates means the download was incomplete.',

  'passive-recon': 'Depends only on `curl` / `dig` / `jq`: `apt install curl dnsutils jq`; this skill needs no API key at all.'
    + 'Unavailability usually means a missing skill file or an old plugin version — reinstall the plugin and restart `dsh web`.',

  'recon-pipeline': 'Top up the whole toolkit in one go: run `' + SETUP + '` (subfinder / dnsx / naabu / httpx / ksubdomain are all inside).\n'
    + '`~/.local/bin/pd-httpx` is the wrapper pointing at `toolkit/httpx/httpx`; rebuild it per `TOOL_FIXES["pd-httpx"]` when missing; '
    + 'OneForAll failing to install does not block the main path — subfinder + ksubdomain are a fine substitute.',

  'redteam-setup': 'The environment script lives at `$DSH_HOME/redteam/setup.sh`; if that file is absent this is the npm build — download '
    + '`dsh-redteam-mode-<version>-toolkit.tar.gz` from the project GitHub Release and have the user follow the README steps inside it.\n'
    + 'After configuring `FOFA_KEY` and the VPS, restart `dsh web` and write the completion marker: `mkdir -p "$DSH_HOME/redteam" && date -Is > "$DSH_HOME/redteam/.setup-complete"`, then run `redteam_preflight` once more to double-check.',

  'shell-handler': 'Local listener tools: `apt install netcat-traditional socat tmux` (for the MSF route add `apt install metasploit-framework`).\n'
    + 'VPS variables come from `$DSH_HOME/.env`: run `set -a; . "$DSH_HOME/.env"; set +a` before the command; if `REDTEAM_VPS_HOST` is missing run `' + SETUP + '` to add it, '
    + 'and `.env` changes require restarting `dsh web`. Always keep listeners inside tmux so an SSH disconnect does not take the session with it.',

  'suo5-tunnel': 'Fetch `toolkit/suo5/suo5-linux-amd64`: run `' + SETUP + '` (or take the same-named binary from the zema1/suo5 GitHub releases) and `chmod +x` it.\n'
    + 'The tunnel exit/relay depends on the VPS: set `REDTEAM_VPS_HOST` / `REDTEAM_VPS_KEY` in `$DSH_HOME/.env` and restart `dsh web`; '
    + 'the WebShell at the tunnel entry must be a Behinder/Godzilla shell (see the `webshell-toolkit` skill), otherwise the user cannot reuse it.',

  'unauth-exploit': 'Install the clients: `apt install redis-tools default-mysql-client python3-impacket` (use `impacket-mssqlclient` for MSSQL).\n'
    + 'Intranet targets need a tunnel: `apt install proxychains4` and then `-f runs/proxychains-<port>.conf`, or build the socks5 with the `suo5-tunnel` skill first; '
    + 'when `REDTEAM_VPS_HOST` is unset, steps that depend on the VPS are judged unavailable.',

  'vps-reverse-shell': 'Fill in the VPS: run `' + SETUP + '` and it walks you through `REDTEAM_VPS_HOST` (`user@host`) and `REDTEAM_VPS_KEY` (private-key path, default `$DSH_HOME/redteam/toolkit/vps/id_rsa`).\n'
    + 'You can also write `$DSH_HOME/.env` by hand and restart `dsh web`, or edit `$DSH_HOME/skills/vps-reverse-shell.md` directly and replace `<YOUR_VPS_IP>` / `<VPS hostname>` with the real address.\n'
    + 'The key must be `chmod 600`; verify connectivity with `ssh -i $DSH_HOME/redteam/toolkit/vps/id_rsa -o BatchMode=yes <user>@<ip> \'echo ok\'`; open 22 and 9000-9999 in the security group.',

  'web-fingerprint': 'Rebuild `~/.local/bin/pd-httpx` per `TOOL_FIXES["pd-httpx"]` when it is missing (it execs `toolkit/httpx/httpx`); '
    + 'if `nuclei` is missing run `apt install nuclei`, and top up the technology-detection template library with `nuclei -update-templates`.',

  'webshell-toolkit': '`toolkit/Behinder`, `toolkit/Godzilla` and `toolkit/AntSword` are not in setup.sh, nor in ' + TOOLKIT_TARBALL + ': '
    + 'get them from their own release pages and put them in the matching directories.\n'
    + 'The GUI needs Java and a graphical session: confirm with `java -version` (`apt install openjdk-17-jre` when missing) and `DISPLAY=:10.0`; '
    + 'without a GUI, use `sed` to swap the key and generate a Behinder shell directly (templates in `toolkit/Behinder/server/`).',
}

/* ── internal helpers ─────────────────────────────────────────────────────── */

/** Common extensions (`fscan_windows_x64.exe`, `vps.sh`, `godzilla.jar` …). */
const EXT_RE = /\.(exe|zip|tar\.gz|tgz|gz|bz2|xz|jar|sh|py|bin|txt|md|json)$/i
/** Platform suffix (`_windows_x64`, `-linux-amd64`, `_darwin_arm64` …). */
const PLATFORM_RE = /[-_](windows|win32|win64|win|linux|darwin|macos|osx|freebsd)[-_][a-z0-9_.]+$/
/** Architecture suffix (bare `_amd64` / `-arm64`). */
const ARCH_RE = /[-_](amd64|x86_64|x64|arm64|aarch64|arm|386|i386|i686|mips[a-z0-9]*)$/

/**
 * Strip a binary/directory name down to a tool name: drop the extension, drop the platform and architecture
 * suffixes, lowercase it. When nothing ASCII-alphabetic is left (e.g. `inventory.md`, pure symbols) return
 * null — that is not a tool name.
 */
function cleanToolName(raw) {
  let out = String(raw == null ? '' : raw).trim()
  if (out === '') return null
  out = out.replace(EXT_RE, '')
  let prev = ''
  while (out !== '' && out !== prev) {
    prev = out
    out = out.replace(PLATFORM_RE, '').replace(ARCH_RE, '')
  }
  out = out.toLowerCase()
  return /[a-z]/.test(out) ? out : null
}

/**
 * Extract a tool name from a path (returns `null` when impossible).
 *   · `…/redteam/toolkit/<tool>/…` → the first directory segment after `toolkit/` (`suo5-linux-amd64` → `suo5`)
 *   · `~/.local/bin/xxx`, `/usr/bin/xxx`, `~/.local/xxx` → the file name
 *   · a bare name (`fscan_windows_x64.exe`, `gogo_linux_arm64`) → the name after dropping the platform suffix
 *   · other paths (`/usr/share/wordlists/rockyou.txt`, `skills/x.md`) → `null`
 */
export function toolNameOfPath(p) {
  if (typeof p !== 'string') return null
  // i18n: escaped host-language matcher (behavior unchanged)
  const s = p.trim()
    .replace(/^["'`]+|["'`]+$/g, '')
    .replace(/[\uff0c\u3002\uff1b\u3001\uff1a,;:)\]}>\uff09\u3011]+$/, '')
    .replace(/\\/g, '/')
  if (s === '') return null
  let candidate = null
  const at = s.lastIndexOf('toolkit/')
  if (at !== -1) {
    candidate = s.slice(at + 'toolkit/'.length).split('/').filter((seg) => seg !== '')[0] || null
  } else if (/\/bin\//.test(s) || /(^|\/)\.local\//.test(s)) {
    const segs = s.split('/').filter((seg) => seg !== '')
    candidate = segs.length > 0 ? segs[segs.length - 1] : null
  } else if (!s.includes('/')) {
    candidate = s
  }
  return candidate === null ? null : cleanToolName(candidate)
}

/** Alias normalisation: commands like `impacket-wmiexec` collapse onto the `impacket` entry. */
function canonicalTool(name) {
  const n = String(name || '')
  if (n.startsWith('impacket-')) return 'impacket'
  if (n.startsWith('enum4linux-')) return 'enum4linux'
  return n
}

/** How to obtain an environment variable (when unsure, do not invent — just have the user supply the value). */
const ENV_HINTS = {
  FOFA_KEY: 'sign in at <https://fofa.info> → personal centre → API Key; a self-test `curl -s "https://fofa.info/api/v1/info/my?key=$FOFA_KEY"` returning `"error":false` means it is valid',
  REDTEAM_VPS_HOST: 'the VPS login address `user@host` (e.g. `export REDTEAM_VPS_HOST=ubuntu@203.0.113.10`)',
  REDTEAM_VPS_USER: 'the VPS login user (default `ubuntu`)',
  REDTEAM_VPS_KEY: 'the VPS private-key path (default `$DSH_HOME/redteam/toolkit/vps/id_rsa`, permissions must be `chmod 600`)',
}

function asArray(v) {
  if (Array.isArray(v)) return v.filter((x) => typeof x === 'string' && x.trim() !== '')
  if (typeof v === 'string' && v.trim() !== '') return [v]
  return []
}

/**
 * Turn a `skill-availability.js` verdict into one repair suggestion.
 *
 * @param issue - `{ kind, skill, paths?, env?, placeholder? }`,
 *   `kind` ∈ `'file-missing' | 'content-missing' | 'env-missing' | 'path-missing' | 'placeholder' | 'shadowed'`.
 *   Extra fields beyond the `problems` returned by `checkSkill()` are accepted too; field types are loose (string or array both work).
 * @returns one suggestion (no line breaks; commands are all inside backticks). Falls back to `SKILL_FIXES[skill]` when unsure, then to the generic advice.
 */
export function fixesForIssue(issue) {
  const it = issue && typeof issue === 'object' ? issue : {}
  const kind = typeof it.kind === 'string' ? it.kind : ''
  const skill = typeof it.skill === 'string' ? it.skill : ''
  const skillName = skill === '' ? '<skill name>' : skill
  const skillHint = skill !== '' && Object.prototype.hasOwnProperty.call(SKILL_FIXES, skill) ? SKILL_FIXES[skill] : ''
  const parts = []

  if (kind === 'path-missing') {
    const tools = []
    const seen = new Set()
    for (const p of asArray(it.paths)) {
      const name = toolNameOfPath(p)
      if (name === null) continue
      const canon = canonicalTool(name)
      if (seen.has(canon)) continue          // list each tool only once
      seen.add(canon)
      tools.push({ name, canon, path: p })
    }
    if (tools.length > 0) {
      const items = tools.map(({ name, canon, path }) => {
        const fix = Object.prototype.hasOwnProperty.call(TOOL_FIXES, canon) ? TOOL_FIXES[canon] : null
        if (fix === null) {
          return '`' + name + '` (' + path + '): this tool is not installed locally; run `' + SETUP + '` to add it; '
            + 'if it is still missing, fetch the binary for the matching platform from the tool release page into this path and `chmod +x` it'
        }
        return '`' + name + '` (' + path + '): ' + fix.what + '. Fix: ' + fix.install
      })
      parts.push('Missing ' + tools.length + ' tools; fix them one by one: ' + items.join('; '))
      parts.push('When unsure, run `' + SETUP + '` once for everything (idempotent: missing pieces are downloaded, corrupt ones deleted and re-fetched), then run the check again.')
    }
  } else if (kind === 'env-missing') {
    const names = asArray(it.env)
    if (names.length > 0) {
      const items = names.map((n) => {
        const hint = Object.prototype.hasOwnProperty.call(ENV_HINTS, n) ? ENV_HINTS[n] : 'you supply the value yourself'
        return '`' + n + '`: `export ' + n + '=<value>` (' + hint + ')'
      })
      parts.push('Missing environment variables: ' + items.join('; ') + '.')
      parts.push('Persistence: write them into `$DSH_HOME/.env` (one `NAME=value` per line, `chmod 600` recommended); the current process only picks them up after `dsh web` restarts; '
        + 'or have the user run `' + SETUP + '` (the script guides you through `FOFA_KEY` and the VPS variables and validates them on the spot).')
    }
  } else if (kind === 'placeholder') {
    const ph = typeof it.placeholder === 'string' && it.placeholder.trim() !== '' ? it.placeholder.trim() : 'external infrastructure address'
    parts.push('`' + ph + '` in the skill body is still a placeholder (which means this environment has no VPS configured yet).')
    parts.push('How to fill it: run `' + SETUP + '` and it walks you through `REDTEAM_VPS_HOST` (`user@host`) and `REDTEAM_VPS_KEY` (private-key path, default `$DSH_HOME/redteam/toolkit/vps/id_rsa`); '
      + 'you can also write `$DSH_HOME/.env` by hand and restart `dsh web`, or edit `$DSH_HOME/skills/' + skillName + '.md` directly and replace the placeholder with the real address (remember `chmod 600` on the key).')
  } else if (kind === 'shadowed') {
    parts.push('The skill is shadowed by a same-named version: `' + skillName + '` also exists in another skill root (with a fuller configuration), '
      + 'but the current skill-root order loads the incomplete copy listed earlier.')
    parts.push('Fix: move the configured skill root to the front of the skill-root order (reorder in the plugin/skill directory settings), restart `dsh web` and run the check again; '
      + 'if the other copy is not needed, delete it or rename it so it cannot shadow anything again.')
  } else if (kind === 'file-stale') {
    parts.push('The file path recorded by the skill does not exist on this machine (the skill body still loads, so it stays usable): such paths are absolute paths resolved on some other machine last time and necessarily point nowhere after a move.')
    parts.push('Fix: restart `dsh web` once (plugin startup syncs the bundled skills to the local `$DSH_HOME/redteam/skills`); '
      + 'if the local `DSH_HOME` differs from the directory the host actually uses (disk swap / non-default install location), point `DSH_HOME` at the real one and restart.')
  } else if (kind === 'file-missing') {
    parts.push('The skill file does not exist: reinstall the redteam plugin (or mount the skill directory back into a skill root) to restore the skill files, then restart `dsh web` and run the check again.')
    parts.push('If you placed the skill yourself, make sure the file is under a skill root and the file name matches the skill name (`<skill name>.md`).')
  } else if (kind === 'content-missing') {
    parts.push('The skill body cannot be read (metadata only, so availability cannot be judged): reinstall the redteam plugin to restore the skill files; '
      + 'for a remote skill source, confirm the source is reachable, fetch it again, then restart `dsh web`.')
    parts.push('To confirm usability right now, have the agent load `' + skillName + '` once with the `skill` tool.')
  }

  if (parts.length === 0) parts.push(skillHint !== '' ? skillHint : GENERIC_FIX)
  return parts.join(' ')
}
