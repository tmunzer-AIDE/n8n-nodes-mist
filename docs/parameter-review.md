# Phase 5B — path and query validation review

Generated from Mist 2611.1.5 by npm run generate. [Per-rule evidence](../generated/parameter-review.json) · [Phase 5A checks](parameter-validation-coverage.md)

Scanned 1583 effective path and 2390 query parameters across 1093 operations. Found 806 review entries across 224 operations. The node enforces 87 Phase 5B checks across 39 operations and provides 302 advisory warnings across 202 operations.

One entry represents one rule on one operation. A time pair or troubleshooting target counts once. A parameter can have several independent rules. The scan covers array uniqueness, list and wildcard syntax, prose enums, explicit filter conditions and selected time and availability wording. It is not a complete interpretation of free text.

| Recommendation | Entries | Operations |
| --- | ---: | ---: |
| OAS blocking rules | 69 | 22 |
| Advisory warnings | 299 | 201 |
| Implemented CSV controls | 25 | 6 |
| Semantic blocking rules | 18 | 17 |
| Semantic warnings | 3 | 3 |
| Remaining override candidates | 0 | 0 |
| Manual or server-side | 384 | 200 |
| Already enforced list cases | 8 | 8 |

Preview and API Request check resolved values before dispatch. Only documented CSV filters apply wildcard restrictions per token. JSON rows identify compiled checks and reviewed exclusions. The Phase 5A NameID exclusion remains active. Advisories appear in Request Preview and execution hints without changing the query or blocking dispatch. The semantic policies in `oas/api-overrides.json` are checked against the pinned OAS.

Evaluate resolved inputs only. Preserve omission, zero, false, wildcard spelling and saved scalar controls. Friendly date controls already enforce ordering. The time review concerns manual input. Applicability warnings compare supplied values only and never inject defaults. Runtime ownership, entitlements and unannotated identifiers remain outside the scan.

Of 57 explicit suffix restrictions, 24 apply to CSV filters. Typed list conflicts affect 13 integer and 11 boolean parameters. The reusable policies in `oas/api-overrides.json` require explicit CSV evidence. Select one input per filter. Lists serialize once under the original parameter name.

## OAS blocking rules

| Rule | Entries | Operations | Recommendation |
| --- | ---: | ---: | --- |
| unique | 7 | 7 | Reject duplicate strings in uniqueItems arrays. Compare exactly and preserve order. |
| single | 4 | 2 | Reject a comma only. Keep partial MACs, wildcards and opaque IDs intact. |
| integerText | 1 | 1 | Check decimal integer tokens, including zero, in documented CSV text. Keep single values and original spelling. |
| suffix | 57 | 17 | Reject only a leading `*` followed by nonempty text without another `*`. Preserve `prefix*`, `*contains*` and unspecified forms. Check individual tokens only for explicit CSV. |

- unique — `getOrg128TRegistrationCommands` · `asset_ids`
- unique — `getOrgSsrRegistrationCommands` · `asset_ids`
- unique — `searchMspOrgs` · `usage_types`
- unique — `searchOrgNacClientEvents` · `resp_attrs`
- unique — `searchOrgNacClients` · `usermac_label`
- unique — `searchSiteNacClientEvents` · `resp_attrs`
- unique — `searchSiteNacClients` · `usermac_label`
- single — `searchOrgNacClientEvents` · `site_id`, `mac`
- single — `searchOrgNacClients` · `mac`, `site_id`
- integerText — `searchOrgWirelessClientEvents` · `reason_code`
- suffix — `countOrgWirelessClients` · `mac`, `hostname`
- suffix — `searchOrgDevices` · `ext_ip`, `hostname`, `ip`, `lldp_port_id`, `lldp_system_desc`, `lldp_system_name`, `mac`, `model`
- suffix — `searchOrgInventory` · `model`
- suffix — `searchOrgMxEdges` · `hostname`, `model`
- suffix — `searchOrgNacClients` · `family`, `hostname`, `mac`, `mfg`
- suffix — `searchOrgSites` · `name`
- suffix — `searchOrgUserMacs` · `mac`
- suffix — `searchOrgWanClientEvents` · `mac`, `hostname`, `ip`, `mfg`
- suffix — `searchOrgWanClients` · `hostname`, `ip`, `network`
- suffix — `searchOrgWiredClients` · `mac`, `text`
- suffix — `searchOrgWirelessClients` · `hostname`, `ip`, `mac`, `text`, `username`
- suffix — `searchSiteDevices` · `ext_ip`, `hostname`, `ip`, `lldp_port_id`, `lldp_system_desc`, `lldp_system_name`, `mac`, `model`
- suffix — `searchSiteNacClientEvents` · `text`
- suffix — `searchSiteNacClients` · `family`, `hostname`, `mac`, `mfg`, `text`
- suffix — `searchSiteWanClientEvents` · `mac`, `hostname`
- suffix — `searchSiteWanClients` · `hostname`, `ip`, `network`
- suffix — `searchSiteWirelessClients` · `hostname`, `ip`, `mac`, `text`, `username`

