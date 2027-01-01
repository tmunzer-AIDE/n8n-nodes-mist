# Configuration-only response properties

OAS 2611.1.5 · 18 comparable pairs · 106 property occurrences.

These properties belong to configuration schemas. The table does not imply that Mist returns them in statistics. Each operation is counted independently.

- manual — 17
- excluded — 23
- reviewed — 5
- object — 3
- read-only — 36
- existing identity — 3
- uuid — 6
- stringArray — 2
- writable boolean — 1
- scoped UUID — 1
- integer — 2
- incompatible envelope — 7

Automatic checks include read-only scalars, writable booleans, UUIDs, bounded integers, closed read-only objects and string arrays. Reviewed and scoped UUID checks use exceptions. Incompatible envelopes stay manual.

| Statistics GET | Configuration GET | Automatic | Reviewed | Existing identity | Manual or incompatible | Excluded |
| --- | --- | --- | --- | --- | --- | --- |
| getOrgMxEdgeStats | getOrgMxEdge | versions | ntp_servers | — | mxedge_mgmt, proxy, tunterm_extra_routes, tunterm_monitoring, tunterm_other_ip_configs | notes, tunterm_dhcpd_config, tunterm_igmp_snooping_config, tunterm_multicast_config, tunterm_switch_config |
| getOrgOtherDeviceStats | getOrgOtherDevice | created_time, modified_time, org_id, site_id | model, state | id | vendor_api_id | device_mac, name, serial |
| getOrgStats | getOrg | — | — | — | — | msp_logo_url, msp_name |
| getSiteAssetStats | getSiteAsset | created_time, for_site, modified_time, org_id, site_id, tag_id | — | — | — | — |
| getSiteStats | getSiteInfo | routertemplate_id | — | — | — | — |
| getSiteWxRulesUsage | listSiteWxRules | apply_tags, blocked_apps, created_time, enabled, for_site, modified_time, org_id, site_id | template_id | id | — | — |
| getSiteZoneStats | getSiteZone | created_time, for_site, modified_time, org_id, site_id | — | — | vertices | — |
| listMspOrgLicenses | listMspLicenses | — | — | — | — | — |
| listMspOrgStats | listMspOrgs | — | — | — | — | msp_logo_url, msp_name |
| listOrgAssetsStats | listOrgAssets | created_time, for_site, modified_time, org_id, site_id, tag_id | — | — | — | — |
| listOrgMxEdgesStats | listOrgMxEdges | versions | ntp_servers | — | mxedge_mgmt, proxy, tunterm_extra_routes, tunterm_monitoring, tunterm_other_ip_configs | notes, tunterm_dhcpd_config, tunterm_igmp_snooping_config, tunterm_multicast_config, tunterm_switch_config |
| listOrgSiteStats | listOrgSites | routertemplate_id | — | — | — | — |
| listSiteAssetsStats | listSiteAssets | created_time, for_site, modified_time, org_id, site_id, tag_id | — | — | — | — |
| listSiteBeaconsStats | listSiteBeacons | created_time, for_site, ibeacon_major, ibeacon_minor, ibeacon_uuid, modified_time, org_id, site_id | — | id | — | eddystone_url |
| listSiteMxEdgesStats | listSiteMxEdges | versions | ntp_servers | — | mxedge_mgmt, proxy, tunterm_extra_routes, tunterm_monitoring, tunterm_other_ip_configs | notes, tunterm_dhcpd_config, tunterm_igmp_snooping_config, tunterm_multicast_config, tunterm_switch_config |
| listSiteRssiZonesStats | listSiteRssiZones | for_site | — | — | — | — |
| listSiteSpectrumAnalysis | getSiteRunningSpectrumAnalysis | — | — | — | band, channels, device_id, duration, format, started_time, width | — |
| listSiteZonesStats | listSiteZones | for_site | — | — | — | — |
