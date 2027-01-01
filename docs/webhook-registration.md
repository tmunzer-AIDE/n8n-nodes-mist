# Managed webhook registration

OAS 2611.1.5 · 8 organization candidates · 18 site candidates

Manual registration is the default. These candidates require a matching non-internal key from `listWebhookTopics`. Organization subscriptions also require `for_org=true`. Mist determines subscription entitlement. This report never grants access.

[Generated actions and policies](../generated/webhook-registration.json) · [Setup and recovery](mist-trigger.md)

## Diagnostics

Explicit ping is a confirmed POST. Delivery history and status counts require positive `has_delivery_results` evidence at run time.

- `pingOrgWebhook`, `searchOrgWebhooksDeliveries`, `countOrgWebhooksDeliveries` support diagnosis. History topics include alarms, audits, device-updowns, occupancy-alerts, ping.
- `pingSiteWebhook`, `searchSiteWebhooksDeliveries`, `countSiteWebhooksDeliveries` support diagnosis. History topics include alarms, audits, device-updowns, occupancy-alerts, ping.

## Registration candidates

| Wire topic | Organization | Site |
| --- | --- | --- |
| alarms | Candidate | Candidate |
| asset-raw-rssi | Manual | Manual |
| audits | Candidate | Candidate |
| client-info | Candidate | Candidate |
| client-join | Candidate | Candidate |
| client-latency | Manual | Candidate |
| client-sessions | Candidate | Candidate |
| device-events | Candidate | Candidate |
| device-updowns | Candidate | Candidate |
| discovered-raw-rssi | Manual | Manual |
| guest-authorizations | Manual | Candidate |
| location | Manual | Candidate, location conflict check |
| location-asset | Manual | Candidate, location conflict check |
| location-centrak | Manual | Candidate, location conflict check |
| location-client | Manual | Candidate, location conflict check |
| location-sdk | Manual | Candidate, location conflict check |
| location-unclient | Manual | Candidate, location conflict check |
| minis-application | Manual | Manual |
| minis-reachability | Manual | Manual |
| mxedge-events | Candidate | Candidate |
| nac-accounting | Manual | Manual |
| nac-events | Manual | Manual |
| occupancy-alerts | Manual | Candidate |
| ping | Diagnostic only | Diagnostic only |
| rssizone | Manual | Manual |
| sdkclient-scan-data | Manual | Candidate |
| site-sle | Manual | Manual |
| wifi-conn-raw | Manual | Manual |
| wifi-unconn-raw | Manual | Manual |
| zone | Manual | Manual |
