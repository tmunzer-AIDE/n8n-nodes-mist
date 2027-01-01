# LIVE-26 continuation coverage

OAS 2611.1.5 · 28 of 80 candidates demonstrated live continuation. Of 68 dedicated checks, 40 still lack populated multi-page evidence.

The lab added 30 temporary configuration records and 2 disposable sites. All were individually removed. Both saved versions compared ordered IDs at sizes 1 and 2, then the first two IDs in Limit mode at size 1.

| Collection | Previous evidence | Rows | Source | Current evidence |
| --- | --- | ---: | --- | --- |
| listOrgAntivirusProfiles | Empty with headers | 3 | Direct | Multi-page |
| listOrgAssetFilters | Empty with headers | 3 | Direct | Multi-page |
| listOrgIdpProfiles | Empty with headers | 3 | Direct | Multi-page |
| listOrgRfTemplates | Single row | 4 | Direct | Multi-page |
| listOrgWxTags | Empty with headers | 3 | Direct | Multi-page |
| listSiteAntivirusProfilesDerived | Empty with headers | 3 | listOrgAntivirusProfiles | Multi-page |
| listSiteAssetFilters | Empty with headers | 3 | Direct | Multi-page |
| listSiteIdpProfilesDerived | Empty with headers | 3 | listOrgIdpProfiles | Multi-page |
| listSiteMaps | Single row | 3 | Direct | Multi-page |
| listSiteMapStacks | Empty with headers | 3 | Direct | Multi-page |
| listSiteWlans | Empty with headers | 3 | Direct | Multi-page |
| listSiteWxTags | Empty with headers | 3 | Direct | Multi-page |

## Dedicated checks still awaiting continuation

- getOrgInventory — Empty with headers
- getSiteAssetsOfInterest — Empty with headers
- getSiteWirelessClientsStatsByMap — Headerless empty array
- listOrgAlarmTemplates — Single row
- listOrgApsMacs — Headerless empty array
- listOrgAptemplates — Empty with headers
- listOrgAssets — Empty with headers
- listOrgAssetsStats — Empty with headers
- listOrgDeviceProfiles — Empty with headers
- listOrgDevicesStats — Empty with headers
- listOrgEvpnTopologies — Empty with headers
- listOrgMxEdges — Empty with headers
- listOrgMxEdgesStats — Empty with headers
- listOrgMxTunnels — Empty with headers
- listOrgNacRules — Empty with headers
- listOrgNacTags — Empty with headers
- listOrgOtherDevices — Empty with headers
- listOrgSecIntelProfiles — Empty with headers
- listOrgSecurityZones — Empty with headers
- listOrgSiteTemplates — Empty with headers
- listOrgTemplates — Single row
- listOrgVpns — Empty with headers
- listOrgWxRules — Empty with headers
- listOrgZonePolicies — Empty with headers
- listSiteAAMWProfilesDerived — Empty with headers
- listSiteAssets — Empty with headers
- listSiteAssetsStats — Empty with headers
- listSiteBeacons — Empty with headers
- listSiteBeaconsStats — Headerless empty array
- listSiteDevices — Empty with headers
- listSiteDevicesStats — Empty with headers
- listSiteDiscoveredAssets — Zero bytes
- listSiteEvpnTopologies — Empty with headers
- listSiteMxEdges — Empty with headers
- listSiteMxEdgesStats — Empty with headers
- listSiteOtherDevices — Empty with headers
- listSiteRssiZones — Empty with headers
- listSiteVBeacons — Empty with headers
- listSiteWxRules — Single row
- listSiteZones — Empty with headers

See [methodology and cleanup](lab-methods.md), [previous coverage](cleanup-coverage.md) and [all operations](../generated/continuation-coverage.json).
