# Header pagination evidence

OAS 2611.1.5 · 80 numbered array GETs · 0 declaring all three headers · 4 reviewed exceptions.

The runtime checks X-Page-Page, X-Page-Limit and X-Page-Total. The table describes HTTP 200 schemas and optional integer queries. Header declarations do not establish live behavior.

Only emptyArrayPage accepts a headerless empty first array as complete. Eligibility alone never activates a policy. Nonempty headerless arrays remain incomplete in Limit and fail Return All.

| GET | Page default / minimum | Limit default | Array schema | Item type | Declared paging headers | Schema review | Policy |
| --- | --- | --- | --- | --- | --- | --- | --- |
| getOrgInventory | 1 / 1 | 100 | inventory_list | object | none | compatible | headers |
| getSiteAssetsOfInterest | 1 / 1 | 100 | assets_of_interest | object | none | compatible | headers |
| getSiteSiteRfdiagRecording | 1 / 1 | 100 | rf_diag_info_list | array | none | ambiguous or non-object rows | headers |
| getSiteWirelessClientsStatsByMap | 1 / 1 | 100 | stats_wireless_clients | object | none | compatible | emptyArrayPage |
| listInstallerListOfRecentlyClaimedDevices | 1 / 1 | 100 | installer_devices | object | none | compatible | headers |
| listMspOrgStats | 1 / 1 | 100 | stats_orgs | object | none | compatible | headers |
| listOrgAlarmTemplates | 1 / 1 | 100 | alarm_templates | object | none | compatible | headers |
| listOrgAntivirusProfiles | 1 / 1 | 100 | avprofiles | object | none | compatible | headers |
| listOrgApsMacs | 1 / 1 | 100 | ap_radio_macs | object | none | empty array not established | emptyArrayPage |
| listOrgAptemplates | 1 / 1 | 100 | ap_templates | object | none | compatible | headers |
| listOrgAssetFilters | 1 / 1 | 100 | asset_filters | object | none | compatible | headers |
| listOrgAssets | 1 / 1 | 100 | assets | object | none | compatible | headers |
| listOrgAssetsStats | 1 / 1 | 100 | stats_assets | object | none | compatible | headers |
| listOrgDeviceProfiles | 1 / 1 | 100 | deviceprofiles | object (ap, gateway, switch) | none | compatible | headers |
| listOrgDevicesStats | 1 / 1 | 100 | stats_devices | object (ap, gateway, switch) | none | compatible | headers |
| listOrgEvpnTopologies | 1 / 1 | 100 | evpn_topologies_response | object | none | compatible | headers |
| listOrgGatewayTemplates | 1 / 1 | 100 | gateway_templates | object | none | compatible | headers |
| listOrgIdpProfiles | 1 / 1 | 100 | idp_profiles | object | none | compatible | headers |
| listOrgJsiDevices | 1 / 1 | 100 | jse_devices | object | none | compatible | headers |
| listOrgJsiPastPurchases | 1 / 1 | 100 | js_inventory | object | none | compatible | headers |
| listOrgMxEdgeClusters | 1 / 1 | 100 | mxclusters | object | none | compatible | headers |
| listOrgMxEdges | 1 / 1 | 100 | mxedges | object | none | compatible | headers |
| listOrgMxEdgesStats | 1 / 1 | 100 | stats_mxedges | object | none | compatible | headers |
| listOrgMxTunnels | 1 / 1 | 100 | mxtunnels | object | none | compatible | headers |
| listOrgNacPortals | 1 / 1 | 100 | nac_portals | object | none | compatible | headers |
| listOrgNacRules | 1 / 1 | 100 | nac_rules | object | none | compatible | headers |
| listOrgNacTags | 1 / 1 | 100 | nac_tags | object | none | compatible | headers |
| listOrgNetworks | 1 / 1 | 100 | networks | object | none | compatible | headers |
| listOrgNetworkTemplates | 1 / 1 | 100 | network_templates | object | none | compatible | headers |
| listOrgOtherDevices | 1 / 1 | 100 | device_others | object | none | compatible | headers |
| listOrgPmaDashboards | 1 / 1 | 100 | response_pma_dashboards | object | none | compatible | headers |
| listOrgPskPortals | 1 / 1 | 100 | psk_portal_list | object | none | compatible | headers |
| listOrgPsks | 1 / 1 | 100 | psk_list | object | none | compatible | headers |
| listOrgRfTemplates | 1 / 1 | 100 | rf_templates | object | none | compatible | headers |
| listOrgSecIntelProfiles | 1 / 1 | 100 | secintel_profiles | object | none | compatible | headers |
| listOrgSecPolicies | 1 / 1 | 100 | secpolicy_list | object | none | compatible | headers |
| listOrgSecurityZones | 1 / 1 | 100 | securityzones | object | none | compatible | headers |
| listOrgServicePolicies | 1 / 1 | 100 | org_service_policies | object | none | compatible | headers |
| listOrgServices | 1 / 1 | 100 | services | object | none | compatible | headers |
| listOrgSiteGroups | 1 / 1 | 100 | sitegroups | object | none | compatible | headers |
| listOrgSites | 1 / 1 | 100 | sites | object | none | compatible | headers |
| listOrgSiteStats | 1 / 1 | 100 | stats_sites | object | none | compatible | headers |
| listOrgSiteTemplates | 1 / 1 | 100 | site_templates | object | none | compatible | headers |
| listOrgSsoRoles | 1 / 1 | 100 | sso_roles_org | object | none | compatible | headers |
| listOrgSsos | 1 / 1 | 100 | ssos | object | none | compatible | headers |
| listOrgTemplates | 1 / 1 | 100 | templates | object | none | compatible | headers |
| listOrgVpns | 1 / 1 | 100 | vpns | object | none | compatible | headers |
| listOrgWebhooks | 1 / 1 | 100 | webhooks | object | none | compatible | headers |
| listOrgWlans | 1 / 1 | 100 | wlans | object | none | compatible | headers |
| listOrgWxRules | 1 / 1 | 100 | wxlan_rules | object | none | compatible | headers |
| listOrgWxTags | 1 / 1 | 100 | wxlan_tags | object | none | compatible | headers |
| listOrgWxTunnels | 1 / 1 | 100 | wxlan_tunnels | object | none | compatible | headers |
| listOrgZonePolicies | 1 / 1 | 100 | zonepolicies | object | none | compatible | headers |
| listSiteAAMWProfilesDerived | 1 / 1 | 100 | avprofiles | object | none | compatible | headers |
| listSiteAntivirusProfilesDerived | 1 / 1 | 100 | avprofiles | object | none | compatible | headers |
| listSiteAssetFilters | 1 / 1 | 100 | asset_filters | object | none | compatible | headers |
| listSiteAssets | 1 / 1 | 100 | assets | object | none | compatible | headers |
| listSiteAssetsStats | 1 / 1 | 100 | stats_assets | object | none | compatible | headers |
| listSiteBeacons | 1 / 1 | 100 | beacons | object | none | compatible | headers |
| listSiteBeaconsStats | 1 / 1 | 100 | stats_beacons | object | none | compatible | emptyArrayPage |
| listSiteDevices | 1 / 1 | 100 | config_devices | object (ap, gateway, switch) | none | compatible | headers |
| listSiteDevicesStats | 1 / 1 | 100 | stats_devices | object (ap, gateway, switch) | none | compatible | headers |
| listSiteDiscoveredAssets | 1 / 1 | 100 | assets | object | none | compatible | headers |
| listSiteEvpnTopologies | 1 / 1 | 100 | evpn_topologies_response | object | none | compatible | headers |
| listSiteIdpProfilesDerived | 1 / 1 | 100 | avprofiles | object | none | compatible | headers |
| listSiteMaps | 1 / 1 | 100 | maps | object | none | compatible | headers |
| listSiteMapStacks | 1 / 1 | 100 | mapstacks | object | none | compatible | headers |
| listSiteMxEdges | 1 / 1 | 100 | mxedges | object | none | compatible | headers |
| listSiteMxEdgesStats | 1 / 1 | 100 | stats_mxedges | object | none | compatible | headers |
| listSiteOtherDevices | 1 / 1 | 100 | device_others | object | none | compatible | headers |
| listSitePsks | 1 / 1 | 100 | psk_list | object | none | compatible | headers |
| listSiteRssiZones | 1 / 1 | 100 | rssi_zones | object | none | compatible | headers |
| listSiteVBeacons | 1 / 1 | 100 | vbeacons | object | none | compatible | headers |
| listSiteWebhooks | 1 / 1 | 100 | webhooks | object | none | compatible | headers |
| listSiteWlans | 1 / 1 | 100 | wlans | object | none | compatible | headers |
| listSiteWxRules | 1 / 1 | 100 | wxlan_rules | object | none | compatible | headers |
| listSiteWxTags | 1 / 1 | 100 | wxlan_tags | object | none | compatible | headers |
| listSiteWxTunnels | 1 / 1 | 100 | wxlan_tunnels | object | none | compatible | headers |
| listSiteZones | 1 / 1 | 100 | zones | object | none | compatible | headers |
| searchOrgUserMacs | 1 / 1 | 100 | user_macs | object | none | compatible | headers or cursor results |
