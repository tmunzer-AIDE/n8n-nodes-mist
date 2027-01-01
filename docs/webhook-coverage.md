# Inbound Mist webhook coverage

OAS 2611.1.5 covers 30 JSON POST topics. 6 need additional envelope checks. All declare both signature headers and HTTP 200. Only v2 is intended for verification.

Inbound definitions alone grant no subscription rights. See [managed candidates](webhook-registration.md). Event fields are output hints. Preserve unknown attributes and original timestamps. A missing scope ID is not proof of ownership.

[Contracts and field help](../generated/webhook-coverage.json) · [Synthetic deliveries](../generated/webhook-fixtures.json)

| Wire topic | Purpose | Event fields | Required scope IDs | Additional envelope checks | Nullable event IDs | Example ID mismatches |
| --- | --- | ---: | --- | --- | --- | --- |
| alarms | Event | 14 | org_id, site_id | None | None | None |
| asset-raw-rssi | Event | 16 | None | None | None | None |
| audits | Event | 12 | org_id | None | site_id | None |
| client-info | Event | 6 | None | events, topic | None | None |
| client-join | Event | 15 | org_id, site_id | None | None | None |
| client-latency | Event | 12 | None | events, topic | None | None |
| client-sessions | Event | 24 | org_id, site_id | None | None | None |
| device-events | Event | 34 | org_id | None | None | None |
| device-updowns | Event | 8 | org_id, site_id | None | None | None |
| discovered-raw-rssi | Event | 16 | org_id, site_id | events | None | None |
| guest-authorizations | Event | 20 | None | events, topic | None | None |
| location | Event | 19 | site_id | None | None | None |
| location-asset | Event | 16 | None | None | None | None |
| location-centrak | Event | 10 | None | None | None | None |
| location-client | Event | 8 | None | None | None | None |
| location-sdk | Event | 8 | None | None | None | None |
| location-unclient | Event | 8 | None | None | None | None |
| minis-application | Event | 12 | None | None | None | None |
| minis-reachability | Event | 14 | None | None | None | None |
| mxedge-events | Event | 18 | None | None | None | None |
| nac-accounting | Event | 15 | None | events, topic | None | None |
| nac-events | Event | 28 | None | events, topic | None | None |
| occupancy-alerts | Event | 4 | site_id | None | None | None |
| ping | Diagnostic | 4 | site_id | None | None | None |
| rssizone | Event | 7 | site_id | None | None | site_id |
| sdkclient-scan-data | Event | 9 | site_id | None | None | None |
| site-sle | Event | 4 | None | None | None | None |
| wifi-conn-raw | Event | 9 | None | None | None | None |
| wifi-unconn-raw | Event | 8 | None | None | None | None |
| zone | Event | 10 | site_id | None | None | None |
