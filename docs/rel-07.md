# REL-07 release validation

The release candidate is `n8n-nodes-mist@1.0.0-rc.1`, generated from Mist OpenAPI 2611.1.5. All Mist traffic in these checks used synthetic data on loopback inside disposable containers with external networking disabled. Public identity is deferred. This candidate remains unpublished.

## Changes and evidence

| Phase | Result |
| --- | --- |
| A | CI uploads the exact path emitted after the manifest, entry points and repeat packing checks pass. Both GitHub workflows pass actionlint. Both npm audits reported zero vulnerabilities after updating release-tool overrides. |
| B | Only generated JSON in the staging directory is compacted. The pack check compares every compacted file with its parsed build input and verifies the 65-file archive. |
| C | One REST node retains all 1,093 operations, scope-qualified identifiers, confirmation routes, dependent-selection warnings and payload guidance. API descriptions moved to picker options. |
| D | The generator identified sensitive success paths for 144 operations. Items and Full Response mask recognized JSON secrets by default, including in previously saved nodes. **Include Secrets in Output** permits downstream use. The configured API token stays masked in JSON. Unknown fields, free text, files, literal inputs and trigger events still require restricted access. See the [sensitivity inventory](response-sensitivity.md) for broader risks. |
| E | Safe reads retry selected transient socket failures and HTTP 429, 502, 503 and 504 within three attempts and the existing deadlines. A dropped second page produced requests for pages 1, 2 and 2. Guarded reads and mutations remain single dispatch. |
| F | All ten queued updates survived a recoverable disconnect. Old and new connection generations stay in separate batches. Webhook duplicate suppression is off by default. When enabled it acknowledges identical verified deliveries for five minutes with a bounded 4,096-entry cache in each process. It cannot provide durable replay prevention. |
| G | Of 171 paginated operations, only `listOrgIssuedClientCertificates` has verified OAS evidence for increasing automatic requests to 1,000. Others retain the previous page policy. The 10,000-record, 100-page, 10 MB and two-minute budgets still apply. The editor reused one site read for three search terms. The ten-second cache covers simple name and ID projections only, with isolation by credential, cloud, operation and parents. Permission and ownership checks stay fresh. |
| H | Pagination strategies share request budgets and completeness checks. Header, linked, cursor, total and empty-termination handlers own the specific continuation tests. Seven fixture and audit helpers now live in `scripts/lab/`. Development reports and lab code stay outside npm. |
| I | Generation, TypeScript, source discovery, offline operation evidence, OAS issue checks and the build passed. Node 24.24.0 and 26.15.1 each passed 463 tests. The clean Node 24 run installed both dependency trees from lockfiles. |

## Size and timing

| Metric | Staged baseline | REL-07 |
| --- | ---: | ---: |
| Installed file bytes | 33,637,073 | 14,891,107 |
| Compressed archive bytes on Node 26 | 2,267,053 | 1,753,178 |
| Action properties | 6,257 | 5,177 |
| Serialized action definition bytes | 7,295,831 | 7,068,907 |
| Median construction per node in paired run | 48.86 ms | 21.64 ms |

The paired run alternated baseline and updated definitions on the same isolated n8n 3.7.5 host. Each sample constructed a three-node Workflow with a constants preview, organization site list and site WLAN preview. Four warm-up pairs preceded 30 measured pairs. Separately, a running editor profile using served node definitions measured 41.8 ms per node over 20 workflows. These are local workflow construction measurements. Browser rendering and production throughput were outside the benchmark.

## Installed checks

Both n8n 2.50.19 (compatibility only) and 3.7.5 passed installed REST workflows for versions 1 and 1.1, including masked PSKs, explicit access, onboarding commands, confirmed actions, saved filters, pagination, retries and diagnostics. Both passed managed registration and cleanup, 30 signed webhook topics with 64 expected executions, and 14 continuous WebSocket channels with recovery, restart and cleanup. Both upgraded the 0.7.0 and 0.8.18 prototype fixtures and retained saved parameters, credential references and connections through the package migration. The 3.7.5 deployment profile also passed secure cookie, callback origin, empty database, icon, node discovery and host HTTP dependency checks.

An additional isolated 3.7.5 run exercised the relocated CRUD helpers. It passed filtered lifecycle restoration, six pagination batches including organization and site PSKs, ten configuration families on the two node versions and six interrupted or unsafe scenarios. Lost POST, PUT and DELETE responses, changed ownership, duplicate results and changed revisions all halted the affected lifecycle.

## Release blockers

The official n8n linter reports two author errors and ten warnings. The official scanner reports the same two errors in source and packaged metadata and eleven warnings, also reproduced with the extracted archive. Nine warnings concern primary controls kept visible in the editor. The homepage warning is counted twice by the scanner. No checks were disabled.

The publication guard rejected missing author name, email, HTTPS homepage, matching GitHub repository and approved tag workflow as intended. No remote, commit, tag, hosted CI run, npm publication or verification submission was created. Follow the [release procedure](releasing.md) after those details are approved. Registry provenance and attested source checks require a published package.

Both builds packed deterministically within their runtime. Compression differs between Node versions. The SHA-256 of the uncompressed tar stream is identical on both builds, `34f5f9a9f2a1a0290c3360d7cdb4dab108f5f8ad22a74eed3f66c6cdb184ec7a`.
