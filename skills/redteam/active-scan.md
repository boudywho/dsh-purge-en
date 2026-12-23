---
name: active-scan
description: "Active port and service scanning (nmap/masscan) in strict compliance with the authorized scope"
whenToUse: When you need to confirm asset liveness and open ports
role: recon
enabled: true
---

## Pre-flight checks
1. Confirm the target CIDR is inside the authorized scope.
2. Confirm the current time window allows active scanning.

## Commands
- Fast liveness: `nmap -sn <cidr>`
- All ports (rate-limited): `nmap -sS -p- --min-rate 1000 -T4 <target> -oX runs/nmap-full.xml`
- Service versions: `nmap -sV -sC -p <ports> <target> -oX runs/nmap-svc.xml`

## Tools prepared locally (absolute paths; prefer them, do not hand-roll)
| Purpose | Command |
| --- | --- |
| Port scanning | `nmap` / `masscan` / `~/.dsh/redteam/toolkit/naabu/naabu` (SYN needs root, otherwise add `-scan-type c`) |
| Comprehensive internal scanning | `~/.dsh/redteam/toolkit/fscan/fscan` (skill fscan-intranet) |
| Internal mapping/fingerprinting | `~/.dsh/redteam/toolkit/gogo/gogo` (skill gogo-intranet) |
| HTTP probing (ProjectDiscovery) | `~/.local/bin/pd-httpx` (**note: `/usr/bin/httpx` is the CLI of the Python httpx library, not this**) |
| Subdomains/resolution | `~/.dsh/redteam/toolkit/subfinder/subfinder`, `~/.dsh/redteam/toolkit/dnsx/dnsx` |
| POC scanning | `nuclei` (templates already in `~/.local/nuclei-templates`) |
| Directory brute force | `ffuf`, `~/.dsh/redteam/toolkit/dirsearch/dirsearch` |
| Tunnels | `~/.dsh/redteam/toolkit/suo5/suo5-linux-amd64`, `toolkit/chisel/chisel`, `toolkit/frp/{frpc,frps}` |
| Full inventory | `~/.dsh/redteam/toolkit/inventory.md`, `skill-tool-inventory.md` |

`setup.sh` does not download dirsearch. `inventory.md` is a documentation file; if it is missing that does not mean the scanners are not installed. Windows and ARM builds are not in the install script either.

## Recording requirements
provenance = `active`, tool = `nmap`/`masscan`, and record a scan_run.
