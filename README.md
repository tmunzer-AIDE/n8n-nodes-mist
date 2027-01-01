# Juniper Mist for n8n

Build workflows that read or change a Mist network, receive signed events and follow live updates. This independent community package is a release candidate for self-hosted evaluation. It has not been submitted for n8n verification.

| Add this node | Use it to |
| --- | --- |
| **Juniper Mist** | Preview or run 1,093 REST operations and eight guided webhook diagnostics. Three OAuth operations support Preview only. |
| **Juniper Mist Trigger** | Receive signed HTTP POST deliveries for 29 event topics and diagnostic pings. |
| **Juniper Mist WebSocket Trigger** | Subscribe to one of 14 continuous channels, with optional batching. |

## Install

Use a disposable self-hosted n8n instance first. The release tests target n8n 3.7.5. The development build uses Node.js 24 or 26. Before publication, build the candidate from this repository with `npm ci --ignore-scripts` followed by `npm run release:pack`. From the n8n user's `.n8n/nodes` directory, install the resulting archive with `npm install --ignore-scripts --legacy-peer-deps /absolute/path/to/package.tgz`. Restart each n8n process and search for **Juniper Mist**.

After publication, self-hosted administrators can install `n8n-nodes-mist` under **Settings → Community nodes** where enabled. Do not install two versions of the integration together.

## Preview a request

1. Add **Manual Trigger**, then **Juniper Mist**. Create a **Mist Token API** credential. Select the exact Mist cloud for your account and enter a [Mist API token](https://www.juniper.net/documentation/us/en/software/mist/automation-integration/topics/task/create-token-for-rest-api.html) with the minimum permissions you need. The default organization ID is optional.
2. Keep **Mode → Preview**. Pick a scope, resource and operation. To inspect an organization, select **Organization → Sites → List** and supply the organization ID. Use **By ID** for manual entry. **Load Resource Lists** and credential testing make real reads.
3. Execute the step. **Request Preview** shows the unsent request. **Mock Response** produces synthetic output for downstream testing. You can also choose both. Connected nodes can still run, including writes.
4. To contact Mist, choose **API Request**. Check the target, filters and inputs. Use **Return All** only where supported. **Full Response** includes completeness information. A limit can leave results incomplete.
5. For supported writes, provide Raw JSON or select fields in Simplified mode. Confirm the selected action explicitly and leave Retry On Fail off. If a change times out, inspect Mist before trying again.

## Try a workflow

Import one of the inactive JSON files in the repository. They contain synthetic identifiers and no credential bindings. Select your credential after importing. Replace sample IDs before any live use.

| Example | What to expect |
| --- | --- |
| [REST Preview](examples/installed/rest.json) | An unsent country-code request and a synthetic response |
| [Check a webhook](examples/installed/diagnostics.json) | Offline setup preview. A live check verifies ownership and callback configuration. |
| [Signed events](examples/installed/webhook.json) | Manual registration for alarms, device events and signed pings |
| [Offline updates](examples/installed/stream.json) | Three sample updates with simulated recovery during manual testing |

[REST editor](docs/images/rest.png) · [Diagnostics editor](docs/images/diagnostics.png) · [Webhook editor](docs/images/webhook.png) · [Stream editor](docs/images/stream.png)

## Receive events

For [webhooks](docs/mist-trigger.md), start with **Manual** registration and a **Mist Webhook Signing Secret API** credential. Configure the matching scope, topic selection, HTTPS URL and secret in Mist. **Managed** registration uses a dedicated **Mist Managed Webhook API** credential. Activation and deactivation can create and delete the owned webhook. Run **Webhook Diagnostics** in a separate workflow. Sending a ping can start the receiver.

**Suppress Duplicate Deliveries** under webhook **Additional Options** acknowledges repeated identical signed bodies for five minutes on one worker. Leave it off when identical events matter.

For [WebSockets](docs/websocket-trigger.md), use **Mist Token API**. A manual test defaults to an offline sample. Publishing opens a live subscription. Reconnection cannot recover all missed updates. Avoid activating duplicate listeners.

## Troubleshooting and limits

- **No choices** — check the selected cloud, list opt-in, scope and permissions. Reselect dependent fields after changing parents. Some name and ID lists reuse results for up to ten seconds.
- **No webhook delivery** — compare the exact HTTPS URL and topic, then inspect delivery history. An accepted ping alone does not establish delivery.
- **No stream data** — verify subscription access and activity in the selected scope. An idle channel can be valid.
- **Sensitive data** — Preview and API Request mask recognized secrets in JSON by default. To use a generated password or registration command downstream, enable **Additional Options → Include Secrets in Output** in API Request. This exposes values to execution history. Limit retention and access. Literal inputs, files, free text and unknown fields can still contain secrets.

The generator uses [Mist OpenAPI 2611.1.5](oas/source.json). Coverage describes implemented contracts. Device behavior, tenant permissions, production callbacks and live stream delivery depend on your environment. See the [API reference](https://www.juniper.net/documentation/us/en/software/mist/api/http/), [coverage reports](docs/api-action-coverage.md), [known schema issues](docs/oas-issues.md), [changes](CHANGELOG.md), [security guidance](SECURITY.md) and [contributor guide](CONTRIBUTING.md).

## License

[MIT](LICENSE). The Mist schema has its [own MIT notice](oas/LICENSE), included as `dist/MIST-OAS-LICENSE`. The upstream n8n picker test fixture is covered by its [separate license](tests/fixtures/N8N-LICENSE.md) and excluded from npm.
