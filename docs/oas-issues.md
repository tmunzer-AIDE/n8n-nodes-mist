# Mist OpenAPI issue report

[Pinned OAS 2611.1.5](https://github.com/mistsys/mist_openapi/blob/91576b77be6477284869d11831873b799069cd84/mist.openapi.json) · 1093 operations · Global 02 lab through LIVE-31

These findings combine the pinned specification, reviewed exceptions and historical lab evidence. The release tests used isolated fixtures. Empty results cannot establish populated behavior. No live request was made to generate this report.

The [REST findings CSV](oas-issues.csv) has one entry per affected operation. Shared schema issues can affect several operations. Each entry includes the recorded live result and evidence notes. The [JSON report](../generated/oas-issues.json) also lists the webhook and header cases.

## Highest priority

Correct the two WAN count paths, clarify map selection for zone creation and describe the observed alternate response shapes. The 404 and 400 cases below need vendor confirmation before changing any route.

## Observed (21)

| Operation and OAS route | Evidence | Suggested specification change or check |
| --- | --- | --- |
| [countOrgWanClientEvents](live-operations.md#countorgwanclientevents)<br>`GET /api/v1/orgs/{org_id}/wan_client/events/count` | Singular count path returned HTML 404. Plural count path worked. Empty results echoed distinct=type for distinct=mac. | Confirm /api/v1/orgs/{org_id}/wan_clients/events/count and document supported groupings. |
| [countSiteWanClientEvents](live-operations.md#countsitewanclientevents)<br>`GET /api/v1/sites/{site_id}/wan_client/events/count` | Singular count path returned HTML 404. Plural count path worked. Empty results echoed distinct=type for distinct=mac. | Confirm /api/v1/sites/{site_id}/wan_clients/events/count and document supported groupings. |
| [createSiteZone](live-operations.md#createsitezone)<br>`POST /api/v1/sites/{site_id}/zones` | zone.map_id is read-only. A polygon without a map returned 400. Explicit map creation worked and the mapping survived a rename. | Document the POST input separately. Keep PUT map reassignment unverified. |
| [searchOrgUserMacs](live-operations.md#searchorgusermacs)<br>`GET /api/v1/orgs/{org_id}/usermacs/search` | Filtered reads returned a results envelope with a cursor instead of the documented bare array. | Describe the alternate success schema and explicit no-data behavior. |
| [getOrgSle](live-operations.md#getorgsle)<br>`GET /api/v1/orgs/{org_id}/insights/{metric}` | A time window was returned without the documented sample or result collection. | Describe the alternate success schema and explicit no-data behavior. |
| [listSiteAnomalyEvents](live-operations.md#listsiteanomalyevents)<br>`GET /api/v1/sites/{site_id}/anomaly/{metric}` | A time window was returned without the documented sample or result collection. | Describe the alternate success schema and explicit no-data behavior. |
| [listSiteUiSettingDerived](live-operations.md#listsiteuisettingderived)<br>`GET /api/v1/sites/{site_id}/uisettings/derived` | The documented object was returned as an array. | Describe the alternate success schema and explicit no-data behavior. |
| [getSiteDefaultPlfForModels](live-operations.md#getsitedefaultplfformodels)<br>`GET /api/v1/sites/{site_id}/location/ml/defaults` | The response was a model-keyed numeric dictionary. | Describe the alternate success schema and explicit no-data behavior. |
| [getSiteDiscoveredAssetByMap](live-operations.md#getsitediscoveredassetbymap)<br>`GET /api/v1/sites/{site_id}/stats/maps/{map_id}/discovered_assets` | HTTP 200 had a zero-byte body. This cannot establish completeness. | Describe the alternate success schema and explicit no-data behavior. |
| [listSiteNetworkTemplatesDerived](live-operations.md#listsitenetworktemplatesderived)<br>`GET /api/v1/sites/{site_id}/networktemplates/derived` | The documented object was returned as an array. | Describe the alternate success schema and explicit no-data behavior. |
| [getOrgSitesSle](live-operations.md#getorgsitessle)<br>`GET /api/v1/orgs/{org_id}/insights/sites-sle` | Identity-only site rows omitted metrics and interval. | Describe the alternate success schema and explicit no-data behavior. |
| [getSiteCallsSummary](live-operations.md#getsitecallssummary)<br>`GET /api/v1/sites/{site_id}/stats/calls/summary` | No data returned an empty array in place of the documented object. | Describe the alternate success schema and explicit no-data behavior. |
| [listSiteDiscoveredAssets](live-operations.md#listsitediscoveredassets)<br>`GET /api/v1/sites/{site_id}/stats/discovered_assets` | HTTP 200 had a zero-byte body. This cannot establish completeness. | Describe the alternate success schema and explicit no-data behavior. |
| [getSiteWirelessClientsStatsByMap](live-operations.md#getsitewirelessclientsstatsbymap)<br>`GET /api/v1/sites/{site_id}/stats/maps/{map_id}/clients` | Empty first array lacked paging headers. | Specify the empty-page contract, totals and continuation headers. |
| [listOrgApsMacs](live-operations.md#listorgapsmacs)<br>`GET /api/v1/orgs/{org_id}/devices/radio_macs` | Empty first array lacked paging headers. The schema requires at least one item. | Specify the empty-page contract, totals and continuation headers. |
| [listSiteBeaconsStats](live-operations.md#listsitebeaconsstats)<br>`GET /api/v1/sites/{site_id}/stats/beacons` | Empty first array lacked paging headers. | Specify the empty-page contract, totals and continuation headers. |
| [getSiteWxRulesUsage](live-operations.md#getsitewxrulesusage)<br>`GET /api/v1/sites/{site_id}/stats/wxrules` | Default rule omitted name, client_mac, usage, dst_allow_wxtags and dst_deny_wxtags. Configuration metadata included id, created_time, modified_time, org_id, site_id, for_site, enabled and nullable template_id. | Specify default-rule variants and nullability. Missing counters do not imply zero. |
| [getSiteStats](live-operations.md#getsitestats)<br>`GET /api/v1/sites/{site_id}/stats` | stats_site included undocumented num_router and num_router_connected integers. | Add independent optional router counters. |
| [listOrgSiteStats](live-operations.md#listorgsitestats)<br>`GET /api/v1/orgs/{org_id}/stats/sites` | stats_site included undocumented num_router and num_router_connected integers. | Add independent optional router counters. |
| [createOrgAsset](live-operations.md#createorgasset)<br>`POST /api/v1/orgs/{org_id}/assets` | The BLE asset family returned server-generated tag_id values outside the declared UUID format during isolated pilots. | Clarify the tag identifier format. Keep the primary asset UUID separate. |
| [createSiteAsset](live-operations.md#createsiteasset)<br>`POST /api/v1/sites/{site_id}/assets` | The BLE asset family returned server-generated tag_id values outside the declared UUID format during isolated pilots. | Clarify the tag identifier format. Keep the primary asset UUID separate. |

## Unresolved (13)

| Operation and OAS route | Evidence | Suggested specification change or check |
| --- | --- | --- |
| [countOrgVtepStats](live-operations.md#countorgvtepstats)<br>`GET /api/v1/orgs/{org_id}/stats/vtep_peers/count` | HTTP 404 on the documented endpoint. | Verify route availability, cloud, access and prerequisites. |
| [countSiteVtepStats](live-operations.md#countsitevtepstats)<br>`GET /api/v1/sites/{site_id}/stats/vtep_peers/count` | HTTP 404 on the documented endpoint. | Verify route availability, cloud, access and prerequisites. |
| [countSiteWanUsage](live-operations.md#countsitewanusage)<br>`GET /api/v1/sites/{site_id}/wan_usages/count` | HTTP 400 with default and filtered parameters. | Document valid filter combinations and no-data errors. |
| [countSiteZoneSessions](live-operations.md#countsitezonesessions)<br>`GET /api/v1/sites/{site_id}/{zone_type}/count` | HTTP 404 on the documented endpoint. | Verify route availability, cloud, access and prerequisites. |
| [getOrgApplicationList](live-operations.md#getorgapplicationlist)<br>`GET /api/v1/orgs/{org_id}/wxtags/apps` | HTTP 404 on the documented endpoint. | Verify route availability, cloud, access and prerequisites. |
| [getOrgCurrentMatchingClientsOfAWxTag](live-operations.md#getorgcurrentmatchingclientsofawxtag)<br>`GET /api/v1/orgs/{org_id}/wxtags/{wxtag_id}/clients` | HTTP 404 on the documented endpoint. | Verify route availability, cloud, access and prerequisites. |
| [getSiteInsightMetrics](live-operations.md#getsiteinsightmetrics)<br>`GET /api/v1/sites/{site_id}/insights` | HTTP 404 on the documented endpoint. | Verify route availability, cloud, access and prerequisites. |
| [listSiteApps](live-operations.md#listsiteapps)<br>`GET /api/v1/sites/{site_id}/apps` | HTTP 404 on the documented endpoint. | Verify route availability, cloud, access and prerequisites. |
| [listSiteSecurityZonesDerived](live-operations.md#listsitesecurityzonesderived)<br>`GET /api/v1/sites/{site_id}/securityzones/derived` | HTTP 404 on the documented endpoint. | Verify route availability, cloud, access and prerequisites. |
| [listSiteZonePoliciesDerived](live-operations.md#listsitezonepoliciesderived)<br>`GET /api/v1/sites/{site_id}/zonepolicies/derived` | HTTP 404 on the documented endpoint. | Verify route availability, cloud, access and prerequisites. |
| [searchOrgVtepStats](live-operations.md#searchorgvtepstats)<br>`GET /api/v1/orgs/{org_id}/stats/vtep_peers/search` | HTTP 404 on the documented endpoint. | Verify route availability, cloud, access and prerequisites. |
| [searchSiteFlows](live-operations.md#searchsiteflows)<br>`GET /api/v1/sites/{site_id}/flows/search` | HTTP 404 on the documented endpoint. | Verify route availability, cloud, access and prerequisites. |
| [searchSiteVtepStats](live-operations.md#searchsitevtepstats)<br>`GET /api/v1/sites/{site_id}/stats/vtep_peers/search` | HTTP 404 on the documented endpoint. | Verify route availability, cloud, access and prerequisites. |

## Schema review (2)

| Operation and OAS route | Evidence | Suggested specification change or check |
| --- | --- | --- |
| [searchOrgPskPortalLogs](live-operations.md#searchorgpskportallogs)<br>`GET /api/v1/orgs/{org_id}/pskportals/logs/search` | query.name_id declares uuid. SSO NameID has a non-UUID example in the matching log results. | Reconcile the query schema with the example. |
| [updateOrgMultipleUserMacs](live-operations.md#updateorgmultipleusermacs)<br>`PUT /api/v1/orgs/{org_id}/usermacs` | The shared user_mac schema marks the item identity read-only. | Describe the update-specific identifier requirement. |

## Inbound webhook definitions

The receiver checks the envelope before processing an event. Review these missing requirements and the example mismatch against actual signed deliveries. The fixture tests do not establish vendor behavior.

| Topic | Property | Review |
| --- | --- | --- |
| client-info | events | Envelope requirement absent |
| client-info | topic | Envelope requirement absent |
| client-latency | events | Envelope requirement absent |
| client-latency | topic | Envelope requirement absent |
| discovered-raw-rssi | events | Envelope requirement absent |
| guest-authorizations | events | Envelope requirement absent |
| guest-authorizations | topic | Envelope requirement absent |
| nac-accounting | events | Envelope requirement absent |
| nac-accounting | topic | Envelope requirement absent |
| nac-events | events | Envelope requirement absent |
| nac-events | topic | Envelope requirement absent |
| rssizone | site_id | Example conflicts with declared scope format |

See [webhook coverage](webhook-coverage.md). The separate [WebSocket sample set](websocket-coverage.md) contains missing numeric separators for site-clients-stats. This is a sample syntax issue outside the REST specification.

## Cross-cutting checks

- 4000 distinct local references inspected. 0 failed resolution.
- 0 conflicts between explicit discriminator mapping keys and direct property enums. This check covers directly declared component properties only.
- Read-only discriminator exceptions for deviceprofile and mist_device need separate writable request schemas. See [payload validation](payload-validation-coverage.md).
- 80 of 80 numbered array reads lack declarations for all three pagination headers. This describes the documentation. See [observed continuation](mapped-coverage.md).
- [Configuration and statistics differences](configuration-metadata.md) are candidates for review. A field in one schema alone does not establish a defect in the other.
- [Read-only creation fields](creation-references.md) remain protected except for the verified zone creation case.

See [operation evidence](live-09-coverage.csv), [unresolved endpoint diagnostics](endpoint-discrepancies.md) and [machine-readable findings](../generated/oas-issues.json). Rebuild with `npm run oas:issues`.
