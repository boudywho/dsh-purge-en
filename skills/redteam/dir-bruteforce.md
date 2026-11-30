---
name: dir-bruteforce
description: "Directory and file brute force: admin panels, backup files, configuration leaks, source code and VCS exposure (ffuf/feroxbuster/dirsearch/gobuster)"
whenToUse: Web liveness is confirmed but the fingerprint gives no direct Nday lead; you need to find admin panels, backups, configs, source code, upload points and other hidden paths
role: vuln-scan
enabled: true
---

# Directory and file brute force (the workhorse for finding entry points)

**In real engagements most entry points are not opened by a CVE but swept up by directory brute force**: admin panels `/admin`, backups `www.zip`, configs `.env`,
source `.git/`, API docs `swagger-ui.html`, upload points, debug pages, actuator/druid consoles.
This skill covers the four tools already in place locally, **do not use only one** — their wordlists and decision logic differ and complement each other.

## Local tools

| Tool | Path | Version | Characteristics |
| --- | --- | --- | --- |
| **feroxbuster** | `/usr/bin/feroxbuster` | 2.13.1 | Rust, best recursive brute force, follows directory levels automatically, **first choice** |
| **ffuf** | `/usr/bin/ffuf` | 2.1.0-dev | Fastest, most flexible, supports multiple wordlists/vhost/parameter fuzzing |
| **dirsearch** | `$DSH_HOME/redteam/toolkit/dirsearch/dirsearch` | v0.5.0 | Python. `setup.sh` does not download it, place it at that path yourself |
| **gobuster** | `/usr/bin/gobuster` | — | Lightweight and stable, three modes dir/dns/vhost |

## 1. feroxbuster (first choice: recursion + automatic filtering)

```bash
feroxbuster -u https://target.example.com \
  -w /usr/share/seclists/Discovery/Web-Content/raft-large-directories.txt \
  -x php,asp,aspx,jsp,html,js,zip,tar.gz,bak,sql,txt,xml,json,config \
  -d 3 -t 30 --rate-limit 80 --timeout 10 \
  --filter-status 404 --filter-size 0 \
  -o runs/ferox-target.txt --json -o runs/ferox-target.json
```

Key points: do not set `-d 3` (recursion depth) too high; give the server room to breathe with `--rate-limit`; the `-x` suffix list must include **backup and configuration** types.

## 2. ffuf (fastest, multi-wordlist / vhost / parameters)

```bash
# Directories and files (two rounds: directories first, then add suffixes on the directories that hit)
ffuf -u https://target/FUZZ -w /usr/share/seclists/Discovery/Web-Content/raft-medium-directories.txt \
  -mc 200,204,301,302,307,401,403,500 -fc 404 -t 40 -rate 80 -timeout 10 \
  -o runs/ffuf-dir.json -of json

# Sensitive files (backups/configs/source/keys)
ffuf -u https://target/FUZZ -w /usr/share/seclists/Discovery/Web-Content/quickhits.txt \
  -mc all -fc 404 -t 40 -o runs/ffuf-quick.json -of json

# vhost discovery (several sites on one IP; edge assets often come out of here)
ffuf -u https://target/ -H "Host: FUZZ.example.com" \
  -w /usr/share/seclists/Discovery/DNS/subdomains-top1million-20000.txt \
  -fs 0 -mc all -t 50 -o runs/ffuf-vhost.json -of json
```

## 3. dirsearch (big wordlists, good for filling gaps)

```bash
$DSH_HOME/redteam/toolkit/dirsearch/dirsearch \
  -u https://target.example.com -e php,asp,aspx,jsp,zip,bak,txt,sql,json \
  --random-agent -t 30 --delay 0.1 --exclude-status 404 \
  -r -R 3 --format json -o runs/dirsearch-target.json
```

## 4. gobuster (lightweight fallback)

```bash
gobuster dir -u https://target -w /usr/share/seclists/Discovery/Web-Content/common.txt \
  -x php,asp,aspx,jsp,zip,bak -t 30 -k -o runs/gobuster-target.txt
```

