---
name: redteam-setup
description: "First-run onboarding: walk the user into providing FOFA_KEY and VPS login details, verify the channel works, and state the degraded-mode terms (the toolchain comes from the toolkit attachment on demand)"
whenToUse: The user's first time in Red Team mode; or redteam_preflight reports onboarding.incomplete / some skill is broken; or the user says "the environment is not set up" or "install the tools"
role: plan
enabled: true
---

# First-Run Onboarding (get the environment complete in one pass)

**Trigger conditions** (run this skill when any of them holds — do not skip it):
- `onboarding.complete=false` in the `redteam_preflight` response;
- preflight reports a `broken` skill whose reason is "required env var missing" or "the VPS is still a placeholder";
- the user enters Red Team mode for the first time, or says plainly that the environment/tools are not set up.

**Core principle**: **say everything in one pass and ask for everything in one pass.** Do not drip-feed requests at the user over and over — that is the only reason this onboarding exists.

## 1. First Confirm Whether You Have the "Toolkit" (the npm build does not ship it)

The npm build of `dsh-redteam-mode` **does not bundle the tool installer script or the 9 attack-chain skills** (tunnel / credential /
WebShell / reverse shell / lateral movement / unauthorized-access exploitation). Reason: npm's automated publish-time review treats
"a package that downloads penetration binaries automatically after install" as a malicious-behaviour signature, and the whole package gets `Blocked`.

- **You have** `$DSH_HOME/redteam/setup.sh` (you fetched the toolkit yourself, or this is not an npm install) → follow sections 1 and 2 below;
- **You do not have it** (`onboarding.setup_script.exists=false` in the `redteam_preflight` response) → first download
  `dsh-redteam-mode-<version>-toolkit.tar.gz` from the project's GitHub Release, unpack it, and have **the user run it themselves**
  per its README; then configure `FOFA_KEY` and the VPS by hand as described in section 3;
- **Neither is fine too**: you can work with just the 14 reconnaissance/detection skills this package ships
  (`fofa-recon` / `active-scan` / `nuclei-scan` / `web-fingerprint` / `dir-bruteforce` and so on) — you just cannot reach outcomes that require landing on a host.

> **Red line**: this plugin **never downloads or installs any security tool on the user's behalf**. State clearly where each item comes from; the user fetches it and runs it.

## 2. What to Ask the User For (list it all at once, with the "why" and the "where")

| What | Why it is required | Where it goes | What happens without it |
| --- | --- | --- | --- |
| **FOFA_KEY** | Asset mapping (`fofa-recon`) depends on it to spread out the organisation's internet-facing asset surface; without it you only have crt.sh + subdomain enumeration, and **edge and unfiled assets are missed in bulk** | Env var `FOFA_KEY`, or write it into `$DSH_HOME/.env` (the script writes it for you) | Mapping degrades: incomplete asset discovery → the four later phases all suffer |
| **VPS login details** (`user@ip` + private key path) | A reverse shell must land on a **publicly reachable host you control**; payload delivery and tunnel relaying depend on it too | `REDTEAM_VPS_HOST` (`user@host`) / `REDTEAM_VPS_KEY` (private key path, default `$DSH_HOME/redteam/toolkit/vps/id_rsa`) | No server access, no payload delivery, no way into the internal network |
| (optional) mapping-platform key | Quake / Hunter / ZoomEye differ a lot from FOFA, and cross-checking finds more assets | Env var, as needed | One less cross-check path |
| (optional) permission to use apt | Fill in system tools | The user runs `sudo apt install …` themselves | The related skills degrade |

**Wording requirement**: after listing, **wait for the user to fill it in**. Do not paper over the gap with "I'll start on the degraded plan" — unless the user explicitly says "work with what is there".

**Note**: never write the user's key **into the repo, into a report, or into the `tool` field of `redteam_chain_add`**.
Putting it into `$DSH_HOME/.env` (already `chmod 600` by the script) is enough.

### How to get FOFA_KEY (you must be able to guide the user)
1. Log in to <https://fofa.info> → avatar (top right) → **Account Center → API Key**;
2. Personal-plan limits: 10,000 queries/month, 1 request per second (**the script and the skills both throttle to 1 req/s — do not raise it**; exceeding it triggers a 45012 ban);
3. Once you have it, self-test: `curl -s "https://fofa.info/api/v1/info/my?key=<KEY>"` — `"error":false` in the reply means it is valid.

### How to prepare the VPS (you must be able to guide the user)
- A **publicly reachable** Linux VPS (1 core / 1 GB is enough), with the security group allowing: `22` (SSH), `9000-9999` (reverse-shell listener range), `9100` (payload distribution);
- Generate/place the SSH private key at `$DSH_HOME/redteam/toolkit/vps/id_rsa`, permissions `chmod 600` required;
- Confirm connectivity: `ssh -i <private-key> <user>@<ip> 'echo ok'`;
- **Payload distribution service**: a `~/payload` directory on the VPS + `python3 -m http.server 9100` (kept alive in tmux);
  the target can then `curl http://<ip>:9100/fscan` to pull tools directly.

## 3. Post-Configuration Verification (onboarding only succeeds once this is done)

Test every item for real — **do not just confirm the file exists**:

```bash
# 1) FOFA key is valid
curl -s "https://fofa.info/api/v1/info/my?key=$FOFA_KEY" | grep -o '"error":[a-z]*'

# 2) VPS reachable (whether the payload service is running is the toolkit's health-check script's job)
ssh -i $DSH_HOME/redteam/toolkit/vps/id_rsa -o BatchMode=yes <user>@<ip> 'echo ok'

# 3) Skill registry visible
#    Re-check with redteam_preflight and see which skills are actually in the available list
```

> Health checks for the tool binaries and the nuclei template library are handled by `redteam-setup.sh --check` in the toolkit
> (the npm build does not include that script, see section 1).
## 4. Last Step: Write the Completion Marker and Re-Check

Once configuration is filled in, write the completion marker (the toolkit script does it automatically with `--yes`; without the script, write it by hand):

```bash
mkdir -p "$DSH_HOME/redteam" && date -Is > "$DSH_HOME/redteam/.setup-complete"
```

Then **run `redteam_preflight` again** and confirm: `onboarding.complete=true`, and `broken` is empty or holds only items the user explicitly accepted as degraded.
Report the final verdict to the user as three lines: what works / what is missing / what the gap costs.

**After changing `$DSH_HOME/.env` you must restart dsh web**, otherwise the running process will not see the new environment variables —
say this to the user explicitly (the agent cannot restart it for them).

## 5. When the User Simply Will Not Provide Something (degraded-mode terms)

| What is missing | Degraded plan | Limitation you must tell the user |
| --- | --- | --- |
| FOFA_KEY | crt.sh certificate transparency + `passive-recon` + `recon-pipeline` (subfinder/ksubdomain/dnsx) + search engines and registry/filing data | **Asset collection is incomplete**: unfiled and edge assets get missed; the score ceiling is affected |
| VPS | Only outcomes that need no landing (account access, data, unauthorized access, WebShell handoff) | **No server access, no way into the internal network**; `boundary`/`internal`/`central-system` score items are essentially given up |
| System tools (nuclei etc.) | Use the substitutes in the toolkit (httpx/subfinder are still there) | Vulnerability discovery drops sharply; Nday detection is basically dead |
| None of it | Pure passive information gathering and asset inventory only | Tell the user plainly: "this time we can only get as far as reconnaissance" |

**The degradation decision goes into the report**: the user needs to know under what conditions this engagement was run.
