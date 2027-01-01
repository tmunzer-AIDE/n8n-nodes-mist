# Configuration and statistics comparison

OAS 2611.1.5 · 1093 operations scanned · 74 statistics GETs · 18 comparable pairs.

Exact scoped 200 JSON GET pairs only. Optional configuration properties are review candidates. Only the two policy columns affect missing-field classification. UUID arrays used as predicates remain required.

| Statistics GET | Configuration GET | Result | Configuration optional | Inferred exceptions | Explicit exceptions |
| --- | --- | --- | --- | --- | --- |
| countOrgAssetsByDistanceField | — | no corresponding GET | — | — | — |
| countOrgBgpStats | — | no corresponding GET | — | — | — |
| countOrgMarvisClientsStats | — | no corresponding GET | — | — | — |
| countOrgOspfStats | — | no corresponding GET | — | — | — |
| countOrgPeerPathStats | — | no corresponding GET | — | — | — |
| countOrgSwOrGwPorts | — | no corresponding GET | — | — | — |
| countOrgTunnelsStats | — | no corresponding GET | — | — | — |
| countOrgVtepStats | — | no corresponding GET | — | — | — |
| countSiteApps | — | no corresponding GET | — | — | — |
| countSiteAssets | — | no corresponding GET | — | — | — |
| countSiteBgpStats | — | no corresponding GET | — | — | — |
| countSiteCalls | — | no corresponding GET | — | — | — |
| countSiteDiscoveredSwitches | — | no corresponding GET | — | — | — |
| countSiteOspfStats | — | no corresponding GET | — | — | — |
| countSiteSwOrGwPorts | — | no corresponding GET | — | — | — |
| countSiteVtepStats | — | no corresponding GET | — | — | — |
| getOrgMxEdgeStats | getOrgMxEdge | compared | — | — | — |
| getOrgOtherDeviceStats | getOrgOtherDevice | compared | — | — | — |
| getOrgStats | getOrg | compared | orggroup_ids, id, msp_id, created_time, modified_time, allow_mist, alarmtemplate_id | — | — |
| getSiteAllClientsStatsByDevice | — | no corresponding GET | — | — | — |
| getSiteAssetsOfInterest | — | no corresponding GET | — | — | — |
| getSiteAssetStats | getSiteAsset | compared | — | — | — |
| getSiteCallsSummary | — | no corresponding GET | — | — | — |
| getSiteDeviceStats | getSiteDevice | ambiguous or incompatible shape | — | — | — |
| getSiteDiscoveredAssetByMap | — | no corresponding GET | — | — | — |
| getSiteGatewayMetrics | — | no corresponding GET | — | — | — |
| getSiteInsightMetricsForAP | — | no corresponding GET | — | — | — |
| getSiteInsightMetricsForGateway | — | no corresponding GET | — | — | — |
| getSiteInsightMetricsForSite | — | no corresponding GET | — | — | — |
| getSiteMxEdgeStats | getSiteMxEdge | ambiguous or incompatible shape | — | — | — |
| getSiteRssiZoneStats | — | no corresponding GET | — | — | — |
| getSiteSdkStats | — | no corresponding GET | — | — | — |
| getSiteSdkStatsByMap | — | no corresponding GET | — | — | — |
| getSiteStats | getSiteInfo | compared | country_code, created_time, id, modified_time, org_id, timezone, tzoffset | — | — |
| getSiteSwitchesMetrics | — | no corresponding GET | — | — | — |
| getSiteWirelessClientsStatsByMap | — | no corresponding GET | — | — | — |
| getSiteWirelessClientStats | — | no corresponding GET | — | — | — |
| getSiteWxRulesUsage | listSiteWxRules | compared | dst_wxtags, dst_allow_wxtags, dst_deny_wxtags, action | dst_allow_wxtags, dst_deny_wxtags | name |
| getSiteZoneStats | getSiteZone | compared | id, map_id, name | — | — |
| listMspOrgLicenses | listMspLicenses | compared | — | — | — |
| listMspOrgStats | listMspOrgs | compared | orggroup_ids, id, msp_id, created_time, modified_time, allow_mist, alarmtemplate_id | — | — |
| listOrgAssetsStats | listOrgAssets | compared | — | — | — |
| listOrgDevicesStats | listOrgDevices | ambiguous or incompatible shape | — | — | — |
| listOrgMxEdgesStats | listOrgMxEdges | compared | — | — | — |
| listOrgSiteStats | listOrgSites | compared | country_code, created_time, id, modified_time, org_id, timezone, tzoffset | — | — |
| listSiteAssetsStats | listSiteAssets | compared | — | — | — |
| listSiteBeaconsStats | listSiteBeacons | compared | mac, name, type, power, map_id, x, y | — | — |
| listSiteDevicesStats | listSiteDevices | ambiguous or incompatible shape | — | — | — |
| listSiteDiscoveredAssets | — | no corresponding GET | — | — | — |
| listSiteDiscoveredSwitchesMetrics | — | no corresponding GET | — | — | — |
| listSiteMxEdgesStats | listSiteMxEdges | compared | — | — | — |
| listSiteRssiZonesStats | listSiteRssiZones | compared | id, name | — | — |
| listSiteSpectrumAnalysis | getSiteRunningSpectrumAnalysis | compared | — | — | — |
| listSiteTroubleshootCalls | — | no corresponding GET | — | — | — |
| listSiteUnconnectedClientStats | — | no corresponding GET | — | — | — |
| listSiteWirelessClientsStats | — | no corresponding GET | — | — | — |
| listSiteZonesStats | listSiteZones | compared | id, map_id, name | — | — |
| searchOrgAssets | — | no corresponding GET | — | — | — |
| searchOrgBgpStats | — | no corresponding GET | — | — | — |
| searchOrgMarvisClientsStats | — | no corresponding GET | — | — | — |
| searchOrgOspfStats | — | no corresponding GET | — | — | — |
| searchOrgPeerPathStats | — | no corresponding GET | — | — | — |
| searchOrgSwOrGwPorts | — | no corresponding GET | — | — | — |
| searchOrgTunnelsStats | — | no corresponding GET | — | — | — |
| searchOrgVtepStats | — | no corresponding GET | — | — | — |
| searchSiteAssets | — | no corresponding GET | — | — | — |
| searchSiteBgpStats | — | no corresponding GET | — | — | — |
| searchSiteCalls | — | no corresponding GET | — | — | — |
| searchSiteDiscoveredSwitches | — | no corresponding GET | — | — | — |
| searchSiteDiscoveredSwitchesMetrics | — | no corresponding GET | — | — | — |
| searchSiteOspfStats | — | no corresponding GET | — | — | — |
| searchSiteSwOrGwPorts | — | no corresponding GET | — | — | — |
| searchSiteVtepStats | — | no corresponding GET | — | — | — |
| troubleshootSiteCall | — | no corresponding GET | — | — | — |
