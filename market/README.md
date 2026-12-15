# DSH custom market index

Enter this market directory address in DSH "Add index source": **https://boudywho.github.io/dsh-purge-en/index.json**

After enabling "Plugins → Experimental plugins → More → Custom plugin market" in DSH, paste the address into "Discover → Add index source". The "install source" is a different field, used to download npm dependencies, and usually keeps the existing setting. Older hosts without this feature can still install from GitHub Releases.

The index follows the official format 1 and lists the verified English releases of dsh-purge Community (from 1.6.5), plus the upstream DSH-Spicy and Breeze Voice releases; source installs are pinned to a full Git commit and never point at a moving branch. It is generated and deployed to GitHub Pages after the release workflow succeeds, so the index never has to be edited by hand.

Each entry declares the host version range it was verified against and claims no other host as verified. A marketplace listing is not an endorsement by DeepSeek and does not apply host patches automatically.

Community catalog listing and self-hosted sources are two different things: self-hosted sources are added by the user; the community catalog requires submitting an entry and waiting for maintainer review.

Official specification: https://deepseek-harness.github.io/deepseek-harness/en/guide/plugin-market

After releasing a new Breeze Voice version, record the release archive's prebuilt Git snapshot commit, publish time and host compatibility range in `market/breeze-voice.json`, and deploy the index once verified.
