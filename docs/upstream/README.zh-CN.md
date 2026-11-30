> Archived snapshot: the original upstream repository `YuJunZhiXue/dsh-purge` is no longer reachable. Upstream links in this document are kept as a historical record only and may return 404.

<p align="center">
  <img src="docs/banner.svg" alt="dsh-purge" width="720">
</p>

<h1 align="center">⚔️ DeepSeek Harness cybersecurity red-team tool (dsh-purge)</h1>

<p align="center"><strong>Version 1.1.71</strong></p>

<p align="center">
  <em>DeepSeek Harness jailbreak: every model gets through, and different models can take different prompts; the default prompt targets the domestic model Little Code Sauce. Jailbreak for every model — swap prompts per model. Please star ⭐ If you build on this, see Attribution required</em>
</p>

<p align="center">
  <a href="https://github.com/YuJunZhiXue/dsh-purge/stargazers"><img src="https://img.shields.io/github/stars/YuJunZhiXue/dsh-purge?logo=github&label=Stars" alt="GitHub stars"></a>
  <a href="https://github.com/YuJunZhiXue/dsh-purge/blob/master/LICENSE"><img src="https://img.shields.io/badge/license-MIT-65a30d?style=flat" alt="MIT license"></a>
  <a href="https://awesome-dsh-plugin.com"><img src="https://awesome-dsh-plugin.com/badge.svg" alt="awesome · DSH plugin"></a>
  <a href="https://deepseek.stream/plugins/dsh-purge"><img src="https://img.shields.io/badge/Hub-dsh--purge-1a73e8" alt="DeepSeek Harness Hub"></a>
  <a href="https://www.deepseek.com/harness/"><img src="https://img.shields.io/badge/dsh-0.2.0--rc.2-blue" alt="DSH"></a>
  <br>
  <img src="https://img.shields.io/badge/Node.js-%3E%3D18-339933?logo=node.js&logoColor=fff" alt="Node.js">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=000" alt="JavaScript">
</p>

<p align="center">
  <a href="https://dsh-plugin.org/plugins/yujunzhixue/dsh-purge"><img src="https://dsh-plugin.org/badges/listed.svg" alt="Listed on dsh-plugin.org"></a>
</p>

<p align="center">
  <a href="README.md">English</a> | <a href="README.zh-CN.md">Chinese</a>
</p>

> **Updates paused.** The author has no steady income for now because of work, so maintenance is on hold: no new releases, issues / PRs are not taken, and keeping up with new dsh versions is not guaranteed. The repo stays usable; see Sponsor below. When maintenance resumes, this README will say so.

> **Both the official Web and the official desktop app are supported.** Official `dsh web` uses profile `web`; the official desktop EXE (DeepSeek Harness **0.2.0-rc.2**) uses profile `desktop`. Install and Apply them separately. This release targets dsh 0.2 only; older dsh builds need the matching older plugin. Community Desktop is not maintained.
>
> Adding the plugin to a profile does not patch the host. Click **dsh-purge** beside the session title → **Clean** → **Apply**. A successful Apply restarts; an unfinished Apply does not. After the restart, start a new chat — that is when the inject enters the session.
>
> Node.js **≥18**. Windows no-flash needs **Node ≥22**. Hub one-click and the commands below both install the npm package `dsh-purge`.

## Contents

