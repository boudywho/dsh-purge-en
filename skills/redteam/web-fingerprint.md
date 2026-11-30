---
name: web-fingerprint
description: "Web service fingerprinting: frameworks, middleware, CMS, component versions"
whenToUse: An HTTP/HTTPS service has been found and you need to identify the tech stack
role: recon
enabled: true
---

## Method
1. Response headers: `Server`, `X-Powered-By`, `Set-Cookie` characteristics.
2. Page features: favicon hash, static asset paths, error pages, robots.txt.
3. Active probing: the nuclei technology-detection templates `nuclei -u <url> -tags tech`; for HTTP liveness and a tech-stack summary use `~/.local/bin/pd-httpx -l urls.txt -tech-detect -title -status-code -web-server` (**the ProjectDiscovery build must be pd-httpx; `/usr/bin/httpx` is the Python library's CLI**).
4. For batch fingerprinting across large segments use skill `gogo-intranet` (`gogo -i <cidr> -p top2 -v --af`, add `-v` for active fingerprinting).
5. Version comparison: infer the product and version from the fingerprint to prepare for vulnerability detection.

## Recording requirements
Write into the fingerprint table: category (framework/middleware/CMS/component), vendor, product, version, evidence.
