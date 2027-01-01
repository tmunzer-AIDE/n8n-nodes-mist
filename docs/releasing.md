# Release procedure

1. Verify the public repository `tmunzer-AIDE/n8n-nodes-mist` matches the manifest and confirm publishing access for the intended npm maintainer `tmunzer`. The author profile and repository use different GitHub accounts. Enable private security reports. Verify that the name is available and check for overlapping integrations.
2. Run the clean checks in [CONTRIBUTING.md](../CONTRIBUTING.md). Inspect both the source and tarball. Review any warnings. Require a passing hosted CI run. Verify the author name and email and check the packaged README links against the release tag.
3. Protect release tags and configure required reviewers for the GitHub environment named npm. Configure npm trusted publishing for owner `tmunzer-AIDE`, repository `n8n-nodes-mist`, workflow `publish.yml` and environment `npm` with direct publish permission. If the package does not exist yet, confirm the supported initial authorization with npm before tagging. Never store a token in the tree. See [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/).
4. With explicit release approval, update package and lockfile versions and the changelog together. Push the exact corresponding v-prefixed tag from the reviewed commit. The workflow runs CI, verifies repository identity and the tag, packs twice and uses GitHub OIDC and provenance. Prereleases use next. Stable releases use latest. Do not publish from a workstation.
5. Check registry integrity and scanner results for the exact published version, including provenance and the source commit. If propagation delays occur, run the read-only verification script with the original archive. Never retry a publish to correct a scan failure. Verify a fresh npm installation and examples before submitting through the [Creator Portal](https://creators.n8n.io/nodes). Follow the [n8n submission guidance](https://docs.n8n.io/connect/create-nodes/deploy-your-node/submit-community-nodes.md).

## GitHub protections

The [repository rules](https://github.com/tmunzer-AIDE/n8n-nodes-mist/settings/rules) require a pull request, resolved conversations and an up-to-date branch for main. Force pushes and deletion are blocked. As long as the owner is the only maintainer, a separate approving review is optional. The required checks are bound to GitHub Actions.

| Check | What must pass |
| --- | --- |
| build (24), build (26) | Tests, audits and reproducible packages |
| compliance | Source checks, release dependencies, official lint and scan |
| installed (compatibility) | Installed tests on the compatibility image |
| installed (deployment) | Deployment profile and installed tests on the deployment image |

CI runs on pull requests, pushes to main and manual dispatch. For a check rename, run the new jobs on the PR first, then replace the exact required contexts before merging. Keep the existing rules active during the migration. Require full action SHAs, read-only default workflow permissions and maintainer approval for external fork runs.

Two independent rules protect v* tags. The owner can create a tag, and nobody has an exception for modifying or deleting one. Verify the commit and version **before** tagging. A mistaken tag can consume the version even if preflight fails. Publish only a reviewed commit from main history.

The [npm environment](https://github.com/tmunzer-AIDE/n8n-nodes-mist/settings/environments) accepts only v* tags. After preflight and CI, the owner must check the commit, tag and CI results and manually approve deployment. The owner may review their own deployment, with administrator bypass disabled. When a second maintainer joins, arrange independent reviews before disabling self-review. GitHub releases are immutable after publication. GitHub protections do not grant npm publishing rights.
