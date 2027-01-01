# Contributing

Use Node.js 24 or 26 and npm. Run the following in a fresh checkout.

```sh
npm ci --ignore-scripts
npm ci --prefix release --ignore-scripts
npm run source:check
npm run check
npm run release:pack
npm run release:lint
npm run release:scan
npm run release:profile
npm run release:smoke
```

The last two commands require Docker Compose, OpenSSL and the pinned image. They run disposable instances without external networking. The suite called live uses a local HTTPS fixture. Never use a customer's credentials. Run a focused suite with `npm run release:smoke -- managed`. Reproduce the 2.x compatibility run by setting MIST_TEST_IMAGE to the exact digest in the CI workflow.

Edit TypeScript, generator scripts and reviewed exceptions. Run `npm run generate` and inspect generated diffs. The pin in `oas/source.json` records the downloaded checksum as `upstreamSha256` and the sanitized local checksum as `sha256`. Supply the upstream checksum to `--sha256`. The update tool removes credential-shaped example values before staging the schema. Keep the upstream bytes out of Git. The operation summaries and selected aggregate lab evidence under docs are offline regression inputs. They contain no account credentials and do not authorize any API call. The archived prototype packages under tests/fixtures/upgrade are checksum-pinned inputs to the upgrade tests.

For an API update, review `npm run oas:check` and `npm run oas:diff` before updating the pin. See the [stream guide](docs/websocket-trigger.md) for the separate WebSocket catalog. Avoid including raw recordings, local profiles or live test logs in a contribution.

See the [release procedure](docs/releasing.md) for publication and verification and the [REL-07 report](docs/rel-07.md) for local validation results.

Keep isolated host and fixture helpers in `scripts/lab/` and reports in the source checkout. Packaging follows compiled entry points, compacts generated JSON only in staging and verifies equality with the build. CI uploads the exact verified tarball returned by the release check.
