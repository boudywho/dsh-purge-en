// The English fork publishes from its own repository; legacy URL recognition belongs only in
// migration/priorSpec detection.
import { test } from "node:test";
import assert from "node:assert/strict";
import { SOURCE_REPO, UPSTREAM_REPO, archiveZipUrl, archiveTarballUrl } from "../lib/update-net.js";
import { REPOSITORY } from "../lib/community.js";

test("update sources point at this repository", () => {
  assert.equal(SOURCE_REPO, "boudywho/dsh-purge-en");
  assert.equal(UPSTREAM_REPO, SOURCE_REPO);
  assert.equal(REPOSITORY, SOURCE_REPO);
});

test("archive URLs use the English fork and never reference upstream", () => {
  for (const url of [archiveZipUrl("v1.6.36"), archiveTarballUrl("v1.6.36")]) {
    assert.match(url, /boudywho\/dsh-purge-en/);
    assert.doesNotMatch(url, /kingcharleslzy-ai/);
    assert.doesNotMatch(url, /YuJunZhiXue/);
  }
});
