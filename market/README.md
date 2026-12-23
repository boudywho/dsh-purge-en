# DSH custom market index

Enter this market index address in DSH "Add index source": **https://raw.githubusercontent.com/boudywho/dsh-purge-en/market-index/index.json**

After enabling "Plugins → Experimental plugins → More → Custom plugin market" in DSH, paste the address into "Discover → Add index source". The "install source" is a different field, used to download npm dependencies, and usually keeps the existing setting. Older hosts without this feature can still install from GitHub Releases.

The index follows the official format 1 and lists the verified English releases of dsh-purge Community (from 1.6.5); source installs are pinned to a full Git commit and never point at a moving branch. It is generated after the release workflow succeeds and published to the `market-index` branch (`git+https://github.com/boudywho/dsh-purge-en.git?ref=market-index` on DSH 0.3.0+), with the same files deployed to GitHub Pages when Pages is enabled, so the index never has to be edited by hand.

Each entry declares the host version range it was verified against and claims no other host as verified. A marketplace listing is not an endorsement by DeepSeek and does not apply host patches automatically.

Community catalog listing and self-hosted sources are two different things: self-hosted sources are added by the user; the community catalog requires submitting an entry and waiting for maintainer review.

Official specification: https://deepseek-harness.github.io/deepseek-harness/en/guide/plugin-market
