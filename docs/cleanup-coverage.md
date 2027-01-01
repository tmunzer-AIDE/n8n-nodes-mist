# LIVE-25F cleanup and pagination coverage

OAS 2611.1.5 · 7 journals · 18 read-only checks · saved versions 1 and 1.1

All 27 temporary objects have individual deletion evidence, including 3 disposable sites. The 6 original sites matched the saved snapshot. Device and Mist Edge inventories were empty.

Interrupted groups include recovered records and their parent when applicable. Site collection evidence predates parent deletion. Current reads cover organization collections only.

| Collection | Created | Updated | Deleted | Interrupted groups | Cleanup check |
| --- | ---: | ---: | ---: | ---: | --- |
| listOrgMxEdgeClusters | 3 | 1 | 3 | 0 | Empty collection |
| listOrgSecPolicies | 3 | 1 | 3 | 0 | Empty collection |
| listOrgWxTunnels | 4 | 1 | 4 | 1 | Empty collection |
| listSiteWxTunnels | 3 | 1 | 3 | 0 | Empty before parent deletion |
| listOrgPsks | 5 | 1 | 5 | 2 | Filtered SSID reads |
| listSitePsks | 6 | 2 | 6 | 1 | Empty before parent deletion |
| listOrgSites | 3 | 3 | 3 | 1 | Site snapshot |

## Cumulative pagination coverage

68 of 80 candidates received dedicated checks. 16 demonstrated continuation with populated pages. 69 have a successful live read, including historical reads outside the pagination campaigns.

Remaining cases include 5 manual, 5 requiring prerequisites and 2 deferred webhook lists. See [cleanup methodology](lab-methods.md) and [the operation matrix](live-09-coverage.csv).

