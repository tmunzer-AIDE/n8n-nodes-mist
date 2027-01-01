# Mist Trigger setup

The receiver supports all [30 inbound topics](webhook-coverage.md) in OAS 2611.1.5. The picker lists 29 event topics. The separate **Emit Signed Pings** setting controls diagnostic output. Existing selections stay unchanged when the catalog grows.

The receiver matches exact wire names from the OAS, including `rssizone` and `minis-application`. Check availability and entitlements in Mist for your registration scope. A receiver contract alone cannot establish whether a given site or organization can subscribe.

## Manual registration (default)

1. Add **Juniper Mist Trigger** to a workflow. Create a **Mist Webhook Signing Secret API** credential for this registration. Choose Site or Organization. Enter the owning organization UUID and, for Site, the site UUID. Use a unique random signing secret per registration, including separate test registrations. Keep the Mist API token out of this credential.
2. Select the event topics you want, for example **Alarms** and **Device Events**. Each choice includes the Mist wire name in its description. Leaving Topics empty permits only connectivity checks. Use **Emit Signed Pings** to inspect pings in the workflow. By default a valid ping receives HTTP 200 without starting an execution.
3. For testing, start listening and copy the **Test URL**. For a published workflow, use its **Production URL**. In the [Mist portal](https://www.juniper.net/documentation/us/en/software/mist/automation-integration/topics/task/webhooks-add-portal.html) configure HTTP-POST at the matching scope with the same secret and topics, an externally reachable HTTPS URL and certificate verification enabled. Keep test and production bindings separate. The isolated demo is local only. Do not expose it to Mist.
4. Send a signed ping before relying on event deliveries. Use a separate diagnostic workflow or enable ping output only when downstream steps can handle it. Disable or remove the corresponding subscription in Mist when retiring a workflow. The node never creates, edits or deletes Mist registrations.

## Managed registration (opt in)

1. Use a public n8n installation you control. Create a **Mist Managed Webhook API** credential for this registration. Select the cloud and enter a least-privilege API token, a separate unique signing secret and the scope IDs. Set **Trusted Production Origin** to the exact HTTPS origin, for example `https://workflows.example.org`. Omit paths, credentials, query strings, port numbers and the trailing slash. Check public DNS, certificate validity and reachability yourself. The trigger checks the origin and production URL format locally. It does not resolve or probe the callback.
2. Select **Managed** and the managed credential you just created. Choose the registration scope, organization and site if applicable. These must exactly match the managed credential. Searching these lists makes read requests to Mist. Test listening never edits subscriptions.
3. Choose from [managed topic candidates](webhook-registration.md). The offline picker offers eight organization or 18 site candidates. Enable **Check Live Topic Availability** to filter them through a Mist capability read. Saved choices that no longer qualify stay visible as **Unavailable**. Remove them or use manual registration. No subscription changes occur in the picker. The trigger checks exact non-internal topic keys before creating a registration and requires positive organization support for organization registrations. Mist exposes no corresponding site flag. [Mist topic tables](https://www.juniper.net/documentation/us/en/software/mist/automation-integration/topics/concept/webhook-topics.html) inform the reviewed site exceptions. For this prototype use at most one location topic per site. Existing location subscriptions block another managed location registration. Use manual registration for raw data or topics with uncertain scope.
4. Enable **Confirm Creation and Cleanup** and publish. Publishing authorizes creation of one enabled HTTP-POST webhook with certificate verification, your secret and the production callback. Check activation status after publishing. n8n can finish publishing before the trigger activates. A Mist API success does not prove end-to-end delivery.
5. Unpublish before editing the binding, switching to Manual or rotating credentials. Manual mode never cleans up an existing managed registration. Check that Mist removed the webhook before publishing the replacement. The node only deletes a matching owned record. It never updates an existing registration in place or adopts a webhook by URL.

### Recovery

The node records the workflow and node IDs, scope, cloud, URL, topics, Mist ID and a random `n8n-` name marker in workflow static data. Never copy a registration to a new workflow. Use a fresh signing credential and webhook URL. Keep static data intact. Ownership is stored under the stable node ID, so renaming a migrated node keeps its binding. A copied workflow cannot reuse it. If static data is lost, inspect Mist for an orphan. A matching URL alone never establishes ownership.

Older records stored under the node name migrate on the first successful list and detail verification. Keep the original name and credentials until then. That first check establishes a local baseline and cannot detect a secret change made before migration. Confirm the original binding with an explicit signed ping.

**Credential changes.** On subsequent registration checks a keyed fingerprint ties the saved marker to the local signing secret and the managed credential ID. Neither the secret nor the API token is stored in workflow static data. Reuse stops if the secret changes or the credential is replaced. Restore the original credential reference for cleanup. If the secret changed within the original credential, explicitly unpublish and check that the owned subscription is gone before recreating it. This check runs at activation, not continuously. Mist-side secret changes and API-token refreshes within the same credential cannot be inferred from this fingerprint.

If activation or cleanup fails, inspect Mist at the intended scope. Compare the callback, ID, marker, topics and configuration with the saved binding. Never remove an unfamiliar registration. A conflicting or edited record requires operator review. If the registration was removed externally, explicitly republish after checking that the callback is unused. Startup never recreates missing records.

After an ambiguous creation the node looks for the exact marker and callback and verifies the detail record. If still unresolved, check Mist before trying again. After inspecting Mist, increase **Recovery Attempt** and explicitly republish to reconcile an interrupted write. Recovery can reuse a matching creation only with the original recorded receipt ID, marker, binding proof and verified remote details. If the POST receipt is missing, resolve the orphan manually first. Another creation requires verified absence. A pending delete is never retried automatically. If cleanup is unresolved, verify the record manually in Mist and remove it only after confirming ownership. Keep the workflow unpublished until resolved. A process crash before n8n saves state can require manual cleanup.

## Diagnose a webhook

Add **Juniper Mist** after a Manual Trigger in a separate workflow. Choose **Organization** or **Site**, then **Webhook Diagnostics**. Rebuild any earlier standalone diagnostic steps here. It works with both manual and managed subscriptions. Keep it separate from inbound events to avoid triggering a ping loop. It uses a Mist Token API credential. No signing secret is needed for this action.

1. Choose the scope, organization, site if applicable, and webhook. Use **By ID** or opt into **Load Resource Lists** for editor searches. Select the webhook registration ID in Mist, which is different from the n8n URL identifier.
2. **Preview** checks local inputs and shows the planned operation without contacting Mist. Choose **API Request** to run diagnostics.
3. **Check Setup** reads the scoped registration and topic capabilities. Paste the expected n8n URL to compare it with the registered callback. Review the reported issues, configured topics and available history topics. An empty issue list cannot prove that the shared secret matches, the URL is reachable or n8n is listening.
4. **Send Ping** requires the exact HTTPS URL from the Mist Trigger, **Confirm Ping**, a single input item and **Retry On Fail** disabled. A test URL works only during test listening. Use the actual registered URL. The action sends a single POST to Mist. It never calls the callback directly. An accepted POST can still be followed by failed delivery. If the result is ambiguous, inspect history before sending another ping.
5. **Delivery History** lists recent attempts for one topic over the last hour, six hours or 24 hours. History Size defaults to 50 entries and accepts limits from 1 to 100. **Delivery Counts** groups attempts by status. A false `complete` flag means completeness could not be established. The bounded count endpoint cannot prove that it returned every group.

The OAS supports history for `alarms`, `audits`, `device-updowns`, `occupancy-alerts` and `ping`. The action checks `has_delivery_results` on the selected cloud. A missing capability or empty window does not prove that the webhook failed. Outputs exclude HTTP headers, callback URLs, event payloads, response bodies and raw error text.

| Symptom | What to check |
| --- | --- |
| Mist API denies access | Verify the API cloud, token and permissions on the selected organization or site. |
| Delivery returns 401 | Match the signing secret and preserve the original request bytes and v2 signature through the proxy. |
| Delivery returns 403 | Compare the subscribed topic and owner IDs with the receiver selection and signing credential. |
| Delivery returns 404 or 410 | Check production publication or start the test listener for a separate test registration. |
| Delivery returns 413 or 415 | Check the proxy body limit, batch size, content type and compression. |
| Ping succeeds without a workflow execution | Valid pings are acknowledged silently by default. Enable **Emit Signed Pings** only if downstream steps can handle them. |
| Registration or cleanup is uncertain | Follow [Recovery](#recovery) before changing any Mist resource. Diagnostics never creates, edits or deletes registrations. |

## Delivery behavior

By default each accepted POST starts one execution. **One Item per Event** returns `{ "topic": "alarms", "event": { ... } }` for each event in order. **Intact Delivery** returns the signed JSON envelope as one item. Neither includes transport headers or the signing credential. Mist events can contain sensitive data. Limit execution retention and restrict access to workflow output. A 200 acknowledges receipt, not downstream success. Duplicate signed deliveries can start separate executions.

Enable **Additional Options → Suppress Duplicate Deliveries** to acknowledge repeated, byte-identical verified bodies with HTTP 200 without starting another execution. This also suppresses legitimate identical events and retries after downstream failure. Each process keeps up to 4,096 keyed fingerprints for five minutes, scoped to the receiver. Restart, eviction, another worker or a different body can allow duplicates. Keep downstream actions idempotent. This option cannot establish when a delivery was originally signed.

The receiver checks the v2 HMAC-SHA256 signature as 64 hex characters over the exact request bytes. [Juniper documents the algorithm](https://www.juniper.net/documentation/us/en/software/mist/automation-integration/topics/task/webhooks-add-portal.html) and [Hookdeck describes hex encoding](https://hookdeck.com/webhooks/platforms/guide-to-juniper-mist-webhooks-features-and-best-practices). Verification here used synthetic keys. Confirm the encoding with an authoritative Mist-signed sample before live rollout. Never rewrite JSON in a proxy. Reject compressed bodies and enforce size limits upstream too, since n8n reads the body before invoking the node.

The node preserves an explicit null site ID on organization audit events, where the event schema permits it. A site-bound delivery still requires any supplied site ID to match. Envelope IDs and other supplied owner IDs remain strict. A placeholder UUID in the RSSI zone example is flagged in [coverage](webhook-coverage.md) and never used as validation evidence.

The node accepts uncompressed UTF-8 JSON up to 1 MiB and 1–500 event objects. A malformed envelope, unsupported topic or contradictory organization or site UUID rejects the entire delivery. Organization bindings permit different valid site UUIDs. Missing IDs rely on the dedicated signing credential. No membership lookup or scope enrichment occurs. A reused secret defeats that isolation.

## Verify locally

After building the archive, run `npm run release:smoke -- trigger managed` for signed deliveries, diagnostics, opt-in selectors, rotation and recovery in network-disabled containers.
