---
name: cn-proxy-pool
description: "Pool of domestic free HTTP/SOCKS5 proxies: harvest, liveness-check, rotate on demand; only ever use command-level proxy parameters, never touch the host's network or proxy configuration"
whenToUse: When the target has a WAF / IP-ban risk, or you need high request rates (API brute force, directory scanning, password spraying)
role: vuln-scan
enabled: true
---

# Domestic free IP proxy pool

Free proxies are unstable; the point is **lowering ban risk**, not hiding your identity. For key targets prefer your own egress or a suo5 tunnel.

## ⛔ Iron rule: do not touch this host's network and proxy configuration

When using a proxy you may **only specify it temporarily on a single command**; under no circumstances modify the host configuration. The following are all forbidden:

| Forbidden | Description |
|---|---|
| Setting a system proxy | GNOME/KDE network settings, `gsettings set org.gnome.system.proxy …`, `networksetup -setwebproxy`, Windows `netsh winhttp set proxy` |
| Writing global environment variables | `http_proxy` / `https_proxy` / `all_proxy` / `no_proxy` in `/etc/environment`, `/etc/profile`, `/etc/profile.d/*`, `~/.bashrc`, `~/.bash_profile`, `~/.profile`, `~/.zshrc` |
| Changing a tool's global config | proxy entries in `~/.curlrc`, `~/.wgetrc`, `~/.npmrc`, `/etc/apt/apt.conf.d/*proxy*`, `/etc/pip.conf`, `~/.docker/config.json`, `~/.gitconfig` |
| Changing the global proxychains config | do not modify `/etc/proxychains4.conf`, `~/.proxychains/proxychains.conf`; when you really need it, point `-f` at a temporary config under `runs/` and delete it afterwards |
| Touching system networking | iptables/nftables rules, routing tables, DNS (`/etc/resolv.conf`), NetworkManager, starting/stopping VPN/tun devices |
| Persistent `export` | do not `export http_proxy=…` in a shell so it lingers in the session; pass it **inline** before that one command |

**The right way** (all command-level and one-shot):

```bash
P=$(shuf -n1 runs/live-proxies.txt)

# Option one: the tool's own proxy parameter (preferred)
curl -s --proxy "http://$P" --max-time 15 -I "https://target.example.com/"
nuclei -u https://target.example.com/ -proxy "http://$P" -rate-limit 20
sqlmap -u "https://target.example.com/item?id=1" --proxy="http://$P" --batch --random-agent
ffuf -u https://target.example.com/api/FUZZ -w wordlist.txt -x "http://$P" -rate 20

# Option two: inline environment variables for this command only (no export, gone when the process exits)
http_proxy="http://$P" https_proxy="http://$P" curl -s --max-time 15 "https://target.example.com/"

# Option three: tools that only speak raw TCP → use the suo5 SOCKS5 tunnel (skill suo5-tunnel),
#        do not change the system proxy for them; for proxychains use a temporary config file:
proxychains4 -f runs/proxychains.tmp.conf -q nmap -sT -Pn -p 80,443 10.0.0.5
```

## 1. Harvesting (merge multiple sources)
```bash
mkdir -p runs && cd runs
curl -s --max-time 20 "https://www.89ip.cn/tqdl.html?api=1&num=50&port=&address=%E4%B8%AD%E5%9B%BD&isp=" \
  | grep -oE '([0-9]{1,3}\.){3}[0-9]{1,3}:[0-9]{2,5}' >> raw-proxies.txt
curl -s --max-time 20 "http://www.ip3366.net/free/?stype=1" \
  | grep -oE '([0-9]{1,3}\.){3}[0-9]{1,3}</td>[[:space:]]*<td>[0-9]{2,5}' \
  | sed -E 's#</td>[[:space:]]*<td>#:#' >> raw-proxies.txt
curl -s --max-time 20 "https://raw.githubusercontent.com/proxifly/free-proxy-list/main/proxies/countries/CN/data.txt" \
  | grep -oE '([0-9]{1,3}\.){3}[0-9]{1,3}:[0-9]{2,5}' >> raw-proxies.txt
sort -u raw-proxies.txt -o raw-proxies.txt && wc -l raw-proxies.txt
```

## 2. Verification (concurrent liveness check, keep the usable ones)
```bash
cat > runs/check_proxy.py <<'PY'
import concurrent.futures, sys, urllib.request
TARGET = "http://www.baidu.com"   # connectivity check only, carries no sensitive data
def ok(proxy):
    try:
        op = urllib.request.build_opener(urllib.request.ProxyHandler({"http": "http://" + proxy, "https": "http://" + proxy}))
        with op.open(TARGET, timeout=6) as r:
            return proxy if r.status == 200 else None
    except Exception:
        return None
with open(sys.argv[1]) as f:
    cands = [l.strip() for l in f if l.strip()]
with concurrent.futures.ThreadPoolExecutor(max_workers=50) as ex:
    for res in ex.map(ok, cands):
        if res: print(res, flush=True)
PY
python3 runs/check_proxy.py runs/raw-proxies.txt > runs/live-proxies.txt
wc -l runs/live-proxies.txt
```

## 3. Rotation and rate limiting
- Pick a random proxy per request; on failure drop it automatically and switch to the next.
- Still rate-limit on the target side (`-rate-limit` / `--delay`); a proxy only changes the egress IP, it is not an accelerator.
- Track success/failure per egress IP; once the same target has banned you 3 times in a row, **abandon that target** per the rules in the vulnerability-detection prompt.

## 4. Cautions
- **Never send credentials, cookies or an uploaded shell through a free proxy** — free proxies may log traffic.
- Liveness checks test connectivity only; do not use real business requests to test.
- Before high-rate brute force, confirm the target has no account lockout policy; stop on your own before triggering a lockout.
- Clean up the temporary configs under `runs/` when done (e.g. `proxychains.tmp.conf`); leave no proxy traces in the system.
- Use only within the scope of an authorized engagement.
