---
name: passive-recon
description: "Passive reconnaissance: never touch the target host, use public data sources only"
whenToUse: When you need to gather intelligence on target assets without exposing yourself
role: recon
enabled: true
---



## Data sources
- Certificate transparency logs (crt.sh): `curl -s "https://crt.sh/?q=%25.<domain>&output=json" | jq -r '.[].name_value' | sort -u`
- DNS records: `dig +short <domain> A/AAAA/MX/TXT/NS`
- whois: registrant, netblock, ASN
- Search engines and code hosting platforms: leaked subdomains, keys, internal addresses
- Public port-mapping data (Shodan/Censys/FOFA etc., requires an authorized API)

## Recording requirements
For each finding call redteam_asset_upsert, with provenance fixed to `passive` and tool recording the specific data source.


