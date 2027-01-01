# Generated resource-selector coverage

Generated from the pinned OAS and [lookup overrides](../oas/resource-lookups.json). Do not hand-edit.

77 parameter types, 1532 path-field occurrences and 1027 actions have searchable selectors or numbered choices. Lookup availability is independent of action execution support. This measures generated coverage, not live Mist compatibility.

| Parameter | Covered / occurrences | Lookup sources | Remaining reason |
| --- | --- | --- | --- |
| org_id | 524 / 524 | organizations | — |
| site_id | 453 / 453 | listOrgSites | — |
| device_id | 88 / 88 | listSiteDevices, listSiteDevicesStats | — |
| msp_id | 50 / 50 | msps | — |
| map_id | 32 / 32 | listInstallerMaps, listSiteMaps | — |
| metric | 26 / 26 | listInsightMetrics, listSiteSlesMetrics | — |
| scope | 0 / 19 | — | Direct value, secret, metric or context-specific parameter |
| scope_id | 19 / 19 | Selected scope | — |
| device_mac | 18 / 18 | getOrgInventory, listInstallerListOfRecentlyClaimedDevices, listOrgJsiDevices, listOrgOtherDevices, listSiteDevices, listSiteMxEdges | — |
| mxedge_id | 18 / 18 | listOrgMxEdges, listOrgMxEdgesStats, listSiteMxEdges, listSiteMxEdgesStats | — |
| sso_id | 14 / 14 | listMspSsos, listOrgSsos | — |
| client_mac | 13 / 13 | listSiteWirelessClientsStats, searchOrgNacClients, searchOrgWiredClients, searchOrgWirelessClients, searchSiteCalls, searchSiteNacClients, searchSiteWiredClients, searchSiteWirelessClients, searchSiteWirelessClients + searchSiteWiredClients | — |
| upgrade_id | 12 / 13 | listOrgDeviceUpgrades, listOrgMxEdgeUpgrades, listOrgSsrUpgrades, listSiteDeviceUpgrades, listSiteMxEdgeUpgrades | No matching list operation |
| webhook_id | 12 / 12 | listOrgWebhooks, listSiteWebhooks | — |
| wlan_id | 12 / 12 | listOrgWlans, listSiteWlans | — |
| asset_id | 9 / 9 | listOrgAssets, listSiteAssets, listSiteAssetsStats | — |
| nacportal_id | 9 / 9 | listOrgNacPortals | — |
| site_name | 7 / 8 | listInstallerSites, listOrgSites | No matching list operation |
| psk_id | 7 / 7 | listOrgPsks, listSitePsks | — |
| wxtag_id | 7 / 7 | listOrgWxTags, listSiteWxTags | — |
| apitoken_id | 6 / 6 | listApiTokens, listOrgApiTokens | — |
| assetfilter_id | 6 / 6 | listOrgAssetFilters, listSiteAssetFilters | — |
| evpn_topology_id | 6 / 6 | listOrgEvpnTopologies, listSiteEvpnTopologies | — |
| guest_mac | 6 / 6 | listOrgGuestAuthorizations, listSiteAllGuestAuthorizations | — |
| pskportal_id | 6 / 6 | listOrgPskPortals | — |
| sdkinvite_id | 6 / 6 | listSdkInvites | — |
| uisetting_id | 6 / 6 | listOrgUiSettings, listSiteUiSettings | — |
| wxrule_id | 6 / 6 | listOrgWxRules, listSiteWxRules | — |
| wxtunnel_id | 6 / 6 | listOrgWxTunnels, listSiteWxTunnels | — |
| admin_id | 5 / 5 | listMspAdmins, listOrgAdmins | — |
| deviceprofile_id | 5 / 5 | listOrgDeviceProfiles | — |
| provider | 0 / 5 | — | Direct value, secret, metric or context-specific parameter |
| rfdiag_id | 5 / 5 | getSiteSiteRfdiagRecording | — |
| ssorole_id | 5 / 5 | listMspSsoRoles, listOrgSsoRoles | — |
| ticket_id | 5 / 5 | listOrgTickets | — |
| zone_id | 5 / 5 | listSiteRssiZonesStats, listSiteZones, listSiteZonesStats | — |
| app_name | 0 / 4 | — | Direct value, secret, metric or context-specific parameter |
| image_number | 4 / 4 | OAS integer bounds, getSiteDevice numbered properties | — |
| invite_id | 0 / 4 | — | No matching list operation |
| mxtunnel_id | 4 / 4 | listOrgMxTunnels | — |
| template_id | 4 / 4 | listOrgTemplates | — |
| token | 0 / 4 | — | Direct value, secret, metric or context-specific parameter |
| aamwprofile_id | 3 / 3 | listOrgAAMWProfiles | — |
| alarm_id | 3 / 3 | searchOrgAlarms, searchSiteAlarms | — |
| alarmtemplate_id | 3 / 3 | listOrgAlarmTemplates | — |
| aptemplate_id | 3 / 3 | listOrgAptemplates | — |
| avprofile_id | 3 / 3 | listOrgAntivirusProfiles | — |
| band | 0 / 3 | — | Direct value, secret, metric or context-specific parameter |
| beacon_id | 3 / 3 | listSiteBeacons | — |
| fpc0_mac | 3 / 3 | getOrgInventory | — |
| gatewaytemplate_id | 3 / 3 | listOrgGatewayTemplates | — |
| id | 2 / 3 | searchSiteMarvisConfigActions | No matching list operation |
| idpprofile_id | 3 / 3 | listOrgIdpProfiles | — |
| mapstack_id | 3 / 3 | listSiteMapStacks | — |
| marvisinvite_id | 3 / 3 | listOrgMarvisClientInvites | — |
| mxcluster_id | 3 / 3 | listOrgMxEdgeClusters | — |
| nacrule_id | 3 / 3 | listOrgNacRules | — |
| nactag_id | 3 / 3 | listOrgNacTags | — |
| network_id | 3 / 3 | listOrgNetworks | — |
| networktemplate_id | 3 / 3 | listOrgNetworkTemplates | — |
| orggroup_id | 3 / 3 | listMspOrgGroups | — |
| rftemplate_id | 3 / 3 | listOrgRfTemplates | — |
| rssizone_id | 3 / 3 | listSiteRssiZones | — |
| sdktemplate_id | 3 / 3 | listSdkTemplates | — |
| secintelprofile_id | 3 / 3 | listOrgDeviceProfiles, listOrgGatewayTemplates, listOrgServicePolicies | — |
| secpolicy_id | 3 / 3 | listOrgSecPolicies | — |
| securityzone_id | 3 / 3 | listOrgSecurityZones | — |
| service_id | 3 / 3 | listOrgServices | — |
| servicepolicy_id | 3 / 3 | listOrgServicePolicies | — |
| sitegroup_id | 3 / 3 | listOrgSiteGroups | — |
| sitetemplate_id | 3 / 3 | listOrgSites | — |
| usermac_id | 3 / 3 | searchOrgUserMacs | — |
| vbeacon_id | 3 / 3 | listSiteVBeacons | — |
| vpn_id | 3 / 3 | listOrgVpns | — |
| zonepolicy_id | 3 / 3 | listOrgZonePolicies | — |
| account_id | 0 / 2 | — | No matching list operation |
| classifier | 2 / 2 | listSiteSleMetricClassifiers | — |
| image_name | 0 / 2 | — | Direct value, secret, metric or context-specific parameter |
| rogue_bssid | 2 / 2 | listSiteRogueAPs | — |
| sdkclient_id | 2 / 2 | getSiteSdkStatsByMap | — |
| zone_type | 0 / 2 | — | Direct value, secret, metric or context-specific parameter |
| action | 0 / 1 | — | Direct value, secret, metric or context-specific parameter |
| attachment_id | 1 / 1 | getOrgTicket | — |
| claim_id | 1 / 1 | listOrgAsyncClaims | — |
| marvisclient_id | 1 / 1 | searchOrgMarvisClientsStats | — |
| naccrl_id | 1 / 1 | getOrgNacCrl | — |
| name | 0 / 1 | — | Direct value, secret, metric or context-specific parameter |
| pcap_id | 1 / 1 | listSitePacketCaptures | — |
| secret | 0 / 1 | — | Direct value, secret, metric or context-specific parameter |