## Wordlists (available locally, prefer these)

| Purpose | Path |
| --- | --- |
| Large directory wordlist | `/usr/share/seclists/Discovery/Web-Content/raft-large-directories.txt` |
| Medium directory wordlist | `/usr/share/seclists/Discovery/Web-Content/raft-medium-directories.txt` |
| Common files | `/usr/share/seclists/Discovery/Web-Content/common.txt` |
| Sensitive files (quickhits) | `/usr/share/seclists/Discovery/Web-Content/quickhits.txt` |
| Subdomains (for vhost) | `/usr/share/seclists/Discovery/DNS/subdomains-top1million-20000.txt` |

Wordlist directories: `/usr/share/seclists`, `/usr/share/wordlists`. **When a wordlist is missing**, build a small one from the
company terms already collected in `redteam_credential_list` (brand names, pinyin abbreviations) — a targeted wordlist often beats a generic large one.

## Key targets (once hit, follow through to the end)

| Hit | Next step |
| --- | --- |
| `/admin`, `/manage`, `/login`, admin paths | Hand over to the account/permission line: default/weak passwords (skill `credential-attack`) |
| `.git/`, `.svn/`, `.env`, `config.php.bak`, `www.zip`, `web.rar` | **Source and configuration leak**: pull it down and look for database connection strings, keys, hard-coded accounts → `redteam_credential_add` |
| `swagger-ui.html`, `/v2/api-docs`, `/openapi.json` | Extract the full endpoint inventory → unauthorized-access and IDOR testing (skill `unauth-exploit`) |
| `actuator`, `druid`, `/console`, `/jmx` | Unauthenticated consoles, often a straight path to RCE or the database |
| Upload points, import, backup restore, template/report designers | Hand to the exploitation role to chain into getshell |
| `.ssh/`, `id_rsa`, `*.pem`, `*.jks` | Private key leak → try logging in directly (`ssh -i`) |

## Noise reduction and self-preservation

1. **Filter soft-404s first**: request a random non-existent path, look at the returned status code and response length, and use that for `--filter-size` / `-fs`.
2. **Rate limiting**: start at `-rate 80` / `--delay 0.1` / `-t 30`; if a WAF blocks you (lots of 403/429) drop to 5–10 req/s first.
3. **Do not touch dangerous paths**: `/logout`, `/reboot`, `/shutdown`, `/delete*`, `/reset*` change state — do not brute-force them,
   and exclude them when they appear in a wordlist (they cause outages, and the drill scoring does not acknowledge them).
4. **Banned >3 times: abandon** the asset (`redteam_asset_test` status=abandoned + blocked=true) and move to the next one.
5. **Internal targets go through the tunnel**: feroxbuster `--proxy socks5://127.0.0.1:1080`, ffuf `-x socks5://127.0.0.1:1080`
   (skill `suo5-tunnel`).

## Output and recording (mandatory)

1. **A hidden path by itself is not a score item**, but **every path that yields something must be recorded**:
   - admin panel/upload point/API docs found → record in that asset's `redteam_asset_test` `surface` (appended), and hand to the next vulnerability discovery/exploitation action;
   - leaked source/config/keys/credentials → `redteam_credential_add` (`source=config-leak`, `tool` holding the path and command, `secret_value` in plaintext);
   - interfaces/consoles reachable without authorization → `redteam_vuln_add` directly (with `evidence` output) + `redteam_http_evidence_add`.
2. `redteam_chain_add` for every key action: `stage_code=internet` (or `internal`),
   with `tool` holding the verbatim command (e.g. `feroxbuster -u https://target -w raft-large-directories.txt -x php,zip,bak -d 3 --rate-limit 80`),
   and `result` a summary of hits (e.g. `hits: /admin/, /backup/www.zip, /.env`).
3. Write back `status`/`test`/`surface` with `redteam_asset_test` as soon as the run finishes — without the status written, the next person will definitely rescan it.
4. Wordlists and result files always go in `runs/` (the report must be reproducible).