## Advisory warnings

| Rule | Entries | Operations | Recommendation |
| --- | ---: | ---: | --- |
| vocabulary | 22 | 18 | Extract only the explicit enum clause. Warn on unknown tokens without closing an extensible string field. |
| applicability | 81 | 10 | Warn on explicit driver mismatch only. A filter description does not require the filter or its driver. |
| order | 196 | 196 | Compare only two explicit whole epoch seconds. Warn if end precedes start. Do not infer relative units or reject equal bounds. |

- vocabulary — `countOrgDevices` · `managed`
- vocabulary — `countOrgMarvisClientEvents` · `distinct`
- vocabulary — `countOrgMarvisClientsStats` · `distinct`
- vocabulary — `countSiteMarvisConfigActions` · `distinct`
- vocabulary — `getOrgInventory` · `type`
- vocabulary — `listOrgDevicesStats` · `status`
- vocabulary — `listOrgNacTags` · `type`, `match`
- vocabulary — `searchOrgAlarms` · `group`, `severity`
- vocabulary — `searchOrgInventory` · `status`
- vocabulary — `searchOrgJsiPbn` · `customer_risk`
- vocabulary — `searchOrgPeerPathStats` · `type`
- vocabulary — `searchOrgSwOrGwPorts` · `device_type`
- vocabulary — `searchOrgWiredClients` · `source`
- vocabulary — `searchOrgWirelessClientEvents` · `key_mgmt`, `proto`, `band`
- vocabulary — `searchOrgWirelessClients` · `band`
- vocabulary — `searchOrgWirelessClientSessions` · `band`
- vocabulary — `searchSiteIotEndpoints` · `type`
- vocabulary — `searchSiteWirelessClients` · `band`
- applicability — `countOrgDevices` · `managed`
- applicability — `countOrgSwOrGwPorts` · `stp_state`, `stp_role`, `auth_state`
- applicability — `countSiteSwOrGwPorts` · `stp_state`, `stp_role`, `auth_state`
- applicability — `countSiteZoneSessions` · `scope_id`
- applicability — `searchOrgDevices` · `band_24_channel`, `band_5_channel`, `band_6_channel`, `band_24_bandwidth`, `band_5_bandwidth`, `band_6_bandwidth`, `band_24_power`, `band_5_power`, `band_6_power`, `clustered`, `eth0_port_speed`, `evpntopo_id`, `last_config_status`, `lldp_mgmt_addr`, `lldp_port_id`, `lldp_system_desc`, `lldp_system_name`, `mxedge_id`, `mxedge_ids`, `mxtunnel_status`, `node`, `node0_mac`, `node1_mac`, `power_constrained`, `radius_stats`, `t128agent_version`
- applicability — `searchOrgSwOrGwPorts` · `auth_state`, `stp_state`, `stp_role`
- applicability — `searchOrgTunnelsStats` · `mxcluster_id`, `wxtunnel_id`, `ap`, `mac`, `node`, `peer_ip`, `peer_host`, `ip`, `tunnel_name`, `protocol`, `auth_algo`, `encrypt_algo`, `ike_version`, `up`
- applicability — `searchSiteDevices` · `band_24_channel`, `band_5_channel`, `band_6_channel`, `band_24_bandwidth`, `band_5_bandwidth`, `band_6_bandwidth`, `band_24_power`, `band_5_power`, `band_6_power`, `clustered`, `eth0_port_speed`, `evpntopo_id`, `last_config_status`, `lldp_mgmt_addr`, `lldp_port_id`, `lldp_system_desc`, `lldp_system_name`, `mxedge_id`, `mxedge_ids`, `mxtunnel_status`, `node`, `node0_mac`, `node1_mac`, `power_constrained`, `radius_stats`, `t128agent_version`
- applicability — `searchSiteSwOrGwPorts` · `auth_state`, `stp_state`, `stp_role`
- applicability — `searchSiteZoneSessions` · `scope_id`

## Implemented CSV controls

| Rule | Entries | Operations | Recommendation |
| --- | ---: | ---: | --- |
| typedCsv | 24 | 5 | Use the separate list input for documented integer or boolean CSV. The original scalar input keeps its type. |
| enumCsv | 1 | 1 | Select multiple declared fields or All Fields (`*`) by itself. The original dropdown remains available. |

