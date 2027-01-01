# LIVE-22 header pagination matrix

OAS 2611.1.5 · 79 reviewed GETs · 59 lab baselines.

Baseline counts describe the selected lab scope. Multi-page checks compared ordered identifiers, page sequence, constant total, page size and the truncated prefix. The policy column shows the current generated contract.

- Empty with headers — 42
- Prerequisite — 3
- Headerless empty array — 2
- Other scope — 2
- Single row — 5
- Multi-page — 9
- Manual review — 13
- Defer webhook — 2
- Zero bytes — 1

| GET | Evidence | Rows | Forced size | All pages | Limit / pages | Policy |
| --- | --- | ---: | ---: | ---: | --- | --- |
| getOrgInventory | Empty with headers | 0 | — | — | — | headers |
| getSiteAssetsOfInterest | Empty with headers | 0 | — | — | — | headers |
| getSiteSiteRfdiagRecording | Prerequisite | — | — | — | — | headers |
| getSiteWirelessClientsStatsByMap | Headerless empty array | 0 | — | — | — | emptyArrayPage |
| listInstallerListOfRecentlyClaimedDevices | Other scope | — | — | — | — | headers |
| listMspOrgStats | Other scope | — | — | — | — | headers |
| listOrgAlarmTemplates | Single row | 1 | — | — | — | headers |
| listOrgAntivirusProfiles | Empty with headers | 0 | — | — | — | headers |
| listOrgApsMacs | Headerless empty array | 0 | — | — | — | emptyArrayPage |
| listOrgAptemplates | Empty with headers | 0 | — | — | — | headers |
| listOrgAssetFilters | Empty with headers | 0 | — | — | — | headers |
| listOrgAssets | Empty with headers | 0 | — | — | — | headers |
| listOrgAssetsStats | Empty with headers | 0 | — | — | — | headers |
| listOrgDeviceProfiles | Empty with headers | 0 | — | — | — | headers |
| listOrgDevicesStats | Empty with headers | 0 | — | — | — | headers |
| listOrgEvpnTopologies | Empty with headers | 0 | — | — | — | headers |
| listOrgGatewayTemplates | Multi-page | 2 | 1 | 2 | 1 / 1 | headers |
| listOrgIdpProfiles | Empty with headers | 0 | — | — | — | headers |
| listOrgJsiDevices | Prerequisite | — | — | — | — | headers |
| listOrgJsiPastPurchases | Manual review | — | — | — | — | headers |
| listOrgMxEdgeClusters | Manual review | — | — | — | — | headers |
| listOrgMxEdges | Empty with headers | 0 | — | — | — | headers |
| listOrgMxEdgesStats | Empty with headers | 0 | — | — | — | headers |
| listOrgMxTunnels | Empty with headers | 0 | — | — | — | headers |
| listOrgNacPortals | Manual review | — | — | — | — | headers |
| listOrgNacRules | Empty with headers | 0 | — | — | — | headers |
| listOrgNacTags | Empty with headers | 0 | — | — | — | headers |
| listOrgNetworks | Multi-page | 3 | 1 | 3 | 2 / 2 | headers |
| listOrgNetworkTemplates | Multi-page | 2 | 1 | 2 | 1 / 1 | headers |
| listOrgOtherDevices | Empty with headers | 0 | — | — | — | headers |
| listOrgPmaDashboards | Prerequisite | — | — | — | — | headers |
| listOrgPskPortals | Manual review | — | — | — | — | headers |
| listOrgPsks | Manual review | — | — | — | — | headers |
| listOrgRfTemplates | Single row | 1 | — | — | — | headers |
| listOrgSecIntelProfiles | Empty with headers | 0 | — | — | — | headers |
| listOrgSecPolicies | Manual review | — | — | — | — | headers |
| listOrgSecurityZones | Empty with headers | 0 | — | — | — | headers |
| listOrgServicePolicies | Multi-page | 2 | 1 | 2 | 1 / 1 | headers |
| listOrgServices | Multi-page | 4 | 1 | 4 | 3 / 3 | headers |
| listOrgSiteGroups | Multi-page | 2 | 1 | 2 | 1 / 1 | headers |
| listOrgSites | Multi-page | 6 | 2 | 3 | 5 / 3 | headers |
| listOrgSiteStats | Multi-page | 6 | 2 | 3 | 5 / 3 | headers |
| listOrgSiteTemplates | Empty with headers | 0 | — | — | — | headers |
| listOrgSsoRoles | Manual review | — | — | — | — | headers |
| listOrgSsos | Manual review | — | — | — | — | headers |
| listOrgTemplates | Single row | 1 | — | — | — | headers |
| listOrgVpns | Empty with headers | 0 | — | — | — | headers |
| listOrgWebhooks | Defer webhook | — | — | — | — | headers |
| listOrgWlans | Multi-page | 2 | 1 | 2 | 1 / 1 | headers |
| listOrgWxRules | Empty with headers | 0 | — | — | — | headers |
| listOrgWxTags | Empty with headers | 0 | — | — | — | headers |
| listOrgWxTunnels | Manual review | — | — | — | — | headers |
| listOrgZonePolicies | Empty with headers | 0 | — | — | — | headers |
| listSiteAAMWProfilesDerived | Empty with headers | 0 | — | — | — | headers |
| listSiteAntivirusProfilesDerived | Empty with headers | 0 | — | — | — | headers |
| listSiteAssetFilters | Empty with headers | 0 | — | — | — | headers |
| listSiteAssets | Empty with headers | 0 | — | — | — | headers |
| listSiteAssetsStats | Empty with headers | 0 | — | — | — | headers |
| listSiteBeacons | Empty with headers | 0 | — | — | — | headers |
| listSiteDevices | Empty with headers | 0 | — | — | — | headers |
| listSiteDevicesStats | Empty with headers | 0 | — | — | — | headers |
| listSiteDiscoveredAssets | Zero bytes | 0 | — | — | — | zeroBytes, incomplete |
| listSiteEvpnTopologies | Empty with headers | 0 | — | — | — | headers |
| listSiteIdpProfilesDerived | Empty with headers | 0 | — | — | — | headers |
| listSiteMaps | Single row | 1 | — | — | — | headers |
| listSiteMapStacks | Empty with headers | 0 | — | — | — | headers |
| listSiteMxEdges | Manual review | — | — | — | — | headers |
| listSiteMxEdgesStats | Empty with headers | 0 | — | — | — | headers |
| listSiteOtherDevices | Empty with headers | 0 | — | — | — | headers |
| listSitePsks | Manual review | — | — | — | — | headers |
| listSiteRssiZones | Empty with headers | 0 | — | — | — | headers |
| listSiteVBeacons | Empty with headers | 0 | — | — | — | headers |
| listSiteWebhooks | Defer webhook | — | — | — | — | headers |
| listSiteWlans | Empty with headers | 0 | — | — | — | headers |
| listSiteWxRules | Single row | 1 | — | — | — | headers |
| listSiteWxTags | Empty with headers | 0 | — | — | — | headers |
| listSiteWxTunnels | Manual review | — | — | — | — | headers |
| listSiteZones | Empty with headers | 0 | — | — | — | headers |
| searchOrgUserMacs | Manual review | — | — | — | — | headers |
