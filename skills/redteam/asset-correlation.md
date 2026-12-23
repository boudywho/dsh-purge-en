---
name: asset-correlation
description: "Asset correlation: graph domain↔IP↔C segment↔certificate↔service"
whenToUse: When closing out the reconnaissance phase and you need an asset-relationship view
role: recon
enabled: true
---

## Correlation rules
- Domain resolution → `resolves` edge (domain → asset)
- C-segment ownership → `contains` edge (segment → asset)
- Port open → `exposes` edge (asset → port)
- Certificate SAN sharing → `shares_cert` edge

## Recording requirements
Write into the edge table through redteam_asset_link; repeated relations are idempotent.