- typedCsv — `searchOrgAssets` · `beam`, `rssi`
- typedCsv — `searchOrgDevices` · `band_24_channel`, `band_5_channel`, `band_6_channel`, `band_24_bandwidth`, `band_5_bandwidth`, `band_6_bandwidth`, `band_24_power`, `band_5_power`, `band_6_power`, `eth0_port_speed`
- typedCsv — `searchOrgJsiAssetsAndContracts` · `claimed`, `has_support`
- typedCsv — `searchOrgNacClientEvents` · `vlan`, `random_mac`
- typedCsv — `searchOrgSites` · `analytic_enabled`, `asset_enabled`, `honeypot_enabled`, `locate_unconnected`, `mesh_enabled`, `rogue_enabled`, `rtsa_enabled`, `vna_enabled`
- enumCsv — `getSiteSleImpactSummary` · `fields`

## Semantic blocking rules

| Rule | Entries | Operations | Recommendation |
| --- | ---: | ---: | --- |
| namedUuid | 4 | 3 | Check every comma-separated UUID after resolving the selector or manual value. |
| scope | 11 | 11 | Match site scope to the path site. Use a device UUID for AP, switch and gateway scopes or a compact MAC for clients. |
| subject | 2 | 2 | Check a compact client or asset MAC or an SDK client UUID. Keep untyped users manual. |
| target | 1 | 1 | Require a MAC or a site ID. Both may be supplied. |

- namedUuid — `listSiteAllGuestAuthorizations` · `wlan_id`
- namedUuid — `listSiteAllGuestAuthorizationsDerived` · `wlan_id`
- namedUuid — `searchOrgAssets` · `ibeacon_uuid`, `altbeacon_uuid`
- scope — `getSiteSleClassifierDetails` · `scope_id`
- scope — `getSiteSleClassifierSummaryTrend` · `scope_id`
- scope — `getSiteSleHistogram` · `scope_id`
- scope — `getSiteSleImpactSummary` · `scope_id`
- scope — `getSiteSleSummary` · `scope_id`
- scope — `getSiteSleSummaryTrend` · `scope_id`
- scope — `getSiteSleThreshold` · `scope_id`
- scope — `listSiteSleMetricClassifiers` · `scope_id`
- scope — `listSiteSlesMetrics` · `scope_id`
- scope — `replaceSiteSleThreshold` · `scope_id`
- scope — `updateSiteSleThreshold` · `scope_id`
- subject — `countSiteZoneSessions` · `user`
- subject — `searchSiteZoneSessions` · `user`
- target — `troubleshootOrg` · `mac`, `site_id`

## Semantic warnings

| Rule | Entries | Operations | Recommendation |
| --- | ---: | ---: | --- |
| membership | 1 | 1 | Warn if the explicit CSV driver omits the required type. Mixed types are allowed. |
| metric | 1 | 1 | Warn when a switch MAC is supplied without its documented metric type. |
| window | 1 | 1 | Warn on recognizable bounds outside the rolling lookback, allowing for clock skew. Preserve unsupported time expressions. |

- membership — `listOrgNacTags` · `match`
- metric — `getSiteSwitchesMetrics` · `switch_mac`
- window — `troubleshootOrg` · `start`, `end`

## Manual or server-side

| Rule | Entries | Operations | Recommendation |
| --- | ---: | ---: | --- |
| array | 1 | 1 | Item types already checked. No uniqueness constraint. Allow duplicates. |
| wildcard | 8 | 4 | Wildcard support alone does not establish a forbidden search form. |
| textList | 177 | 55 | Free text, wildcard, or open list. No universal token grammar, escaping or empty-element rule. |
| example | 2 | 1 | A comma in an example alone does not establish list syntax. |
| intent | 1 | 1 | Target intent cannot be inferred reliably from optional filters. |
| availability | 15 | 11 | Result availability, feature support, or live device state is determined by Mist. |
| range | 180 | 180 | No documented precedence or exclusion between duration and explicit bounds. Keep manual combinations and relative expressions. |

## Already enforced list cases

| Rule | Entries | Operations | Recommendation |
| --- | ---: | ---: | --- |
| covered | 8 | 8 | Phase 5A or an existing enum already checks this syntax. |

- covered — `countSiteCalls` · `rating`
- covered — `getOrgInventory` · `site_id`
- covered — `listOrgDeviceProfiles` · `type`
- covered — `listOrgDevicesStats` · `type`
- covered — `searchOrgDevices` · `mxedge_id`
- covered — `searchOrgInventory` · `site_id`
- covered — `searchOrgNacClientEvents` · `nacrule_id`
- covered — `searchOrgWirelessClientEvents` · `nacrule_id`