## Path selector review

The [per-occurrence bindings](../generated/path-selector-bindings.json) include 1489 scoped lookups, 39 observed suggestions and 4 offline numbered choices. Scoped coverage describes the lookup contract and does not guarantee a complete inventory. Searches and time windows may omit older records. Manual IDs remain available.

The [gap report](../generated/path-selector-gaps.json) lists 51 other path fields including existing enum controls. Review categories do not enable lookups.

| Category | Count | Parameters |
| --- | ---: | --- |
| Existing OAS enum controls | 30 | action (1), app_name (4), band (3), name (1), scope (19), zone_type (2) |
| Intentional manual inputs | 9 | account_id (2), image_name (2), secret (1), token (4) |
| Manual pending missing or conflicting OAS evidence | 12 | id (1), invite_id (4), provider (5), site_name (1), upgrade_id (1) |

## Numbered choices

Slot choices are available offline. Optional checks show reported attachments only. Inferred choices preserve manual integer entry.

| Action | Parameter | Slots | Evidence | Optional check |
| --- | --- | --- | --- | --- |
| addOrgMxEdgeImage | image_number | 1, 2, 3 | Inclusive integer bounds | — |
| addSiteDeviceImage | image_number | 1, 2, 3 | image1_url, image2_url, image3_url | getSiteDevice |
| deleteOrgMxEdgeImage | image_number | 1, 2, 3 | Inclusive integer bounds | — |
| deleteSiteDeviceImage | image_number | 1, 2, 3 | image1_url, image2_url, image3_url | getSiteDevice |

