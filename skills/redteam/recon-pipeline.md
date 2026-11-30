---
name: recon-pipeline
description: "ProjectDiscovery reconnaissance pipeline: subfinder→dnsx→naabu→httpx→katana to lay out the domain asset surface in one pass"
whenToUse: In the reconnaissance phase, once you have a domain/company name, systematically expand subdomains→resolution→ports→live hosts→pages and endpoints
role: recon
enabled: true
---

# External reconnaissance pipeline (ProjectDiscovery)

Turning "a domain" into "a list of live assets with titles, tech stacks and ports" is the standard move of the reconnaissance phase.
The four tools have a **fixed order**: enumerate subdomains → resolve → probe ports → decide liveness → finally harvest pages and endpoints.

## Local tools

| Tool | Path | Version | Purpose |
| --- | --- | --- | --- |
| subfinder | `$DSH_HOME/redteam/toolkit/subfinder/subfinder` | v2.16.0 | Passive subdomain enumeration (multi-source aggregation) |
| dnsx | `$DSH_HOME/redteam/toolkit/dnsx/dnsx` | v1.3.1 | Batch resolution, DNS brute force, wildcard filtering |
| naabu | `$DSH_HOME/redteam/toolkit/naabu/naabu` | v2.6.1 | High-speed port scanning (SYN needs root, otherwise `-scan-type c`) |
| httpx | `$DSH_HOME/redteam/toolkit/httpx/httpx` (wrapper `~/.local/bin/pd-httpx`) | v1.12.0 | HTTP liveness/title/tech stack/status code |
| katana | ❌ not installed (use the `browser-automation` skill if you need to crawl) | — | Crawler for pages and endpoints |
| ksubdomain | `$DSH_HOME/redteam/toolkit/ksubdomain/ksubdomain` | v0.7 | Stateless subdomain brute force (faster than dnsx brute force) |
| OneForAll | `$DSH_HOME/redteam/toolkit/oneforall/OneForAll-0.4.5/` (source, needs `.venv`) | v0.4.5 | Subdomain collection all-in-one (big wordlists, slow but thorough) |

> ⚠️ **`/usr/bin/httpx` is the CLI of the Python httpx library, not ProjectDiscovery's** — you must use `pd-httpx` or the absolute path.

## The standard pipeline

```bash
mkdir -p runs
TK=$DSH_HOME/redteam/toolkit
D=example.com

# ① Subdomain enumeration (passive, multi-source)
$TK/subfinder/subfinder -d $D -all -silent -o runs/subfinder-$D.txt
# Addition: stateless brute force (when you have a wordlist)
# $TK/ksubdomain/ksubdomain -d $D -f /usr/share/seclists/Discovery/DNS/subdomains-top1million-20000.txt

# ② Wildcard filtering + resolution (dnsx strips wildcard noise; this step is critical)
cat runs/subfinder-$D.txt | $TK/dnsx/dnsx -silent -a -resp -o runs/dnsx-$D.txt
awk '{print $1}' runs/dnsx-$D.txt | sort -u > runs/alive-domains-$D.txt

# ③ Port scanning (top100 for a quick pass first, then all ports on the live hosts)
$TK/naabu/naabu -l runs/alive-domains-$D.txt -top-ports 100 -silent -o runs/naabu-$D.txt
# All ports (slow; only once you have confirmed it is in scope): -p - -rate 1000

# ④ HTTP liveness and fingerprinting (title/status code/tech stack/server)
$TK/httpx/httpx -l runs/alive-domains-$D.txt -ports 80,443,8080,8443,8000,8888,9000 \
  -title -status-code -tech-detect -web-server -follow-redirects -silent \
  -json -o runs/httpx-$D.jsonl

# ⑤ Consolidate into an asset list (the URL list feeds directory brute force / vulnerability scanning)
python3 - <<'PY'
import json
out=set()
for line in open('runs/httpx-'+'$D'+'.jsonl'):
    try: j=json.loads(line)
    except: continue
    if j.get('url'): out.add(j['url'])
open('runs/alive-urls.txt','w').write('\n'.join(sorted(out)))
print('live URLs:', len(out))
PY
```

## Single-command quick reference (when you do not want the full pipeline)

```bash
# Subdomains only
$TK/subfinder/subfinder -d example.com -all -silent

# Live URLs only (given a domain list)
pd-httpx -l domains.txt -silent -o alive.txt

# Ports only (single IP, all ports)
nmap -sS -p- --min-rate 1000 -T4 1.2.3.4 -oX runs/nmap-1.2.3.4.xml   # skill active-scan
$TK/naabu/naabu -host 1.2.3.4 -p - -rate 1000 -silent
```

## Division of labour with other skills

| Scenario | Use |
| --- | --- |
| Company name/domain → internet asset surface (including unregistered and same-entity assets) | **`fofa-recon`** (cyberspace mapping, finds the most) |
| Domain → subdomains → liveness → fingerprint | **This skill** (pipeline, standardized) |
| Without touching the target (purely passive) | `passive-recon` (crt.sh/dig/whois) |
| Large internal-network segment mapping | `gogo-intranet` (**do not use this skill against an internal network**) |
| SPA/JS-rendered pages, endpoint inventories | `browser-automation` / `kimi-webbridge` |
| Live-host ports/service versions | `active-scan` (nmap/masscan) |

**Recommended order**: `fofa-recon` to lay out the surface (get the full picture of a company's assets) → this skill runs the pipeline per domain (get liveness and fingerprints) → `active-scan` pins versions on the important IPs.

## Discipline

1. **Only test targets inside the authorized scope**: naabu all-ports and ksubdomain brute force are **active** behaviour; confirm scope before running them.
2. **Rate limiting**: start at `naabu -rate 1000`; `subfinder` without `-all` uses passive sources only and is quieter (and burns less quota).
3. **Wildcards**: `dnsx` filters them; if the results contain lots of random subdomains pointing at the same IP, the target has a wildcard record — switch to `-wd` or change the brute-force wordlist.
4. **API keys (optional enhancement)**: `subfinder` can be configured through `~/.config/subfinder/provider-config.yaml` to use
   sources such as Shodan/Censys/VirusTotal (**requires keys from the user**, see skill `redteam-setup`); it works with free sources too.

## Output and recording (mandatory)

1. **`redteam_asset_add` for each item**: `target` (domain/IP), `names` (domain), `ports` (with `url=host`, `title`, `product=server`),
   `provenance=passive` (the subfinder/dnsx stage) or `active` (naabu/httpx active probing), `tool` (the specific tool name).
2. **C segments are created automatically per /24** (handled by `redteam_asset_add`) → use `redteam_asset_link` to build
   `resolves` (domain→IP) and `contains` (segment→IP) relations and form a graph (skill `asset-correlation`).
3. `redteam_chain_add` per stage: `stage_code=recon`, `tool` holding the verbatim command, `result` a summary of counts
   (e.g. `subfinder 42 subdomains → dnsx 31 live → naabu 87 open ports → httpx 19 live sites`).
4. **Flag edge assets**: test/staging environments (test/dev/uat/pre/staging), legacy systems, non-standard ports,
   sites on the same C segment/IP but a different registered entity — write them into `note`; these are high-priority targets during asset mapping.
5. When you report to the commander, **give numbers**: subdomain count / live IP count / open port count / live site count / how many of them are high priority.