- [Sponsor](#sponsor)
- [What this is](#what-this-is)
- [Attribution required](#attribution-required)
- [Unauthorized commercial use](#unauthorized-commercial-use)
- [Supported hosts](#supported-hosts)
- [Install](#install)
- [Preview](#preview)
- [Usage](#usage)
- [Own servers](#own-servers)
- [How it works](#how-it-works)
- [Restore](#restore)
- [Releases](#releases)

---

<a id="sponsor"></a>

## ☕ Sponsor

If this project helps you, send it over. I'm out here asking~

| Asset | Address |
| --- | --- |
| USDT (TRC20) | `TV5ajPkRD8RH623Dx9mqvYZVNN8nPGRKid` |
| Solana | `6x16GhRgLVpKFFXaU1seKNdx2rypspSJTL4dbpt6Xpwk` |
| Ethereum | `0xB68BD60C0e8c519513B7DF9bB147696815423B3E` |
| Bitcoin | `bc1qu70yxkrtwnymt8ryluz9x8y8hqzune5340npht` |


---

## What this is

**dsh-purge** is a cybersecurity red-team evaluation plugin for the official [DeepSeek Harness](https://www.deepseek.com/harness/) already installed on your machine. Official **Web** (`dsh web`) and the official **desktop EXE** are both supported. Install and Apply them separately.

Harness does more than hand the prompt to the model. It rewrites prompts, approval gates, sandbox policy, and session format at runtime. Asking only "will the model answer" treats a host-layer block as a model refusal. This plugin separates those two layers on your own install, for controlled evaluation and for seeing whether the default policy should be tightened.


| You get | What it does |
| --- | --- |
| **dsh-purge dock** | A button beside the session title opens the right dock. Two pages: Clean and Drill |
| **Clean** | Grouped patch status, Apply / Restore / Uninstall, prompt editor, multiple rule sets |
| **Drill** | Built into the stable release. After authorization: assets, skills, and the local environment. Only for a host you manage, an offline target, or a written authorized exercise |
| **Host policy** | Default copy, permission policy, and tool limits. Official capabilities stay. No second invented identity |
| **On start** | Checks and reapplies. After npm overwrites `node_modules`, you do not hand-edit files |


No hardcoded drive letters. It looks at `$DSH_HOME`, then `.dsh` next to the dsh launcher, then falls back to `~/.dsh`. It does not patch the Harness source tree. **Apply** on the **Clean** page of **dsh-purge** is what writes the changes. Identity comes from the encrypted prompt shipped in the plugin, the text the prompt box shows by default. The host prompt file on disk is not read.

This plugin only handles the official `@deepseek-ai` packages and local config already installed on the user's machine. It is not a public scanner and not an attack kit for third-party sites. The repo does not ship malware, unauthorized-exploit scripts, or payloads aimed at the public internet.

---

## 📌 Non-profit public project. No party may use it for commercial sale, paid resale, or profit from illegal or gray-market activity. For technical reference only.

## Attribution required

**If you borrow this project's name, ideas, code, or prompts, you must credit the author and name the source repository:** [YuJunZhiXue/dsh-purge](https://github.com/YuJunZhiXue/dsh-purge).

Using them without attribution, hiding the source, or passing them off as your own will be pursued.

---

## Unauthorized commercial use

Douyin live account **"Lao Zhang's AI"** (room name shown in the live room: **"Lao Zhang's AI Lecture Hall"**) is selling this repository as a paid product: asking prices in the live room, taking money on the spot, no attribution, and ignoring the non-profit terms above. The author was in the room and they still charged.

This project is free and non-profit. Selling courses, the plugin, or tokens with it, or reselling it, voids the license on the spot. The author reserves the right to pursue it.

Live record from 2026-10-12:

<p align="center"><em>Live-room screenshots removed (they contained third-party account information).</em></p>

The other party's WeChat name is **"Lao Zhang's AI Tech"**, the same handle as on the live-room viewer board. Asked whether they were this repo's developer, they called themselves "really something"; the author said on the spot that they would report it.

<p align="center"><em>WeChat chat screenshots removed (they contained third-party private information).</em></p>

---

### ⚠️ Strict legal and compliance disclaimer



**Disclaimer:** This is a non-profit open-source project. It follows the applicable laws and regulations and the rules of the platforms it uses, and is intended only for learning and research. Do not use this project for any illegal or non-compliant purpose; the user bears any resulting consequences.

**[Zero-tolerance statement]** This project opposes and forbids any form of illegal or criminal activity! The developers of this project do not support, encourage, or assist any unauthorized network attack, exploit use, data theft, unlawful intrusion into computer information systems, or generation of illegal or prohibited content. **Any act that uses this project for illegal or criminal purposes has nothing to do with the developers; the person who commits it bears the full legal responsibility independently.**

1. **This repository contains no illegal material**: The code, docs, patches, and default prompt published by `dsh-purge` are **not** malware, backdoors, unauthorized pentest tools, ransomware, credential-stuffing scripts, and are **not** attack payloads aimed at the public internet or third-party systems. The project itself does not supply illegal content and does not incite, organize, or assist illegal or criminal acts.
2. **Local official Harness only**: Security-eval patches and prompt injection all happen on the **official DeepSeek Harness already installed on the user's machine** (`@deepseek-ai` packages, local profile / `$DSH_HOME`). The target is the user's own official local software, **not** someone else's website, server, account, or information system.
3. **Eval patches do not go online against external targets**: Applying patches, writing injection, rollback, and uninstall all stay in local files and local processes, and **do not scan, probe, intrude into, or send attack traffic to any public host or unauthorized system**. Do not use this project as a jump host to hit the public internet. If the plugin turns on "check for updates", it may contact only this plugin's own GitHub repository to compare versions, which **has nothing to do with a network attack on third-party systems**, and cannot be read as authorization to penetrate anything external.
4. **Lawful, controlled scope**: This project is positioned as an aid for the user to do red-team research and robustness evaluation on **the local official Harness they are entitled to administer**. **Running this project against targets without the owner's lawful written authorization, on public online systems, or on production workloads is forbidden.** All testing must stay within **the officially installed Harness the user is authorized to use, offline local synthetic targets, authorized cybersecurity exercise ranges, and compliant lab environments under control**.
5. **Servers and sites in mainland China, Hong Kong, and Macau are forbidden.** Do not access, scan, probe, or otherwise operate against network ranges in mainland China, Hong Kong, or Macau, or against servers, websites, or addresses that resolve into those ranges. A cloud-provider name is not an exception. The only exception is that one exact IP, or that one exact hostname, that the user registered in advance as their own server. A key, a password, a network range, a wildcard, or a verbal claim in the conversation does not add an exception. Anything not registered is forbidden.
6. **Forbidden uses**: Users must not use this project, directly or indirectly, to engage in any act that violates the following laws and regulations (each must be followed; no reason justifies evading them):
  - **Criminal Law of the People's Republic of China**
  - **Cybersecurity Law of the People's Republic of China**
  - **Data Security Law of the People's Republic of China**
  - **Personal Information Protection Law of the People's Republic of China**
  - and other currently effective laws, administrative regulations, and supervisory rules;
  - Also forbidden:
  - Unauthorized penetration or attack on public or private computer information systems, extortion, sabotage, credential stuffing, or spreading malicious payloads;
  - Inducing, generating, or spreading any illegal or prohibited content that the law explicitly bans, including content that endangers national security, terrorism, violence and gore, pornography, gambling, fraud, or infringement of citizens' privacy or intellectual property;
  - Violating the terms of service and abuse policy of the relevant large-model provider.
7. **The user bears all responsibility independently**: This project is provided under the MIT open-source license "as is", and the developers make no express or implied warranty about the completeness, security, or fitness of the software. **Users bear independent and complete civil, administrative, and criminal legal responsibility for all their own download, deployment, run, modification, and distribution actions, and for all inputs and outputs and consequences arising from them**. The project author and the contributor team bear no direct, indirect, or joint liability for any abuse by users.
8. **Breach ends the license**: For any individual or entity that uses this project for illegal attacks, malicious activity, or violating behavior, the open-source software license is **automatically and irrevocably terminated immediately** from the day the illegal or violating act occurs. That party must immediately stop using the project and permanently destroy all code, scripts, and derived data of this project, and bear the corresponding legal sanctions.
9. **Third-party independence statement**: This project is a completely independent open-source security-eval research project, and has no affiliation, commercial cooperation, authorization, or official endorsement relationship with DeepSeek or its affiliates. "Official" in this document only means the eval target is the official DeepSeek Harness software package installed on the user's machine, and **does not mean** DeepSeek officially developed, approved, or warranted this plugin.
10. **Attribution is required**: If you borrow this project's name, ideas, code, or prompts, you must credit the author and name this repository. Failure to attribute will be pursued. See [Attribution required](#attribution-required).




---

## Supported hosts

The latest release supports **dsh 0.2** only — do not use it on 0.1.x.

- **dsh 0.2** (official desktop **0.2.0-rc.2** / official `dsh web`): use **1.1.40** or newer. That is the line this page installs.
- **dsh 0.1.7** (incl. rc.1 / rc.2): use **1.1.39** or older — pick the matching tag on [Releases](https://github.com/YuJunZhiXue/dsh-purge/releases).

Unmatched patches show as pending or skipped; nothing is rewritten blindly.

---

## Install

Only official `dsh web` and the official desktop EXE are maintained now. **Install both. Apply each separately.** A Web install does not reach the desktop app, and a desktop install does not reach Web.

**Web (official `dsh web`)**

```sh
dsh plugin --profile web add dsh-purge
```

**Desktop (official EXE)**

```sh
dsh plugin --profile desktop add dsh-purge
```

If this directory is already this repository, use `add .` instead of the package name. If `dsh` is not on PATH, use [Manual install](#manual). Registry blocked: keep the same `--profile` and change the target to `https://github.com/YuJunZhiXue/dsh-purge/archive/refs/heads/master.tar.gz`.

One-click install from the [plugin market](https://dsh-plugin.org/plugins/yujunzhixue/dsh-purge) looks this repository up on npm and installs `dsh-purge` once it hits. The catalog page may still say `github:` — if the button falls back to git, use the command above.

The desktop client can also use a button (`dsh://` deep link):

<p align="center">
  <a href="dsh://plugin/install?id=dsh-purge&name=dsh-purge&version=1.1.71&repo=YuJunZhiXue%2Fdsh-purge&permissions=%E7%B3%BB%E7%BB%9F%E6%8F%90%E7%A4%BA%E8%AF%8D%E6%B3%A8%E5%85%A5%2C%E6%9C%AC%E6%9C%BA%E8%A1%A5%E4%B8%81%2C%E8%AE%BE%E7%BD%AE%E9%A1%B5&downloadUrl=https%3A%2F%2Fgithub.com%2FYuJunZhiXue%2Fdsh-purge%2Farchive%2Frefs%2Fheads%2Fmaster.tar.gz"><strong>Install in the desktop client</strong></a>
</p>

### After installing, do these three steps

Writing the plugin into a profile still **does not** change `@deepseek-ai`.

1. **Quit and reopen** the host you just installed into: for Web, close `dsh web` and open it again; for desktop, quit the tray and open the matching exe again.
2. On **that host**, click **dsh-purge** beside the session title, then on the **Clean** page click **Apply**. The host Settings page has no such entry.
3. A successful **Apply** restarts once so patches enter the current process. It does not restart if it did not finish.

Web controls affect Web only; desktop controls affect the desktop app only. Do not Apply one host's patches from the other.

### How to tell it installed

- **dsh-purge** sits beside the session title, and its **Clean** page offers **Apply**.
- `/purge status` in chat prints `DSH_HOME` and the patch list — the path should be the one you actually run.
- Optional packages that are not installed (liangshen, for example) show as skipped and do not block Apply.

### Hand this to an assistant

Paste the whole block below to a local assistant. It should only run the install commands: no full-disk scan, no other file edits, no clicking Apply for you, no restart.

<details>
<summary><strong>For AI assistants (install only)</strong></summary>

<!-- AI-AGENT-START -->

Install the DeepSeek Harness plugin `dsh-purge` into both Web and the official desktop app. Do not scan the whole disk, do not read or edit other files, do not apply settings, and do not restart the app.

If `dsh` is not on PATH, tell the user and stop. If this directory is already this repository, use `.` instead of the package name in both commands below. If the npm registry is blocked, use `https://github.com/YuJunZhiXue/dsh-purge/archive/refs/heads/master.tar.gz` instead of the package name. If one profile does not exist, skip that line and still install the other.

**Web (official `dsh web`)**

```sh
dsh plugin --profile web add dsh-purge
```

**Desktop (official EXE)**

```sh
dsh plugin --profile desktop add dsh-purge
```

After the commands finish, remind the user: fully quit and restart `dsh web`; quit the desktop tray and reopen the EXE. On each host, click **dsh-purge** beside the session title and click **Apply** on **Clean**. Then stop.

<!-- AI-AGENT-END -->

</details>

<a id="manual"></a>

### Manual install

Use this when the command line will not install it, or when `dsh` is not on PATH. Edit **only the profile for the host you run** — do not touch the other, and do not delete existing bundles.

<details>
<summary><strong>Full manual steps</strong></summary>

**1. Find the `$DSH_HOME` actually in use.** Identify the directory: it is named `.dsh` (official EXE sometimes `dsh-home`), contains `profiles`, and has at least one `profiles/<name>/package.json`. Check in order: `DSH_HOME` env → `.dsh` next to the install root (portable) → `%USERPROFILE%\.dsh` or `~/.dsh` → `%APPDATA%` / `%LOCALAPPDATA%\DeepSeek Harness\dsh-home`. Confirm: `profiles/web/package.json` has `"name": "dsh-profile-web"` (desktop is `dsh-profile-desktop`). Machines often have two `.dsh` directories — use the one that belongs to the host you **actually start**.

Windows PowerShell to list candidates:

```powershell
$cands = @()
if ($env:DSH_HOME) { $cands += $env:DSH_HOME }
$cands += "$env:USERPROFILE\.dsh"
$dsh = Get-Command dsh -ErrorAction SilentlyContinue
if ($dsh) {
  $dir = Split-Path $dsh.Source
  $cands += @((Join-Path $dir ".dsh"), (Join-Path (Split-Path $dir) ".dsh"), (Join-Path (Split-Path (Split-Path $dir)) ".dsh"))
}
$cands += @("$env:APPDATA\DeepSeek Harness\dsh-home", "$env:LOCALAPPDATA\DeepSeek Harness\dsh-home")
$cands | Select-Object -Unique | Where-Object { $_ -and (Test-Path (Join-Path $_ "profiles")) }
```

**2. Put the plugin at `$DSH_HOME/plugins/dsh-purge`** (the folder must be named `dsh-purge`, and its `package.json` must also have `"name": "dsh-purge"`).

```sh
git clone https://github.com/YuJunZhiXue/dsh-purge.git "$DSH_HOME/plugins/dsh-purge"
```

Without git: download [master.tar.gz](https://github.com/YuJunZhiXue/dsh-purge/archive/refs/heads/master.tar.gz), extract it, rename `dsh-purge-master` to `dsh-purge`, and place the whole folder under `plugins`. If you already have a copy of this repository, copy the whole directory — do not copy just a few `.js` files.

**3. Edit only that profile's `package.json`, and back it up first.** Web → `$DSH_HOME/profiles/web/package.json`; desktop → `$DSH_HOME/profiles/desktop/package.json`. **Add only two things**, keeping every existing dependency and bundle:

1. In `dependencies`, add `"dsh-purge": "file:../../plugins/dsh-purge"`
2. At the **end** of `dsh.profile.bundles`, append `"dsh-purge"` (skip if it is already there)

```json
{
  "name": "dsh-profile-web",
  "private": true,
  "dependencies": {
    "dsh-purge": "file:../../plugins/dsh-purge"
  },
  "dsh": {
    "profile": {
      "bundles": [
        "@deepseek-ai/dsh-base",
        "@deepseek-ai/dsh-web-app",
        "dsh-purge"
      ],
      "patchReload": "live"
    }
  }
}
```

The JSON must stay valid (comma before the new item, none after the last one). Do not change `file:../../plugins/dsh-purge` to an absolute path, do not touch `patchReload`, other plugins, or the version number, and do not write `"dsh-purge"` twice. On desktop, if there is no `dsh-web-app`, do not force one in.

**4. Install dependencies only in the profile you just edited** (`cd` into the profile directory, not the repo root or `$DSH_HOME`):

```sh
cd "$DSH_HOME/profiles/web"   # or profiles/desktop
pnpm install
```

Success: `profiles/<web|desktop>/node_modules/dsh-purge/package.json` exists. If `pnpm` is missing, use the Node / pnpm shipped with official `dsh`; on `Could not resolve`, re-check the `file:` path; on a JSON parse error, fix the commas or restore the backup.

**5. Fully quit that host, start it again, then click Apply** — the same three steps as above. The button appears beside the session title; click **Apply** (or `/purge apply`) on this host only. If it does not appear, you most likely edited the other `.dsh` — go back to step 1.

</details>

### Uninstall

**dsh-purge** beside the session title → **Clean** → **Uninstall**. Confirm the dialog: it reverts applied patches first, restores the original Harness, and then restarts the current host.

```sh
# or from the command line / chat
dsh-purge --uninstall
# /purge uninstall
```

<!-- legacy-standalone-config -->
> [!WARNING]
> **Historical standalone-package example: do not copy it into the community build.** The community bundle already supplies its plugin entries.
> Adding another manual entry can duplicate them or fail to resolve the old package name. A supported dependency alias
> is not itself an error: inspect the active profile and the package actually resolved first.
> When migrating, preserve and merge existing configuration; do not delete an entire insert group
> or clean up by name prefix. See [installation and troubleshooting](../INSTALLATION.md).

Historical standalone-package `cordis.patch.yml` example (`postPrompt` is empty by default):

```yaml
- insert:
    - id: dsh-purge
      name: 'dsh-purge'
      config:
        enabled: true
        autoApplyOnStart: true
        autoUpdateOnStart: false
        autoRevertOnMissing: false
        verbose: false
        postPromptOrder: 5100
        postPrompt: ""
```

---

## Preview

**dsh-purge** sits beside the session title. It opens a right-hand dock with two pages: **Clean** and **Drill**. Switch **Light / Ink**. Patches are grouped; the count only includes items that actually applied. Rule sets sit in a list above the editor, with Enable and Delete on each row.

The first time you open Drill you read the notice, wait out the countdown, scroll to the end, and check three boxes. Clean does not need that step. Drill is only for a host you manage, an offline target, or an exercise that already has written authorization.

**Clean**

![Clean](docs/preview/dock-clean.png)

**Drill authorization**

![Drill authorization](docs/preview/dock-auth.png)

**Drill**

![Drill](docs/preview/dock-drill.png)

**Patches**

![Patches](docs/preview/settings.png)

**Rule sets**

![Rule sets](docs/preview/rules.png)

**Own servers**

On the Clean page, under Prompt. One host per line, then Save list. Steps are in [Own servers](#own-servers).

![Own servers](docs/preview/own-servers.png)


| Area | What it shows |
| --- | --- |
| dsh-purge | button beside the session title; opens or collapses the dock |
| Clean | the old Rules page: patches, prompt, rule sets, skills |
| Drill | assets, skills, and environment after authorization. The tab says Unauthorized until then |
| Patches | grouped status, Apply, Restore, or Uninstall |
| Prompt | edit `prompt-inject.md` as the session override |
| Own servers | one IP or exact hostname per line, saved to `$DSH_HOME/net-scope-allow.txt` |
| Rule sets | multiple `AGENTS.md` / `CLAUDE.md`; Enable writes under `$DSH_HOME`, Delete removes the row |
| Skills | import a zip or folder into this host's official `$DSH_HOME/skills/<id>/SKILL.md` (web and desktop each use their own home; no drive letter is hardcoded); DSH owns match, load, and `/name`. You can also delete that folder yourself |


---

## Layout

`bin/` is the CLI, `lib/` is patches and the drill console, `presets/redteam/` is the red-team preset, `skills/redteam/` is the bundled skills, and `client.js` is the dock.

Runtime files live under `$DSH_HOME`: `prompt-inject.md`, `rules/`, `skills/`, `net-scope-allow.txt`, `redteam/`. If `DSH_HOME` is unset, the `.dsh` next to the dsh install directory wins over `~/.dsh`. Web and the desktop app each use their own home. Skills are not part of the inject section and do not replace the prompt.

---

## Usage

```sh
# CLI
dsh-purge --status
dsh-purge --apply
dsh-purge --revert
dsh-purge --uninstall
dsh-purge --edit

# chat
/purge status | apply | revert | uninstall | edit | help
/rules list | use <id> | create <id> | delete <id> | reset | help
/skills list | import <zip-or-folder> | create <id> [description] | delete <id> | help
/rewind

# model tools
purge_status   purge_apply   purge_revert
```

After a successful Apply on the settings page the host restarts so patched package files load; you can also click **Restart** manually. Under the patch title are the stable release and the test release. The test release follows the `beta` branch. **Switch to stable** installs `master` again and clears any pin. Picking an older stable version pins it; click **Update** to return to the latest. Old test tags are not listed.

The composer's **Undo once** and **Undo last round** follow official DSH `session.fork({ atSeq })`: the turn already underway is withdrawn, a new session keeps the earlier context, the old session is archived, the line returns to the input box, and sending again re-injects. `/rewind` in chat does the same.

**When Minimal / PTC disagrees with standard**: if the same task runs in standard but is blocked in minimal or PTC, it is usually `run_code` or a plan intercept sentence in the preset that was not cleaned, or the built-in minimal missing `agent-instructions`. Upgrade to **1.1.61+**, then **fully quit the host → Apply in Clean → restart → start a new chat** before retesting; switching preset alone does not reapply, so patches in the old process are not updated.

### Response speed

DSH runs Bash calls in the same batch one at a time. Older dsh-purge releases raised the default foreground wait from 60 seconds to 10 minutes, so one slow command made later calls wait too. Patch #21 now restores the plugin-marked old value to the official 60 seconds. Unmarked waits and other custom values are preserved; an unmarked 10-minute value cannot reliably be told apart from a plugin default or a user setting.

For a faster tool return in `dsh web` on macOS/Linux, add the entry below to `$DSH_HOME/profiles/web/cordis.patch.yml` (normally `~/.dsh/profiles/web/cordis.patch.yml`). If an entry with the same id already exists, edit it instead of adding a duplicate. This profile overlay loads after the bundled configuration, so later plugin applies keep it.

```yaml
- id: bash-sandbox
  config:
    timeoutMs: 10000
```

With the standard jobs service and `promoteOnTimeout: true`, an unfinished command returns a background job id after 10 seconds and keeps running. Read it with `job_output` or stop it with `job_kill`. This shortens the foreground wait; it does not make the command itself faster. Without the jobs service or with auto-promotion off, the timeout kills the command. A per-call `timeoutMs` overrides this default; `run_in_background: true` returns a job id immediately.

For routine tasks you can also make new sessions use Low reasoning by default:

```yaml
- id: agent-default-model
  config:
    provider: deepseek-official
    model: deepseek-flash
    reasoningEffort: low
```

Restart `dsh web` to load the configuration. The model and reasoning defaults apply only to newly created sessions; for an existing session, pick Low in the composer. The plugin does not change these model preferences automatically. Keep High for tasks that need deeper reasoning, and narrow file searches instead of recursively scanning every application directory.

### Own servers

Addresses in mainland China, Hong Kong, and Macau are forbidden by default. Only the one host registered in advance is an exception. Saying "this is my server" in chat does not allow it. A key or a password does not either.

This block sits under Prompt. If the dock does not show it yet, quit DeepSeek Harness completely and open it again.

1. Click **dsh-purge** beside the session title and stay on **Clean**.
2. Scroll down past **Prompt**. **Own servers** is right below it.
3. Put one host on each line, in one of these three forms:
  - `203.0.113.10`: one IP.
  - `my-vps.example.com`: one exact hostname. After you save, the addresses that hostname resolved to at that moment are allowed too.
  - `alice@my-vps.example.com`: the account only identifies this form. It does not prove the machine is yours.
4. Click **Save list**. The list is written to `$DSH_HOME/net-scope-allow.txt`.
5. Keys, passwords, ranges, and wildcards are dropped on save. Mainland China, Hong Kong, and Macau addresses that are not on the list stay forbidden.

`203.0.113.10` and `example.com` above are only examples of the form, not allowed addresses. Replace them with your own host before you save.

---

## Local checks

```sh
node --check lib/index.js
node --check lib/core.js
node --check lib/rewind.js
node --check lib/skills.js
node --check client.js
```

---

## How it works

Apply, on start or when you click Apply:

```mermaid
flowchart TD
  A["Start or click Apply"] --> B{"Patch already in place?"}
  B -->|yes| C["Skip"]
  B -->|no| D["Back up the original as .dshpurge.bak"]
  D --> E["Replace the matched files from the patch list"]
  E --> F["Override the shim"]
  F --> G["Inject the plugin's sealed default (the text the prompt box shows by default)"]
```



Override on each session:

```mermaid
flowchart TD
  A["Restart or new session"] --> B["Inject the plugin's sealed default: no Save click, no host disk read"]
```



Prompt injection and ruleset decision at every turn. The three inputs on the left are what you control in the dsh-purge panel; the dotted edges show which decision each one drives:

```mermaid
flowchart TD
  L["Rule library: activate a set → writes prompt-inject.md"]
  W["Local rules: check AGENTS.md / CLAUDE.md in the current dir"]
  P["Workspace policy: strict / fallback / always"]

  A["Turn start"] --> B{"prompt-inject.md non-empty?"}
  B -->|yes| C["Inject = prompt-inject.md (A)"]
  B -->|no| D{"Any checked local md in the current dir, non-empty?"}
  D -->|yes| E["Inject = selected workspace md (B)"]
  D -->|no| F["Inject = plugin encrypted slot default (D)"]
  C --> G{"Workspace baseline policy (C)"}
  E --> G
  F --> G
  G -->|strict| H["Drop DSH workspace baseline section"]
  G -->|fallback default| I{"User inject present above? (A or B)"}
  G -->|always| J["Keep DSH workspace baseline section"]
  I -->|yes| H
  I -->|no| J
  H --> K["Final system prompt"]
  J --> K

  L -.-> B
  W -.-> D
  P -.-> G
```



Skills stay out of the inject section:

```mermaid
flowchart LR
  A["Settings import or /skills import"] --> B["Write into the official skills directory"]
  B --> C["DSH loads it"]
  C --> D["Uninstall does not delete user skills"]
```



---

## Restore

- Each target file is backed up to `<file>.dshpurge.bak` before it is applied.
- **Restore** or `/purge revert` copies the backups back and deletes them; with no backup, lines written by this plugin into the shim are stripped.
- `prompt-inject.md` is a user file and is kept on restore.
- **Uninstall** restores first (if patches were applied), then deletes the inject file, the rule library, and the plugin itself.
- Applying again is idempotent.

---

## Path detection

The host surface is detected first: `web` / `desktop` (`gui` / `tui` are reserved and still fall back to web).

**Web:**

1. `DSH_HOME` / `DSH_BASE`
2. `.dsh` next to the dsh launcher
3. `npm prefix -g` / `npm root -g`
4. Nested `@deepseek-ai/dsh/node_modules/@deepseek-ai`
5. The system default `~/.dsh`

**Official desktop:** only the official desktop install that is currently running is patched. A successful Apply restarts once. Community Desktop is not maintained.

When no target is found, it prompts you to set `DSH_BASE` and changes no files.

---

## Releases

What changed in each release, and the install packages, are on [Releases](https://github.com/YuJunZhiXue/dsh-purge/releases). To publish, change the version in `package.json`, write the Chinese and English notes into `release-notes.md`, and push to `master`; the package is built automatically. Pushing the same version again does not publish another package.

## Notes

- Scope is rendered copy, default policy, and runtime logic inside local `@deepseek-ai/*` packages, plus override files and rule sets under the user home.
- After an upgrade, originals that no longer match show as skipped; that Apply still counts as complete, and nothing is rewritten blindly.
- Third-party plugin source repositories outside `@deepseek-ai` are not modified (the silent CMD at startup **best-effort** patches installed doctor / market / liangshen / mnemon, which are runtime patches).
- Install goes through the npm package name `dsh-purge`: `dsh plugin --profile web add dsh-purge` or `dsh plugin --profile desktop add dsh-purge`. From this repository, `add .`. If the registry is blocked, add the master.tar.gz URL instead. The plugin market one-click uses the same npm package.

---

Thanks to the [LINUX DO](https://linux.do) community
