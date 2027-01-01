# Object-reference gaps

Generated alongside [selector coverage](object-reference-coverage.md). Do not hand-edit.

The [full report](../generated/object-reference-gaps.json) lists 339 unbound ID-like field occurrences in generated body controls and query parameters. JSON-only interiors are outside this scan. Categories guide review and never enable lookups.

**0 fields have follow-up work.** The other 339 are intentionally manual, restricted, external or ordinary configuration values. The JSON report retains the original category and blocker alongside the review disposition.

| Group | Root body | Nested body | Query | Total |
| --- | ---: | ---: | ---: | ---: |
| Intentionally manual identifiers | 13 | 1 | 2 | 16 |
| OAS restrictions | 4 | 2 | 0 | 6 |
| External service and identity provider identifiers | 22 | 89 | 2 | 113 |
| Configuration, protocol and transient values | 37 | 166 | 1 | 204 |

## Intentionally manual identifiers

| Field | Count | Example | Reason or next check |
| --- | ---: | --- | --- |
| `alarmtemplate_id` | 1 | createMspOrg (body, `alarmtemplate_id`) | No owning organization exists yet |
| `alarmtemplate_id` | 1 | createOrg (body, `alarmtemplate_id`) | No owning organization exists yet |
| `asset_ids` | 1 | getOrg128TRegistrationCommands (query, `asset_ids`) | Router registration assets are not BLE assets |
| `asset_ids` | 1 | getOrgSsrRegistrationCommands (query, `asset_ids`) | Router registration assets are not BLE assets |
| `device_id` | 1 | activateSdkInvite (body, `device_id`) | Activation identifier supplied by the registering device |
| `org_id` | 1 | suppressOrgAlarm (body, `applies.org_id`) | Scope and targeting evidence conflict. |
| `orggroup_ids` | 1 | createOrg (body, `orggroup_ids`) | No verified MSP parent for the new organization. |
| `port_id` | 1 | clearSiteDeviceMacTable (body, `port_id`) | Port statistics cannot establish the intended MAC clearing scope. |
| `port_id` | 1 | clearSiteSsrArpCache (body, `port_id`) | No verified mapping to the target ARP interface and HA node. |
| `port_id` | 1 | releaseSiteDeviceDhcpLease (body, `port_id`) | Interface statistics do not identify eligible active DHCP leases. |
| `port_id` | 1 | releaseSiteSsrDhcpLease (body, `port_id`) | No verified active lease and SSR node mapping. |
| `port_id` | 1 | triggerSiteDeviceSyntheticTest (body, `port_id`) | No verified mapping to eligible SSR speed test interfaces. |
| `routertemplate_id` | 1 | createOrgSiteTemplate (body, `routertemplate_id`) | The site template schema lacks readable owner and target IDs. Gateway templates are a separate resource. |
| `routertemplate_id` | 1 | updateOrgSiteTemplate (body, `routertemplate_id`) | The site template schema lacks readable owner and target IDs. Gateway templates are a separate resource. |
| `tag_id` | 1 | createOrgAsset (body, `tag_id`) | No verified BLE tag collection |
| `tag_id` | 1 | createSiteAsset (body, `tag_id`) | No verified BLE tag collection |

## OAS restrictions

| Field | Count | Example | Reason or next check |
| --- | ---: | --- | --- |
| `site_ids` | 4 | createOrgUserMac (body, `site_ids`) | Array items marked read-only by OAS |
| `template_id` | 2 | createSiteWxRule (body, `template_id`) | Organization-only field |

## External service and identity provider identifiers

