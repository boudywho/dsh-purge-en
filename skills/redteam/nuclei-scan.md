---
name: nuclei-scan
description: "Template-driven vulnerability scanning with nuclei: 13,000+ templates covering CVEs/exposed surface/misconfigurations/default credentials; the mainstay for Nday and 1day detection"
whenToUse: After you have a live-asset list in the vulnerability-discovery phase, to run batch Nday/1day detection; or when a component version is known and you want to quickly confirm whether a ready-made template exists
role: vuln-scan
enabled: true
---

# nuclei (template-driven vulnerability detection)

`nuclei` is the **workhorse** of the vulnerability-discovery phase: one command covers CVEs, exposed surface, misconfigurations, default credentials and unauthorized access.
The local template library is already in place (paths below), **do not go online looking for POCs again**.

## Local binaries and templates

| Item | Value |
| --- | --- |
| Binary | `/usr/bin/nuclei` (v3.11.1) |
| Template library | `~/.local/nuclei-templates` (**13,742 templates**) |
| Template version | v10.4.9 (updated 2026-09-18) |
| Configuration | `~/.config/nuclei/config.yaml`, `.templates-config.json` |

Template breakdown (cite by category when writing reports): `http/` 11,364 (of which `http/cves` 4,320, `http/misconfiguration` 981,
`http/vulnerabilities` 961, `http/exposures` 707, `http/default-logins` 307), `cloud/` 663, `file/` 447,
`network/` 282, `dast/` 251.

**Updating templates**: `nuclei -update-templates` (no more than once a week; after updating run `-tl` first to confirm nothing broke).

## Basic usage

```bash
# 1) Quick check of a single target (see what would hit first, without actually firing)
nuclei -u https://target.example.com -severity critical,high,medium -rl 30 -c 15

# 2) Batch: a live-URL list exported from the asset library
nuclei -l runs/alive-urls.txt -severity critical,high -rl 50 -c 25 \
  -jsonl -o runs/nuclei-$(date +%m%d-%H%M).jsonl

# 3) Specific templates (known component version → precise strike, high hit rate, low noise)
nuclei -u http://target:8080 -t http/cves/2021/CVE-2021-44228.yaml
nuclei -u http://target -t http/exposures/ -t http/default-logins/

# 4) Batch by tags
nuclei -l runs/alive-urls.txt -tags seeyon,weaver,panel,exposure -rl 20

# 5) Only list the templates that would run (send nothing, assess coverage first)
nuclei -l runs/alive-urls.txt -tags cve -tl
```

## Key parameters (common in this scenario)

| Parameter | Effect | Recommendation |
| --- | --- | --- |
| `-rl` | Requests per second cap | 30–50 on the internet side; drop to 5 once a WAF is on you |
| `-c` | Concurrent templates | 15–25; too high will knock over a small site |
| `-severity` | Only run the given levels | Drills only care about `critical,high` (medium/low score nothing) |
| `-tags` / `-t` | Template filtering | Prefer when you have fingerprint clues; do not blast everything |
| `-jsonl -o` | Structured output | **Must land in `runs/`**, the report cites it |
| `-proxy` | Go through a proxy | Use `cn-proxy-pool` for noise reduction; **for internal targets go through the suo5 tunnel and add `-proxy socks5://127.0.0.1:1080`** |
| `-H` | Custom headers | Carry Cookie/Token to test post-login functionality |
| `-duc` | Disable the template update check | Saves time on batch runs |
| `-stats -si 30` | Progress output | Watch progress on long jobs |

## Working with the knowledge base (search before you strike; no duplicate work)

Before you start, run `redteam_poc_search` (by CVE / component / version / body signature) — it queries two layers at once: **the local POC knowledge base + the local nuclei template library**.
On a hit, use `redteam_poc_get` for the full text or just `nuclei -t <template>`; only when both layers miss do you search online, and hand-rolling comes last.

Verified, working new templates/EXPs go back into the knowledge base with `redteam_poc_add` (with `category` + `engagement` + `asset_target` + `verified` + `verified_note`, redacting this engagement's target details).

## Noise reduction and self-preservation (important)

1. **The default ignore list already excludes dangerous tags**: `~/.config/nuclei/.nuclei-ignore` ignores `dos`, `local`, `fuzz`, `bruteforce`, `txt-service` by default —
   **do not remove these ignores "to be more thorough"**; DoS templates will kill production systems and destroy the exercise outright.
2. **Probe before firing**: run a pass with `-severity critical,high` first; then go deep on the specific hits, do not fire everything at once.
3. **WAF/ban handling**: if blocked, first drop `-rl` to 5 and add `--delay 1s`, change the UA (`-H "User-Agent: ..."`),
   and if needed rotate the egress IP with the `cn-proxy-pool` skill; **once the same target has banned you >3 times in total, abandon it immediately** (`redteam_asset_test` status=abandoned + blocked=true) and move to the next target.
4. **Keep production systems off business peak hours**: run templates that act like scheduled/batch jobs (e.g. triggering a sync or a reindex) against test/staging assets first.

## Output and recording (mandatory)

Record as soon as the run finishes, **do not save it all for the end**:

1. Read `runs/nuclei-*.jsonl` and call `redteam_vuln_add` for each line:
   - `title` (template name + hit point), `severity`, `cve` (the template's `classification.cve-id`), `target` (**with port**),
     `evidence` (hit output/response signature/matched-at), `confidence=confirmed` (a nuclei hit is confirmed at the response level),
     `gained` (what you can get through it), `agent=vuln-scan`.
2. **Pair every confirmed vulnerability with one `redteam_http_evidence_add`**: request line + Host + key request headers + response summary (the template's `curl-command` field can be used directly).
3. `redteam_chain_add` for every key action: `stage_code=recon` or `internet`,
   with `tool` holding the **verbatim command** (e.g. `nuclei -l runs/alive-urls.txt -severity critical,high -rl 50 -jsonl -o runs/nuclei-0918.jsonl`),
   and `result` a summary of the output (e.g. `3 hits: CVE-2023-xxxx (critical)…`).
4. Right after testing an asset, write back with `redteam_asset_test`: `status` (testing/tested/no_surface/blocked), `test` (appended conclusion), `surface` (what is still testable).
5. **Only record surface that scores**: information leaks, version exposure, CORS/CSRF, SSL and response-header issues unrelated to scoring get **at most one exclusion line**, no deep dive, no repeat runs.

## Common pitfalls

| Symptom | Cause | Handling |
| --- | --- | --- |
| Nothing hits | The target is not HTTP, or the templates are ignored | Add `-tl` to see which templates actually ran; confirm the protocol `-t http/` vs `network/` |
| Lots of `could not resolve` | Dead links in the URL list | Filter for live hosts first with `pd-httpx`: `pd-httpx -l all.txt -o alive-urls.txt -silent` |
| A pile of low/info hits | severity not restricted | For drills add `-severity critical,high,medium` |
| The target went down | Concurrency too high / a dos template ran | Lower `-rl`/`-c`; confirm the ignore file was not modified |
| Internal targets unreachable | Not going through the tunnel | Add `-proxy socks5://127.0.0.1:<PORT>` (skill `suo5-tunnel`) |
