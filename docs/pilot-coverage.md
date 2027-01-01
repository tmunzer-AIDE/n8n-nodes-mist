# LIVE-28 continuation coverage

OAS 2611.1.5 · 36 of 80 candidates demonstrated live continuation. Of 68 dedicated checks, 32 still lack populated multi-page evidence.

The lab added 14 temporary configuration records, 2 blank maps and 3 disposable sites. All were individually removed. Both saved versions compared ordered IDs at sizes 1 and 2, then the first two IDs in Limit mode at size 1.

| Collection | Previous evidence | Rows | Source | Current evidence |
| --- | --- | ---: | --- | --- |
| listOrgAssets | Empty with headers | 3 | Direct | Multi-page |
| listOrgMxTunnels | Empty with headers | 3 | Direct | Multi-page |
| listSiteAssets | Empty with headers | 3 | Direct | Multi-page |
| listSiteBeacons | Empty with headers | 3 | Direct | Multi-page |
| listSiteZones | Empty with headers | 0 | Direct | Pilot rejected (HTTP 400) |

## Dedicated checks still awaiting continuation

- getOrgInventory — Empty with headers
- getSiteAssetsOfInterest — Empty with headers
- getSiteWirelessClientsStatsByMap — Headerless empty array
- listOrgAlarmTemplates — Single row
- listOrgApsMacs — Headerless empty array
- listOrgAptemplates — Empty with headers
- listOrgAssetsStats — Empty with headers
- listOrgDevicesStats — Empty with headers
- listOrgEvpnTopologies — Empty with headers
- listOrgMxEdges — Empty with headers
- listOrgMxEdgesStats — Empty with headers
- listOrgNacRules — Empty with headers
- listOrgOtherDevices — Empty with headers
- listOrgSecIntelProfiles — Empty with headers
- listOrgSiteTemplates — Empty with headers
- listOrgVpns — Empty with headers
- listOrgWxRules — Empty with headers
- listOrgZonePolicies — Empty with headers
- listSiteAAMWProfilesDerived — Empty with headers
- listSiteAssetsStats — Empty with headers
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
- listSiteZones — Pilot rejected (HTTP 400)

See [methodology and cleanup](lab-methods.md), [previous coverage](guarded-coverage.md) and [all operations](../generated/pilot-coverage.json).