## Search and nested collection bindings

| GET source | Parameter | Occurrences | Coverage |
| --- | --- | ---: | --- |
| getOrgNacCrl | naccrl_id | 1 | scoped |
| getOrgTicket | attachment_id | 1 | observed |
| getSiteSiteRfdiagRecording | rfdiag_id | 5 | observed |
| listOrgAsyncClaims | claim_id | 1 | scoped |
| listSitePacketCaptures | pcap_id | 1 | observed |
| searchOrgAlarms | alarm_id | 1 | observed |
| searchOrgNacClients | client_mac | 1 | observed |
| searchOrgUserMacs | usermac_id | 3 | observed |
| searchOrgWiredClients | client_mac | 1 | observed |
| searchOrgWirelessClients | client_mac | 1 | observed |
| searchSiteAlarms | alarm_id | 2 | observed |
| searchSiteMarvisConfigActions | id | 2 | observed |
| searchSiteNacClients | client_mac | 1 | observed |
| searchSiteWiredClients | client_mac | 1 | observed |
| searchSiteWirelessClients | client_mac | 4 | observed |

## Lookup-only parent chains

Lookup parents are verified before reading children and never enter the action request.

| Action | Lookup-only parents | Verification | Source | Field | Coverage |
| --- | --- | --- | --- | --- | --- |
| getMspInventoryByMac | org_id | getMspOrg | getOrgInventory | mac | scoped |
| updateSdkClient | site_id → map_id | getSiteInfo → getSiteMap | getSiteSdkStatsByMap | id | observed |

## Reviewed path mappings

| Parameter | Actions | GET sources | Field | Coverage |
| --- | --- | --- | --- | --- |
| fpc0_mac | getInstallerDeviceVirtualChassis, updateInstallerVirtualChassisMember | getOrgInventory | chassis_mac | scoped |
| fpc0_mac | createInstallerVirtualChassis | getOrgInventory | mac | scoped |
| metric | getSiteInsightMetricsForDevice | listInsightMetrics | AP dictionary keys | scoped |
| client_mac | getSiteAnomalyEventsForClient, getSiteInsightMetricsForClient | searchSiteWirelessClients + searchSiteWiredClients | mac | observed |
| client_mac | troubleshootSiteCall | searchSiteCalls | mac | observed |
| client_mac | getSiteWirelessClientStats | listSiteWirelessClientsStats | mac | observed |
| device_mac | getSiteAnomalyEventsForDevice | listSiteDevices | mac | scoped |
| device_mac | getSiteInsightMetricsForDevice | listSiteDevices | mac | scoped |
| device_mac | getSiteInsightMetricsForMxEdge | listSiteMxEdges | mac | scoped |
| device_mac | getSiteInsightMetricsForSwitch | listSiteDevices | mac | scoped |
| device_mac | getOrgOtherDeviceStats | listOrgOtherDevices | mac | scoped |
| marvisclient_id | getOrgMarvisClientInsights | searchOrgMarvisClientsStats | device_id | observed |
| mxtunnel_id | preemptSitesMxTunnel | listOrgMxTunnels | id | scoped |
| rogue_bssid | deauthSiteWirelessClientsConnectedToARogue, getSiteRogueAP | listSiteRogueAPs | bssid | observed |
| sdkclient_id | getSiteSdkStats | getSiteSdkStatsByMap | id | observed |

## Observed assignments

Suggestions include IDs in use in the selected organization. Unassigned objects may be missing. Each source reads up to 500 rows.

| Parameter | Occurrences | GET sources |
| --- | ---: | --- |
| secintelprofile_id | 3 | listOrgServicePolicies / listOrgDeviceProfiles / listOrgGatewayTemplates |
| sitetemplate_id | 3 | listOrgSites |

## Scope, metric and classifier selectors

| Selector | Occurrences | Source |
| --- | ---: | --- |
| Scope ID | 19 | Selected site, typed site devices or recent wired and wireless client MACs |
| SLE metric | 18 | Supported metric names with enabled status |
| Insight metric | 8 | Metric dictionary keys filtered by entity scope |
| Classifier | 2 | String list for the selected scope and metric |
