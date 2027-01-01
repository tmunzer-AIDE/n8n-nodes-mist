# LIVE-29 continuation coverage

OAS 2611.1.5 · 37 of 80 candidates demonstrated live continuation. Of 68 dedicated checks, 31 still lack populated multi-page evidence.

The lab added 3 temporary configuration records, 1 blank map and 1 disposable site. All were individually removed. Both saved versions compared ordered IDs at sizes 1 and 2, then the first two IDs in Limit mode at size 1.

| Collection | Previous evidence | Rows | Source | Current evidence |
| --- | --- | ---: | --- | --- |
| listSiteZones | Pilot rejected (HTTP 400) | 3 | Direct | Multi-page |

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

See [methodology and cleanup](lab-methods.md), [previous coverage](pilot-coverage.md) and [all operations](../generated/mapped-coverage.json).