| Field | Count | Example | Reason or next check |
| --- | ---: | --- | --- |
| `telstra_client_id` | 7 | createOrgSecPolicy (body, `wlans.portal.telstra_client_id`) | External integration identifier |
| `amazon_client_id` | 6 | createOrgSecPolicy (body, `wlans.portal.amazon_client_id`) | External integration identifier |
| `azure_client_id` | 6 | createOrgSecPolicy (body, `wlans.portal.azure_client_id`) | External integration identifier |
| `azure_tenant_id` | 6 | createOrgSecPolicy (body, `wlans.portal.azure_tenant_id`) | External integration identifier |
| `broadnet_user_id` | 6 | createOrgSecPolicy (body, `wlans.portal.broadnet_user_id`) | External integration identifier |
| `client_id` | 6 | addOrgOauthAppAccounts (body, `account_jamf_config.client_id`) | External account or wayfinding identifier |
| `facebook_client_id` | 6 | createOrgSecPolicy (body, `wlans.portal.facebook_client_id`) | External integration identifier |
| `google_client_id` | 6 | createOrgSecPolicy (body, `wlans.portal.google_client_id`) | External integration identifier |
| `map_id` | 6 | createInstallerMap (body, `wayfinding.micello.map_id`) | External wayfinding provider map ID |
| `microsoft_client_id` | 6 | createOrgSecPolicy (body, `wlans.portal.microsoft_client_id`) | External integration identifier |
| `puzzel_service_id` | 6 | createOrgSecPolicy (body, `wlans.portal.puzzel_service_id`) | External integration identifier |
| `default_level_id` | 5 | createInstallerMap (body, `wayfinding.micello.default_level_id`) | External account or wayfinding identifier |
| `client_id` | 4 | exchangeOauthToken (body, `oauth_token_request_authorization_code.client_id`) | External integration identifier |
| `oauth_cc_client_id` | 4 | createMspSso (body, `oauth_cc_client_id`) | External integration identifier |
| `oauth_ropc_client_id` | 4 | createMspSso (body, `oauth_ropc_client_id`) | External integration identifier |
| `oauth_tenant_id` | 4 | createMspSso (body, `oauth_tenant_id`) | External integration identifier |
| `oauth2_client_id` | 4 | createOrgWebhook (body, `oauth2_client_id`) | External integration identifier |
| `vostio_network_id` | 4 | createOrgDeviceProfile (body, `deviceprofile_ap.zigbee_config.vostio_network_id`) | Vostio network netId, not a Mist network UUID. |
| `cp_api_id` | 2 | setupOrgCradlepointConnectionToMist (body, `cp_api_id`) | Identifier supplied by the linked service or identity provider |
| `customer_id` | 2 | addOrgOauthAppAccounts (body, `account_crowdstrike_config.customer_id`) | External account or wayfinding identifier |
| `ecm_api_id` | 2 | setupOrgCradlepointConnectionToMist (body, `ecm_api_id`) | Identifier supplied by the linked service or identity provider |
| `org_id` | 2 | updateOrgSettings (body, `jcloud.org_id`) | Identifier supplied by the linked service or identity provider |
| `access_id` | 1 | updateSiteSettings (body, `iotproxy.visionline.access_id`) | Identifier supplied by the linked service or identity provider |
| `building_id` | 1 | importSiteWayfindings (body, `map_maze_map.building_id`) | MazeMap identifiers belong to the imported campus map. |
| `campus_id` | 1 | importSiteWayfindings (body, `map_maze_map.campus_id`) | MazeMap identifiers belong to the imported campus map. |
| `floor_id` | 1 | importSiteWayfindings (body, `map_maze_map.floor_id`) | MazeMap identifiers belong to the imported campus map. |
| `key_id` | 1 | addOrgOauthAppAccounts (body, `account_zdx_config.key_id`) | External account or wayfinding identifier |
| `name_id` | 1 | searchOrgPskPortalLogs (query, `name_id`) | Identifier supplied by the linked service or identity provider |
| `tsg_id` | 1 | addOrgOauthAppAccounts (body, `account_prisma_config.tsg_id`) | External account or wayfinding identifier |
| `venue_id` | 1 | importSiteWayfindings (body, `map_jibestream.venue_id`) | External account or wayfinding identifier |
| `zdx_org_id` | 1 | addOrgOauthAppAccounts (body, `account_zdx_config.zdx_org_id`) | External account or wayfinding identifier |

## Configuration, protocol and transient values

| Field | Count | Example | Reason or next check |
| --- | ---: | --- | --- |
| `vlan_id` | 56 | clearSiteDeviceMacTable (body, `vlan_id`) | VLAN configuration or filter value |
| `vlan_ids` | 34 | createOrgDeviceProfile (body, `deviceprofile_ap.switch_config.eth0.vlan_ids`) | VLAN configuration or filter value |
| `router_id` | 15 | createOrgDeviceProfile (body, `deviceprofile_gateway.router_id`) | Network or radio protocol identifier |
| `default_vlan_id` | 12 | createOrgSecPolicy (body, `wlans.dynamic_psk.default_vlan_id`) | VLAN configuration or filter value |
| `local_vlan_ids` | 12 | createOrgSecPolicy (body, `wlans.dynamic_psk.local_vlan_ids`) | VLAN configuration or filter value |
| `port_vlan_id` | 12 | createOrgDeviceProfile (body, `deviceprofile_ap.switch_config.eth0.port_vlan_id`) | VLAN configuration or filter value |
| `engine_id` | 9 | createOrgDeviceProfile (body, `deviceprofile_switch.snmp_config.engine_id`) | Network or radio protocol identifier |
| `additional_vlan_ids` | 7 | createOrgSecPolicy (body, `wlans.bonjour.additional_vlan_ids`) | VLAN configuration or filter value |
| `auth_servers_nas_id` | 6 | createOrgSecPolicy (body, `wlans.auth_servers_nas_id`) | Network or radio protocol identifier |
| `circuit_id` | 6 | createOrgSecPolicy (body, `wlans.inject_dhcp_option_82.circuit_id`) | Network or radio protocol identifier |
| `default_vlan_ids` | 6 | createOrgSecPolicy (body, `wlans.dynamic_vlan.default_vlan_ids`) | VLAN configuration or filter value |
| `member_id` | 5 | createInstallerVirtualChassis (body, `members.member_id`) | Virtual chassis member number. |
| `remote_engine_id` | 5 | createOrgGatewayTemplate (body, `snmp_config.v3_config.usm.remote_engine_id`) | Network or radio protocol identifier |
| `extended_pan_id` | 4 | createOrgDeviceProfile (body, `deviceprofile_ap.zigbee_config.extended_pan_id`) | Network or radio protocol identifier |
| `pan_id` | 4 | createOrgDeviceProfile (body, `deviceprofile_ap.zigbee_config.pan_id`) | Network or radio protocol identifier |
| `upstream_port_vlan_id` | 4 | createOrgMxEdge (body, `tunterm_port_config.upstream_port_vlan_id`) | VLAN configuration or filter value |
| `sbd_vlan_id` | 2 | createOrgNetworkTemplate (body, `multicast_config.sbd_vlan_id`) | VLAN configuration or filter value |
| `allowed_vlan_ids` | 1 | updateSiteSettings (body, `rogue.allowed_vlan_ids`) | VLAN configuration or filter value |
| `peer_port_id` | 1 | searchSiteServicePathEvents (query, `peer_port_id`) | The service path search returns only a local port. |
| `session_id` | 1 | showSiteSsrAndSrxSessions (body, `session_id`) | Transient live device session |
| `session_ids` | 1 | clearSiteDeviceSession (body, `session_ids`) | Transient live device session |
| `src_vlan_id` | 1 | updateSiteSettings (body, `tunterm_monitoring.src_vlan_id`) | VLAN configuration or filter value |