| Operation | Campaign | Evidence or reason deferred | Successful live read |
| --- | --- | --- | --- |
| getOrgInventory | LIVE-22 | Empty with headers | Yes |
| getSiteAssetsOfInterest | LIVE-22 | Empty with headers | Yes |
| getSiteSiteRfdiagRecording | — | prerequisite | No |
| getSiteWirelessClientsStatsByMap | LIVE-22 | Headerless empty array | Yes |
| listInstallerListOfRecentlyClaimedDevices | — | prerequisite | No |
| listMspOrgStats | — | prerequisite | No |
| listOrgAlarmTemplates | LIVE-22 | Single row | Yes |
| listOrgAntivirusProfiles | LIVE-22 | Empty with headers | Yes |
| listOrgApsMacs | LIVE-22 | Headerless empty array | Yes |
| listOrgAptemplates | LIVE-22 | Empty with headers | Yes |
| listOrgAssetFilters | LIVE-22 | Empty with headers | Yes |
| listOrgAssets | LIVE-22 | Empty with headers | Yes |
| listOrgAssetsStats | LIVE-22 | Empty with headers | Yes |
| listOrgDeviceProfiles | LIVE-22 | Empty with headers | Yes |
| listOrgDevicesStats | LIVE-22 | Empty with headers | Yes |
| listOrgEvpnTopologies | LIVE-22 | Empty with headers | Yes |
| listOrgGatewayTemplates | LIVE-22 | Multi-page | Yes |
| listOrgIdpProfiles | LIVE-22 | Empty with headers | Yes |
| listOrgJsiDevices | — | prerequisite | No |
| listOrgJsiPastPurchases | — | manual | No |
| listOrgMxEdgeClusters | LIVE-25 | Multi-page | Yes |
| listOrgMxEdges | LIVE-22 | Empty with headers | Yes |
| listOrgMxEdgesStats | LIVE-22 | Empty with headers | Yes |
| listOrgMxTunnels | LIVE-22 | Empty with headers | Yes |
| listOrgNacPortals | — | manual | No |
| listOrgNacRules | LIVE-22 | Empty with headers | Yes |
| listOrgNacTags | LIVE-22 | Empty with headers | Yes |
| listOrgNetworks | LIVE-22 | Multi-page | Yes |
| listOrgNetworkTemplates | LIVE-22 | Multi-page | Yes |
| listOrgOtherDevices | LIVE-22 | Empty with headers | Yes |
| listOrgPmaDashboards | — | prerequisite | No |
| listOrgPskPortals | — | manual | No |
| listOrgPsks | LIVE-25E | Multi-page | Yes |
| listOrgRfTemplates | LIVE-22 | Single row | Yes |
| listOrgSecIntelProfiles | LIVE-22 | Empty with headers | Yes |
| listOrgSecPolicies | LIVE-25 | Multi-page | Yes |
| listOrgSecurityZones | LIVE-22 | Empty with headers | Yes |
| listOrgServicePolicies | LIVE-22 | Multi-page | Yes |
| listOrgServices | LIVE-22 | Multi-page | Yes |
| listOrgSiteGroups | LIVE-22 | Multi-page | Yes |
| listOrgSites | LIVE-22 | Multi-page | Yes |
| listOrgSiteStats | LIVE-22 | Multi-page | Yes |
| listOrgSiteTemplates | LIVE-22 | Empty with headers | Yes |
| listOrgSsoRoles | — | manual | No |
| listOrgSsos | — | manual | No |
| listOrgTemplates | LIVE-22 | Single row | Yes |
| listOrgVpns | LIVE-22 | Empty with headers | Yes |
| listOrgWebhooks | — | webhook | Yes |
| listOrgWlans | LIVE-22 | Multi-page | Yes |
| listOrgWxRules | LIVE-22 | Empty with headers | Yes |
| listOrgWxTags | LIVE-22 | Empty with headers | Yes |
| listOrgWxTunnels | LIVE-25 | Multi-page | Yes |
| listOrgZonePolicies | LIVE-22 | Empty with headers | Yes |
| listSiteAAMWProfilesDerived | LIVE-22 | Empty with headers | Yes |
| listSiteAntivirusProfilesDerived | LIVE-22 | Empty with headers | Yes |
| listSiteAssetFilters | LIVE-22 | Empty with headers | Yes |
| listSiteAssets | LIVE-22 | Empty with headers | Yes |
| listSiteAssetsStats | LIVE-22 | Empty with headers | Yes |
| listSiteBeacons | LIVE-22 | Empty with headers | Yes |
| listSiteBeaconsStats | LIVE-21 | Headerless empty array | Yes |
| listSiteDevices | LIVE-22 | Empty with headers | Yes |
| listSiteDevicesStats | LIVE-22 | Empty with headers | Yes |
| listSiteDiscoveredAssets | LIVE-22 | Zero bytes | Yes |
| listSiteEvpnTopologies | LIVE-22 | Empty with headers | Yes |
| listSiteIdpProfilesDerived | LIVE-22 | Empty with headers | Yes |
| listSiteMaps | LIVE-22 | Single row | Yes |
| listSiteMapStacks | LIVE-22 | Empty with headers | Yes |
| listSiteMxEdges | LIVE-23 | Empty with headers | Yes |
| listSiteMxEdgesStats | LIVE-22 | Empty with headers | Yes |
| listSiteOtherDevices | LIVE-22 | Empty with headers | Yes |
| listSitePsks | LIVE-25E | Multi-page | Yes |
| listSiteRssiZones | LIVE-22 | Empty with headers | Yes |
| listSiteVBeacons | LIVE-22 | Empty with headers | Yes |
| listSiteWebhooks | — | webhook | No |
| listSiteWlans | LIVE-22 | Empty with headers | Yes |
| listSiteWxRules | LIVE-22 | Single row | Yes |
| listSiteWxTags | LIVE-22 | Empty with headers | Yes |
| listSiteWxTunnels | LIVE-25 | Multi-page | Yes |
| listSiteZones | LIVE-22 | Empty with headers | Yes |
| searchOrgUserMacs | LIVE-24 | Multi-page cursor | Yes |
