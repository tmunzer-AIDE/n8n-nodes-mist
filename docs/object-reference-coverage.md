# Generated body/query object-reference coverage

Generated from the pinned OAS, [resource aliases and exceptions](../oas/object-references.json) and schema-checked resource lookup registry. Do not hand-edit.

312 body-field occurrences (including 154 nested) and 153 query-field occurrences have searchable references. Entries support From List, By ID and expressions. JSON bodies retain their original values. Other foreign keys remain unmapped; this is generated coverage, not live Mist verification.

392 selectors inferred. 16 use resource aliases and 57 use explicit exceptions. The [gap report](object-reference-gaps.md) lists 339 unbound ID-like fields, including non-resource IDs.

## What the selectors offer

| Source type | Fields | Choices |
| --- | ---: | --- |
| Destination candidate | 2 | Managed membership or verified grants. Mist checks the license and quantity. |
| Scoped collection | 373 | Objects in the resolved scope. Eligibility for the action may require further checks. |
| Selected path | 11 | Only the ID already entered on this action. |
| Verified owner | 3 | Only the owner returned for the selected object. |
| Existing value | 15 | Only saved assignments. Use By ID for a different value. |
| Observed value | 61 | Partial results from assignments, searches or statistics. Missing IDs can still be valid. |

## Selectors by field

| Location | Operation | Field | Source type | Lookup source | Parent context | Wire value | Nullable | Origin |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| body | ackOrgMultipleAlarms | alarm_ids | Scoped collection | searchOrgAlarms | Action organization / credential default | array | No | inferred |
| body | AckSiteMultipleAlarms | alarm_ids | Scoped collection | searchSiteAlarms | Action site | array | No | inferred |
| body | applySiteAutoMapAssignment | map_ids | Scoped collection | listSiteMaps | Action site | array | No | inferred |
| body | assignOrgMxEdgeToSite | mxedge_ids | Scoped collection | listOrgMxEdges | Action organization / credential default | array | No | inferred |
| body | assignOrgMxEdgeToSite | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| body | clearSiteAutoMapAssignment | map_ids | Scoped collection | listSiteMaps | Action site | array | No | inferred |
| body | clearSiteMultipleDevicePendingVersion | device_ids | Scoped collection | listSiteDevices | Action site | array | No | inferred |
| body | createInstallerMap | mapstack_id | Scoped collection | listSiteMapStacks | Uses the unique installer site with the selected name. | scalar | No | inferred |
| body | createMspOrg | orggroup_ids | Scoped collection | listMspOrgGroups | Action MSP | array | No | inferred |
| body | createMspOrgGroup | org_ids | Scoped collection | listMspOrgs | Action MSP | array | No | inferred |
| body | createMspSso | mxedge_proxy.mxcluster_id | Scoped collection | listOrgMxEdgeClusters | Choose a lookup organization to browse this list, or enter IDs directly. | scalar | No | inferred |
| body | createMspSsoRole | privileges.org_id | Scoped collection | listMspOrgs | Action MSP | scalar | No | inferred |
| body | createMspSsoRole | privileges.orggroup_id | Scoped collection | listMspOrgGroups | Action MSP | scalar | No | inferred |
| body | createOrgApiToken | privileges.site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| body | createOrgApiToken | privileges.sitegroup_id | Scoped collection | listOrgSiteGroups | Action organization / credential default | scalar | No | inferred |
| body | createOrgAsset | map_id | Scoped collection | listSiteMaps | Choose a lookup site to browse this list, or enter IDs directly. | scalar | No | inferred |
| body | createOrgAssetFilter | mfg_company_id | Observed value | listOrgAssetsStats | Observed mfg_company_id in up to 500 records (partial) | integer | No | exception |
| body | createOrgDeviceProfile | deviceprofile_gateway.networks.zone_id | Scoped collection | listOrgSecurityZones | Action organization / credential default | scalar | No | exception |
| body | createOrgDeviceProfile | deviceprofile_gateway.service_policies.antivirus.avprofile_id | Scoped collection | listOrgAntivirusProfiles | Action organization / credential default | scalar | No | inferred |
| body | createOrgDeviceProfile | deviceprofile_gateway.service_policies.idp.idpprofile_id | Scoped collection | listOrgIdpProfiles | Action organization / credential default | scalar | No | inferred |
| body | createOrgDeviceProfile | deviceprofile_gateway.service_policies.secintel.secintelprofile_id | Observed value | listOrgDeviceProfiles | Observed secintelprofile_id in up to 500 records (partial) | scalar | No | inferred |
| body | createOrgDeviceProfile | deviceprofile_gateway.service_policies.servicepolicy_id | Scoped collection | listOrgServicePolicies | Action organization / credential default | scalar | No | inferred |
| body | createOrgGatewayHaCluster | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| body | createOrgGatewayTemplate | networks.zone_id | Scoped collection | listOrgSecurityZones | Action organization / credential default | scalar | No | exception |
| body | createOrgGatewayTemplate | service_policies.antivirus.avprofile_id | Scoped collection | listOrgAntivirusProfiles | Action organization / credential default | scalar | No | inferred |
| body | createOrgGatewayTemplate | service_policies.idp.idpprofile_id | Scoped collection | listOrgIdpProfiles | Action organization / credential default | scalar | No | inferred |
| body | createOrgGatewayTemplate | service_policies.secintel.secintelprofile_id | Observed value | listOrgGatewayTemplates | Observed secintelprofile_id in up to 500 records (partial) | scalar | No | inferred |
| body | createOrgGatewayTemplate | service_policies.servicepolicy_id | Scoped collection | listOrgServicePolicies | Action organization / credential default | scalar | No | inferred |
| body | createOrgMxEdge | mxcluster_id | Scoped collection | listOrgMxEdgeClusters | Action organization / credential default | scalar | Yes | inferred |
| body | createOrgMxEdgeCluster | mist_nacedge.caching_site_ids | Scoped collection | listOrgSites | Action organization / credential default | array | No | exception |
| body | createOrgMxTunnel | anchor_mxtunnel_ids | Scoped collection | listOrgMxTunnels | Action organization / credential default | array | No | exception |
| body | createOrgMxTunnel | mxcluster_ids | Scoped collection | listOrgMxEdgeClusters | Action organization / credential default | array | No | inferred |
| body | createOrgNacRule | matching.site_ids | Scoped collection | listOrgSites | Action organization / credential default | array | No | inferred |
| body | createOrgNacRule | matching.sitegroup_ids | Scoped collection | listOrgSiteGroups | Action organization / credential default | array | No | inferred |
| body | createOrgNacRule | not_matching.site_ids | Scoped collection | listOrgSites | Action organization / credential default | array | No | inferred |
| body | createOrgNacRule | not_matching.sitegroup_ids | Scoped collection | listOrgSiteGroups | Action organization / credential default | array | No | inferred |
| body | createOrgNacTag | nacportal_id | Scoped collection | listOrgNacPortals | Action organization / credential default | scalar | No | inferred |
| body | createOrgNetwork | zone_id | Scoped collection | listOrgSecurityZones | Action organization / credential default | scalar | No | exception |
| body | createOrgSecPolicy | wlans.ap_ids | Observed value | listOrgDevicesStats | Action organization / credential default | array | Yes | inferred |
| body | createOrgSecPolicy | wlans.app_limit.wxtag_ids | Scoped collection | listOrgWxTags | Hostname WxLAN Tag IDs → Bandwidth (kbps) | dictionary | No | exception |
| body | createOrgSecPolicy | wlans.mxtunnel_id | Scoped collection | listOrgMxTunnels | Action organization / credential default | scalar | No | inferred |
| body | createOrgSecPolicy | wlans.mxtunnel_ids | Scoped collection | listOrgMxTunnels | Action organization / credential default | array | No | inferred |
| body | createOrgSecPolicy | wlans.radsec.mxcluster_ids | Scoped collection | listOrgMxEdgeClusters | Action organization / credential default | array | No | inferred |
| body | createOrgSecPolicy | wlans.template_id | Scoped collection | listOrgTemplates | Action organization / credential default | scalar | Yes | inferred |
| body | createOrgSecPolicy | wlans.wxtag_ids | Scoped collection | listOrgWxTags | Action organization / credential default | array | Yes | inferred |
| body | createOrgSecPolicy | wlans.wxtunnel_id | Scoped collection | listOrgWxTunnels | Action organization / credential default | scalar | Yes | inferred |
| body | createOrgSecPolicy | wlans.wxtunnel_remote_id | Scoped collection | getOrgWxTunnel | Selected wxtunnel_id in this row → sessions | scalar | Yes | exception |
| body | createOrgServicePolicy | aamw.aamwprofile_id | Scoped collection | listOrgAAMWProfiles | Action organization / credential default | scalar | No | inferred |
| body | createOrgServicePolicy | antivirus.avprofile_id | Scoped collection | listOrgAntivirusProfiles | Action organization / credential default | scalar | No | inferred |
| body | createOrgServicePolicy | idp.idpprofile_id | Scoped collection | listOrgIdpProfiles | Action organization / credential default | scalar | No | inferred |
| body | createOrgServicePolicy | secintel.secintelprofile_id | Observed value | listOrgServicePolicies | Observed secintelprofile_id in up to 500 records (partial) | scalar | No | inferred |
| body | createOrgSite | alarmtemplate_id | Scoped collection | listOrgAlarmTemplates | Action organization / credential default | scalar | Yes | inferred |
| body | createOrgSite | aptemplate_id | Scoped collection | listOrgAptemplates | Action organization / credential default | scalar | Yes | inferred |
| body | createOrgSite | gatewaytemplate_id | Scoped collection | listOrgGatewayTemplates | Action organization / credential default | scalar | Yes | inferred |
| body | createOrgSite | networktemplate_id | Scoped collection | listOrgNetworkTemplates | Action organization / credential default | scalar | Yes | inferred |
| body | createOrgSite | rftemplate_id | Scoped collection | listOrgRfTemplates | Action organization / credential default | scalar | Yes | inferred |
| body | createOrgSite | routertemplate_id | Observed value | listOrgSites | Observed routertemplate_id in up to 500 records (partial) | scalar | Yes | exception |
| body | createOrgSite | secpolicy_id | Scoped collection | listOrgSecPolicies | Action organization / credential default | scalar | Yes | inferred |
| body | createOrgSite | sitegroup_ids | Scoped collection | listOrgSiteGroups | Action organization / credential default | array | No | inferred |
| body | createOrgSite | sitetemplate_id | Observed value | listOrgSites | Observed sitetemplate_id in up to 500 records (partial) | scalar | Yes | inferred |
| body | createOrgSiteGroup | site_ids | Scoped collection | listOrgSites | Action organization / credential default | array | No | inferred |
| body | createOrgSiteTemplate | alarmtemplate_id | Scoped collection | listOrgAlarmTemplates | Action organization / credential default | scalar | Yes | inferred |
| body | createOrgSiteTemplate | aptemplate_id | Scoped collection | listOrgAptemplates | Action organization / credential default | scalar | Yes | inferred |
| body | createOrgSiteTemplate | gatewaytemplate_id | Scoped collection | listOrgGatewayTemplates | Action organization / credential default | scalar | Yes | inferred |
| body | createOrgSiteTemplate | networktemplate_id | Scoped collection | listOrgNetworkTemplates | Action organization / credential default | scalar | Yes | inferred |
| body | createOrgSiteTemplate | rftemplate_id | Scoped collection | listOrgRfTemplates | Action organization / credential default | scalar | Yes | inferred |
| body | createOrgSiteTemplate | secpolicy_id | Scoped collection | listOrgSecPolicies | Action organization / credential default | scalar | Yes | inferred |
| body | createOrgSiteTemplate | sitegroup_ids | Scoped collection | listOrgSiteGroups | Action organization / credential default | array | No | inferred |
| body | createOrgSso | mxedge_proxy.mxcluster_id | Scoped collection | listOrgMxEdgeClusters | Action organization / credential default | scalar | No | inferred |
| body | createOrgSsoRole | org_id | Selected path | Selected path | Use the selected organization. | scalar | No | inferred |
| body | createOrgSsoRole | privileges.site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| body | createOrgSsoRole | privileges.sitegroup_id | Scoped collection | listOrgSiteGroups | Action organization / credential default | scalar | No | inferred |
| body | createOrgTemplate | applies.org_id | Selected path | Selected path | Use the selected organization. | scalar | No | inferred |
| body | createOrgTemplate | applies.site_ids | Scoped collection | listOrgSites | Action organization / credential default | array | No | inferred |
| body | createOrgTemplate | applies.sitegroup_ids | Scoped collection | listOrgSiteGroups | Action organization / credential default | array | No | inferred |
| body | createOrgTemplate | deviceprofile_ids | Scoped collection | listOrgDeviceProfiles | Action organization / credential default | array | No | inferred |
| body | createOrgTemplate | exceptions.site_ids | Scoped collection | listOrgSites | Action organization / credential default | array | No | inferred |
| body | createOrgTemplate | exceptions.sitegroup_ids | Scoped collection | listOrgSiteGroups | Action organization / credential default | array | No | inferred |
| body | createOrgWebhook | assetfilter_ids | Scoped collection | listOrgAssetFilters | Action organization / credential default | array | No | inferred |
| body | createOrgWlan | ap_ids | Observed value | listOrgDevicesStats | Action organization / credential default | array | Yes | inferred |
| body | createOrgWlan | app_limit.wxtag_ids | Scoped collection | listOrgWxTags | Hostname WxLAN Tag IDs → Bandwidth (kbps) | dictionary | No | exception |
| body | createOrgWlan | mxtunnel_id | Scoped collection | listOrgMxTunnels | Action organization / credential default | scalar | No | inferred |
| body | createOrgWlan | mxtunnel_ids | Scoped collection | listOrgMxTunnels | Action organization / credential default | array | No | inferred |
| body | createOrgWlan | radsec.mxcluster_ids | Scoped collection | listOrgMxEdgeClusters | Action organization / credential default | array | No | inferred |
| body | createOrgWlan | template_id | Scoped collection | listOrgTemplates | Action organization / credential default | scalar | Yes | inferred |
| body | createOrgWlan | wxtag_ids | Scoped collection | listOrgWxTags | Action organization / credential default | array | Yes | inferred |
| body | createOrgWlan | wxtunnel_id | Scoped collection | listOrgWxTunnels | Action organization / credential default | scalar | Yes | inferred |
| body | createOrgWlan | wxtunnel_remote_id | Scoped collection | getOrgWxTunnel | Selected wxtunnel_id → sessions | scalar | Yes | exception |
| body | createOrgWxRule | template_id | Scoped collection | listOrgTemplates | Action organization / credential default | scalar | No | inferred |
| body | createSiteAsset | map_id | Scoped collection | listSiteMaps | Action site | scalar | No | inferred |
| body | createSiteAssetFilter | mfg_company_id | Observed value | listSiteAssetsStats | Observed mfg_company_id in up to 500 records (partial) | integer | No | exception |
| body | createSiteBeacon | map_id | Scoped collection | listSiteMaps | Action site | scalar | No | inferred |
| body | createSiteMap | mapstack_id | Scoped collection | listSiteMapStacks | Action site | scalar | No | inferred |
| body | createSiteVBeacon | map_id | Scoped collection | listSiteMaps | Action site | scalar | No | inferred |
| body | createSiteWebhook | assetfilter_ids | Scoped collection | listSiteAssetFilters | Action site | array | No | inferred |
| body | createSiteWlan | ap_ids | Scoped collection | listSiteDevices | Action site | array | Yes | inferred |
| body | createSiteWlan | app_limit.wxtag_ids | Scoped collection | listSiteWxTags | Hostname WxLAN Tag IDs → Bandwidth (kbps) | dictionary | No | exception |
| body | createSiteWlan | mxtunnel_id | Scoped collection | listOrgMxTunnels | Organization resolved from selected site | scalar | No | inferred |
| body | createSiteWlan | mxtunnel_ids | Scoped collection | listOrgMxTunnels | Organization resolved from selected site | array | No | inferred |
| body | createSiteWlan | radsec.mxcluster_ids | Scoped collection | listOrgMxEdgeClusters | Organization resolved from selected site | array | No | inferred |
| body | createSiteWlan | template_id | Scoped collection | listOrgTemplates | Organization resolved from selected site | scalar | Yes | inferred |
| body | createSiteWlan | wxtag_ids | Scoped collection | listSiteWxTags | Action site | array | Yes | inferred |
| body | createSiteWlan | wxtunnel_id | Scoped collection | listSiteWxTunnels | Action site | scalar | Yes | inferred |
| body | createSiteWlan | wxtunnel_remote_id | Scoped collection | getSiteWxTunnel | Selected wxtunnel_id → sessions | scalar | Yes | exception |
| body | createSiteZone | map_id | Scoped collection | listSiteMaps | Action site | scalar | No | inferred |
| body | deleteOrgMultipleUserMacs | usermac_ids | Scoped collection | searchOrgUserMacs | Action organization / credential default | array | No | inferred |
| body | deleteOrgPskList | psk_ids | Scoped collection | listOrgPsks | Action organization / credential default | array | No | inferred |
| body | importSiteDevices | items.deviceprofile_id | Scoped collection | listOrgDeviceProfiles | Organization resolved from selected site | scalar | Yes | inferred |
| body | importSiteDevices | items.map_id | Scoped collection | listSiteMaps | Action site | scalar | No | inferred |
| body | initiateSiteAnalyzeSpectrum | device_id | Scoped collection | listSiteDevices | Action site | scalar | No | inferred |
| body | initiateSiteAnalyzeSpectrum | device_ids | Scoped collection | listSiteDevices | Action site | array | No | inferred |
| body | inviteMspAdmin | privileges.msp_id | Selected path | Selected path | Use the selected MSP. | scalar | No | inferred |
| body | inviteMspAdmin | privileges.org_id | Scoped collection | listMspOrgs | Action MSP | scalar | No | inferred |
| body | inviteMspAdmin | privileges.orggroup_ids | Scoped collection | listMspOrgGroups | Action MSP | array | No | inferred |
| body | inviteMspAdmin | privileges.site_id | Scoped collection | listOrgSites | Choose a lookup organization to browse this list, or enter IDs directly. | scalar | No | inferred |
| body | inviteMspAdmin | privileges.sitegroup_ids | Scoped collection | listOrgSiteGroups | Choose a lookup organization to browse this list, or enter IDs directly. | array | No | inferred |
| body | inviteOrgAdmin | privileges.msp_id | Verified owner | getOrg | Uses the selected organization’s owning MSP. | scalar | No | inferred |
| body | inviteOrgAdmin | privileges.org_id | Selected path | Selected path | Use the selected organization. | scalar | No | inferred |
| body | inviteOrgAdmin | privileges.orggroup_ids | Scoped collection | listMspOrgGroups | Uses the selected organization’s owning MSP. | array | No | inferred |
| body | inviteOrgAdmin | privileges.site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| body | inviteOrgAdmin | privileges.sitegroup_ids | Scoped collection | listOrgSiteGroups | Action organization / credential default | array | No | inferred |
| body | manageMspOrgs | org_ids | Scoped collection | listMspOrgs | Action MSP when op = unassign (manual otherwise) | array | No | exception |
| body | moveOrDeleteMspLicenseToAnotherOrg | amendment_id | Scoped collection | listMspLicenses | Action MSP when op = unamend (manual otherwise) | scalar | No | inferred |
| body | moveOrDeleteMspLicenseToAnotherOrg | dst_org_id | Destination candidate | listMspOrgs | Managed organizations of the selected MSP when op = amend (manual otherwise) | scalar | No | exception |
| body | moveOrDeleteMspLicenseToAnotherOrg | subscription_id | Scoped collection | listMspLicenses | Action MSP when op = amend, annotate, delete (manual otherwise) | scalar | No | inferred |
| body | moveOrDeleteOrgLicenseToAnotherOrg | amendment_id | Scoped collection | getOrgLicensesSummary | Action organization / credential default when op = unamend (manual otherwise) | scalar | No | inferred |
| body | moveOrDeleteOrgLicenseToAnotherOrg | dst_org_id | Destination candidate | getSelf | Other organizations with explicit admin access on both source and destination when op = amend (manual otherwise) | scalar | No | exception |
| body | moveOrDeleteOrgLicenseToAnotherOrg | subscription_id | Scoped collection | getOrgLicensesSummary | Action organization / credential default when op = amend, annotate, delete (manual otherwise) | scalar | No | inferred |
| body | provisionInstallerDevices | map_id | Scoped collection | listSiteMaps | Choose a site in the same form before loading this list. | scalar | No | inferred |
| body | provisionInstallerDevices | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| body | replaceOrgDevices | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| body | restartSiteMultipleDevices | device_ids | Scoped collection | listSiteDevices | Action site | array | No | inferred |
| body | restoreSiteMultipleDeviceBackupVersion | device_ids | Scoped collection | listSiteDevices | Action site | array | No | inferred |
| body | sendSiteDevicesArbitraryBleBeacon | map_ids | Scoped collection | listSiteMaps | Action site | array | No | inferred |
| body | showSiteDeviceArpTable | port_id | Observed value | getSiteDeviceStats | Reported interface IDs on this device. Logical units are preserved. | scalar | No | exception |
| body | showSiteDeviceDot1xTable | port_id | Observed value | getSiteDeviceStats | Reported interface IDs on this device. Logical units are preserved. | scalar | No | exception |
| body | showSiteDeviceEvpnDatabase | port_id | Observed value | getSiteDeviceStats | Reported interface IDs on this device. Logical units are preserved. | scalar | No | exception |
| body | showSiteDeviceMacTable | port_id | Observed value | getSiteDeviceStats | Reported interface IDs on this device. Logical units are preserved. | scalar | No | exception |
| body | showSiteGatewayOspfInterfaces | port_id | Observed value | searchSiteOspfStats | Observed OSPF peer interfaces on the selected gateway. | scalar | No | exception |
| body | showSiteGatewayOspfNeighbors | port_id | Observed value | searchSiteOspfStats | Observed OSPF peer interfaces on the selected gateway. | scalar | No | exception |
| body | startSitePacketCapture | capture_radiotap.wlan_id | Scoped collection | listSiteWlans | Action site | scalar | No | inferred |
| body | startSitePacketCapture | capture_radiotapwired.wlan_id | Scoped collection | listSiteWlans | Action site | scalar | Yes | inferred |
| body | startSitePacketCapture | capture_wireless.wlan_id | Scoped collection | listSiteWlans | Action site | scalar | No | inferred |
| body | startSiteRecording | sdkclient_id | Observed value | getSiteSdkStatsByMap | Choose a lookup map to see observed clients. Statistics may be incomplete. Use By ID for other clients. when type = sdkclient (manual otherwise) | scalar | No | exception |
| body | suppressOrgAlarm | applies.site_ids | Scoped collection | listOrgSites | Action organization / credential default | array | No | inferred |
| body | suppressOrgAlarm | applies.sitegroup_ids | Scoped collection | listOrgSiteGroups | Action organization / credential default | array | No | inferred |
| body | unackOrgMultipleAlarms | alarm_ids | Scoped collection | searchOrgAlarms | Action organization / credential default | array | No | inferred |
| body | unackSiteMultipleAlarms | alarm_ids | Scoped collection | searchSiteAlarms | Action site | array | No | inferred |
| body | unassignOrgMxEdgeFromSite | mxedge_ids | Scoped collection | listOrgMxEdges | Action organization / credential default | array | No | inferred |
| body | updateInstallerMap | mapstack_id | Scoped collection | listSiteMapStacks | Uses the unique installer site with the selected name. | scalar | No | inferred |
| body | updateMspAdmin | privileges.msp_id | Selected path | Selected path | Use the selected MSP. | scalar | No | inferred |
| body | updateMspAdmin | privileges.org_id | Scoped collection | listMspOrgs | Action MSP | scalar | No | inferred |
| body | updateMspAdmin | privileges.orggroup_ids | Scoped collection | listMspOrgGroups | Action MSP | array | No | inferred |
| body | updateMspAdmin | privileges.site_id | Scoped collection | listOrgSites | Choose a lookup organization to browse this list, or enter IDs directly. | scalar | No | inferred |
| body | updateMspAdmin | privileges.sitegroup_ids | Scoped collection | listOrgSiteGroups | Choose a lookup organization to browse this list, or enter IDs directly. | array | No | inferred |
| body | updateMspAdminInvite | privileges.msp_id | Selected path | Selected path | Use the selected MSP. | scalar | No | inferred |
| body | updateMspAdminInvite | privileges.org_id | Scoped collection | listMspOrgs | Action MSP | scalar | No | inferred |
| body | updateMspAdminInvite | privileges.orggroup_ids | Scoped collection | listMspOrgGroups | Action MSP | array | No | inferred |
| body | updateMspAdminInvite | privileges.site_id | Scoped collection | listOrgSites | Choose a lookup organization to browse this list, or enter IDs directly. | scalar | No | inferred |
| body | updateMspAdminInvite | privileges.sitegroup_ids | Scoped collection | listOrgSiteGroups | Choose a lookup organization to browse this list, or enter IDs directly. | array | No | inferred |
| body | updateMspOrg | alarmtemplate_id | Scoped collection | listOrgAlarmTemplates | Action organization / credential default | scalar | Yes | inferred |
| body | updateMspOrg | orggroup_ids | Scoped collection | listMspOrgGroups | Action MSP | array | No | inferred |
| body | updateMspOrgGroup | org_ids | Scoped collection | listMspOrgs | Action MSP | array | No | inferred |
| body | updateMspSso | mxedge_proxy.mxcluster_id | Scoped collection | listOrgMxEdgeClusters | Choose a lookup organization to browse this list, or enter IDs directly. | scalar | No | inferred |
| body | updateMspSsoRole | privileges.org_id | Scoped collection | listMspOrgs | Action MSP | scalar | No | inferred |
| body | updateMspSsoRole | privileges.orggroup_id | Scoped collection | listMspOrgGroups | Action MSP | scalar | No | inferred |
| body | updateOrg | alarmtemplate_id | Scoped collection | listOrgAlarmTemplates | Action organization / credential default | scalar | Yes | inferred |
| body | updateOrg | orggroup_ids | Scoped collection | listMspOrgGroups | Uses the selected organization’s owning MSP. | array | No | inferred |
| body | updateOrgAdmin | privileges.msp_id | Verified owner | getOrg | Uses the selected organization’s owning MSP. | scalar | No | inferred |
| body | updateOrgAdmin | privileges.org_id | Selected path | Selected path | Use the selected organization. | scalar | No | inferred |
| body | updateOrgAdmin | privileges.orggroup_ids | Scoped collection | listMspOrgGroups | Uses the selected organization’s owning MSP. | array | No | inferred |
| body | updateOrgAdmin | privileges.site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| body | updateOrgAdmin | privileges.sitegroup_ids | Scoped collection | listOrgSiteGroups | Action organization / credential default | array | No | inferred |
| body | updateOrgAdminInvite | privileges.msp_id | Verified owner | getOrg | Uses the selected organization’s owning MSP. | scalar | No | inferred |
| body | updateOrgAdminInvite | privileges.org_id | Selected path | Selected path | Use the selected organization. | scalar | No | inferred |
| body | updateOrgAdminInvite | privileges.orggroup_ids | Scoped collection | listMspOrgGroups | Uses the selected organization’s owning MSP. | array | No | inferred |
| body | updateOrgAdminInvite | privileges.site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| body | updateOrgAdminInvite | privileges.sitegroup_ids | Scoped collection | listOrgSiteGroups | Action organization / credential default | array | No | inferred |
| body | updateOrgApiToken | privileges.site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| body | updateOrgApiToken | privileges.sitegroup_id | Scoped collection | listOrgSiteGroups | Action organization / credential default | scalar | No | inferred |
| body | updateOrgAsset | map_id | Scoped collection | listSiteMaps | Uses the existing object’s site. | scalar | No | inferred |
| body | updateOrgAsset | tag_id | Existing value | getOrgAsset | Current tag_id on the selected object only | scalar | No | inferred |
| body | updateOrgAssetFilter | mfg_company_id | Observed value | listOrgAssetsStats | Observed mfg_company_id in up to 500 records (partial) | integer | No | exception |
| body | updateOrgDeviceProfile | deviceprofile_gateway.networks.zone_id | Scoped collection | listOrgSecurityZones | Action organization / credential default | scalar | No | exception |
| body | updateOrgDeviceProfile | deviceprofile_gateway.service_policies.antivirus.avprofile_id | Scoped collection | listOrgAntivirusProfiles | Action organization / credential default | scalar | No | inferred |
| body | updateOrgDeviceProfile | deviceprofile_gateway.service_policies.idp.idpprofile_id | Scoped collection | listOrgIdpProfiles | Action organization / credential default | scalar | No | inferred |
| body | updateOrgDeviceProfile | deviceprofile_gateway.service_policies.secintel.secintelprofile_id | Existing value | getOrgDeviceProfile | Distinct assignments across saved rows of this object | scalar | No | inferred |
| body | updateOrgDeviceProfile | deviceprofile_gateway.service_policies.servicepolicy_id | Scoped collection | listOrgServicePolicies | Action organization / credential default | scalar | No | inferred |
| body | updateOrgGatewayTemplate | networks.zone_id | Scoped collection | listOrgSecurityZones | Action organization / credential default | scalar | No | exception |
| body | updateOrgGatewayTemplate | service_policies.antivirus.avprofile_id | Scoped collection | listOrgAntivirusProfiles | Action organization / credential default | scalar | No | inferred |
| body | updateOrgGatewayTemplate | service_policies.idp.idpprofile_id | Scoped collection | listOrgIdpProfiles | Action organization / credential default | scalar | No | inferred |
| body | updateOrgGatewayTemplate | service_policies.secintel.secintelprofile_id | Existing value | getOrgGatewayTemplate | Distinct assignments across saved rows of this object | scalar | No | inferred |
| body | updateOrgGatewayTemplate | service_policies.servicepolicy_id | Scoped collection | listOrgServicePolicies | Action organization / credential default | scalar | No | inferred |
| body | updateOrgGuestAuthorization | wlan_id | Scoped collection | listOrgWlans | Action organization / credential default | scalar | No | inferred |
| body | updateOrgInventoryAssignment | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| body | updateOrgMxEdge | mxcluster_id | Scoped collection | listOrgMxEdgeClusters | Action organization / credential default | scalar | Yes | inferred |
| body | updateOrgMxEdgeCluster | mist_nacedge.caching_site_ids | Scoped collection | listOrgSites | Action organization / credential default | array | No | exception |
| body | updateOrgMxEdgeUpgrade | mxedge_ids | Scoped collection | listOrgMxEdges | Action organization / credential default | array | No | inferred |
| body | updateOrgMxTunnel | anchor_mxtunnel_ids | Scoped collection | listOrgMxTunnels | Action organization / credential default | array | No | exception |
| body | updateOrgMxTunnel | mxcluster_ids | Scoped collection | listOrgMxEdgeClusters | Action organization / credential default | array | No | inferred |
| body | updateOrgNacRule | matching.site_ids | Scoped collection | listOrgSites | Action organization / credential default | array | No | inferred |
| body | updateOrgNacRule | matching.sitegroup_ids | Scoped collection | listOrgSiteGroups | Action organization / credential default | array | No | inferred |
| body | updateOrgNacRule | not_matching.site_ids | Scoped collection | listOrgSites | Action organization / credential default | array | No | inferred |
| body | updateOrgNacRule | not_matching.sitegroup_ids | Scoped collection | listOrgSiteGroups | Action organization / credential default | array | No | inferred |
| body | updateOrgNacTag | nacportal_id | Scoped collection | listOrgNacPortals | Action organization / credential default | scalar | No | inferred |
| body | updateOrgNetwork | zone_id | Scoped collection | listOrgSecurityZones | Action organization / credential default | scalar | No | exception |
| body | updateOrgOauthAppAccount | account_id | Selected path | Selected path | Reuse path account_id locally | scalar | No | inferred |
| body | updateOrgOtherDevice | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| body | updateOrgOtherDevices | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| body | updateOrgSecPolicy | wlans.ap_ids | Observed value | listOrgDevicesStats | Action organization / credential default | array | Yes | inferred |
| body | updateOrgSecPolicy | wlans.app_limit.wxtag_ids | Scoped collection | listOrgWxTags | Hostname WxLAN Tag IDs → Bandwidth (kbps) | dictionary | No | exception |
| body | updateOrgSecPolicy | wlans.mxtunnel_id | Scoped collection | listOrgMxTunnels | Action organization / credential default | scalar | No | inferred |
| body | updateOrgSecPolicy | wlans.mxtunnel_ids | Scoped collection | listOrgMxTunnels | Action organization / credential default | array | No | inferred |
| body | updateOrgSecPolicy | wlans.radsec.mxcluster_ids | Scoped collection | listOrgMxEdgeClusters | Action organization / credential default | array | No | inferred |
| body | updateOrgSecPolicy | wlans.template_id | Scoped collection | listOrgTemplates | Action organization / credential default | scalar | Yes | inferred |
| body | updateOrgSecPolicy | wlans.wxtag_ids | Scoped collection | listOrgWxTags | Action organization / credential default | array | Yes | inferred |
| body | updateOrgSecPolicy | wlans.wxtunnel_id | Scoped collection | listOrgWxTunnels | Action organization / credential default | scalar | Yes | inferred |
| body | updateOrgSecPolicy | wlans.wxtunnel_remote_id | Scoped collection | getOrgWxTunnel | Selected wxtunnel_id in this row → sessions | scalar | Yes | exception |
| body | updateOrgServicePolicy | aamw.aamwprofile_id | Scoped collection | listOrgAAMWProfiles | Action organization / credential default | scalar | No | inferred |
| body | updateOrgServicePolicy | antivirus.avprofile_id | Scoped collection | listOrgAntivirusProfiles | Action organization / credential default | scalar | No | inferred |
| body | updateOrgServicePolicy | idp.idpprofile_id | Scoped collection | listOrgIdpProfiles | Action organization / credential default | scalar | No | inferred |
| body | updateOrgServicePolicy | secintel.secintelprofile_id | Existing value | getOrgServicePolicy | Current secintelprofile_id on the selected object only | scalar | No | inferred |
| body | updateOrgSettings | auto_deviceprofile_assignment.rules.gatewaytemplate_id | Scoped collection | listOrgGatewayTemplates | Action organization / credential default | scalar | No | inferred |
| body | updateOrgSettings | auto_site_assignment.rules.gatewaytemplate_id | Scoped collection | listOrgGatewayTemplates | Action organization / credential default | scalar | No | inferred |
| body | updateOrgSettings | installer.extra_site_ids | Scoped collection | listOrgSites | Action organization / credential default | array | No | exception |
| body | updateOrgSettings | mgmt.mxtunnel_ids | Scoped collection | listOrgMxTunnels | Action organization / credential default | array | No | inferred |
| body | updateOrgSettings | mist_nac.default_idp_id | Existing value | getOrgSettings | Existing mappings in mist_nac.idps only | scalar | No | inferred |
| body | updateOrgSiteTemplate | alarmtemplate_id | Scoped collection | listOrgAlarmTemplates | Action organization / credential default | scalar | Yes | inferred |
| body | updateOrgSiteTemplate | aptemplate_id | Scoped collection | listOrgAptemplates | Action organization / credential default | scalar | Yes | inferred |
| body | updateOrgSiteTemplate | gatewaytemplate_id | Scoped collection | listOrgGatewayTemplates | Action organization / credential default | scalar | Yes | inferred |
| body | updateOrgSiteTemplate | networktemplate_id | Scoped collection | listOrgNetworkTemplates | Action organization / credential default | scalar | Yes | inferred |
| body | updateOrgSiteTemplate | rftemplate_id | Scoped collection | listOrgRfTemplates | Action organization / credential default | scalar | Yes | inferred |
| body | updateOrgSiteTemplate | secpolicy_id | Scoped collection | listOrgSecPolicies | Action organization / credential default | scalar | Yes | inferred |
| body | updateOrgSiteTemplate | sitegroup_ids | Scoped collection | listOrgSiteGroups | Action organization / credential default | array | No | inferred |
| body | updateOrgSso | mxedge_proxy.mxcluster_id | Scoped collection | listOrgMxEdgeClusters | Action organization / credential default | scalar | No | inferred |
| body | updateOrgSsoRole | org_id | Selected path | Selected path | Use the selected organization. | scalar | No | inferred |
| body | updateOrgSsoRole | privileges.site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| body | updateOrgSsoRole | privileges.sitegroup_id | Scoped collection | listOrgSiteGroups | Action organization / credential default | scalar | No | inferred |
| body | updateOrgTemplate | applies.org_id | Selected path | Selected path | Use the selected organization. | scalar | No | inferred |
| body | updateOrgTemplate | applies.site_ids | Scoped collection | listOrgSites | Action organization / credential default | array | No | inferred |
| body | updateOrgTemplate | applies.sitegroup_ids | Scoped collection | listOrgSiteGroups | Action organization / credential default | array | No | inferred |
| body | updateOrgTemplate | deviceprofile_ids | Scoped collection | listOrgDeviceProfiles | Action organization / credential default | array | No | inferred |
| body | updateOrgTemplate | exceptions.site_ids | Scoped collection | listOrgSites | Action organization / credential default | array | No | inferred |
| body | updateOrgTemplate | exceptions.sitegroup_ids | Scoped collection | listOrgSiteGroups | Action organization / credential default | array | No | inferred |
| body | updateOrgWebhook | assetfilter_ids | Scoped collection | listOrgAssetFilters | Action organization / credential default | array | No | inferred |
| body | updateOrgWlan | ap_ids | Observed value | listOrgDevicesStats | Action organization / credential default | array | Yes | inferred |
| body | updateOrgWlan | app_limit.wxtag_ids | Scoped collection | listOrgWxTags | Hostname WxLAN Tag IDs → Bandwidth (kbps) | dictionary | No | exception |
| body | updateOrgWlan | mxtunnel_id | Scoped collection | listOrgMxTunnels | Action organization / credential default | scalar | No | inferred |
| body | updateOrgWlan | mxtunnel_ids | Scoped collection | listOrgMxTunnels | Action organization / credential default | array | No | inferred |
| body | updateOrgWlan | radsec.mxcluster_ids | Scoped collection | listOrgMxEdgeClusters | Action organization / credential default | array | No | inferred |
| body | updateOrgWlan | template_id | Scoped collection | listOrgTemplates | Action organization / credential default | scalar | Yes | inferred |
| body | updateOrgWlan | wxtag_ids | Scoped collection | listOrgWxTags | Action organization / credential default | array | Yes | inferred |
| body | updateOrgWlan | wxtunnel_id | Scoped collection | listOrgWxTunnels | Action organization / credential default | scalar | Yes | inferred |
| body | updateOrgWlan | wxtunnel_remote_id | Scoped collection | getOrgWxTunnel | Selected wxtunnel_id → sessions | scalar | Yes | exception |
| body | updateOrgWxRule | template_id | Scoped collection | listOrgTemplates | Action organization / credential default | scalar | No | inferred |
| body | updateSelf | privileges.msp_id | Existing value | getSelf | Existing assignments in matching scope | scalar | No | inferred |
| body | updateSelf | privileges.org_id | Existing value | getSelf | Existing assignments in matching scope | scalar | No | inferred |
| body | updateSelf | privileges.orggroup_ids | Existing value | getSelf | Existing assignments in matching scope | array | No | inferred |
| body | updateSelf | privileges.site_id | Existing value | getSelf | Existing assignments in matching scope | scalar | No | inferred |
| body | updateSelf | privileges.sitegroup_ids | Existing value | getSelf | Existing assignments in matching scope | array | No | inferred |
| body | updateSiteAsset | map_id | Scoped collection | listSiteMaps | Action site | scalar | No | inferred |
| body | updateSiteAsset | tag_id | Existing value | getSiteAsset | Current tag_id on the selected object only | scalar | No | inferred |
| body | updateSiteAssetFilter | mfg_company_id | Observed value | listSiteAssetsStats | Observed mfg_company_id in up to 500 records (partial) | integer | No | exception |
| body | updateSiteBeacon | map_id | Scoped collection | listSiteMaps | Action site | scalar | No | inferred |
| body | updateSiteDevice | device_ap.deviceprofile_id | Scoped collection | listOrgDeviceProfiles | Organization resolved from selected site | scalar | Yes | inferred |
| body | updateSiteDevice | device_ap.map_id | Scoped collection | listSiteMaps | Action site | scalar | No | inferred |
| body | updateSiteDevice | device_gateway.map_id | Scoped collection | listSiteMaps | Action site | scalar | No | inferred |
| body | updateSiteDevice | device_gateway.networks.zone_id | Scoped collection | listOrgSecurityZones | Organization resolved from selected site | scalar | No | exception |
| body | updateSiteDevice | device_gateway.port_mirroring.port_mirror.ingress_port_ids | Observed value | getSiteDeviceStats | Reported ports on the selected gateway. | array | No | exception |
| body | updateSiteDevice | device_gateway.port_mirroring.port_mirror.output_port_id | Observed value | getSiteDeviceStats | Reported ports on the selected gateway. | scalar | No | exception |
| body | updateSiteDevice | device_gateway.service_policies.antivirus.avprofile_id | Scoped collection | listOrgAntivirusProfiles | Organization resolved from selected site | scalar | No | inferred |
| body | updateSiteDevice | device_gateway.service_policies.idp.idpprofile_id | Scoped collection | listOrgIdpProfiles | Organization resolved from selected site | scalar | No | inferred |
| body | updateSiteDevice | device_gateway.service_policies.secintel.secintelprofile_id | Existing value | getSiteDevice | Distinct assignments across saved rows of this object | scalar | No | inferred |
| body | updateSiteDevice | device_gateway.service_policies.servicepolicy_id | Scoped collection | listOrgServicePolicies | Organization resolved from selected site | scalar | No | inferred |
| body | updateSiteDevice | device_switch.map_id | Scoped collection | listSiteMaps | Action site | scalar | No | inferred |
| body | updateSiteInfo | alarmtemplate_id | Scoped collection | listOrgAlarmTemplates | Organization resolved from selected site | scalar | Yes | inferred |
| body | updateSiteInfo | aptemplate_id | Scoped collection | listOrgAptemplates | Organization resolved from selected site | scalar | Yes | inferred |
| body | updateSiteInfo | gatewaytemplate_id | Scoped collection | listOrgGatewayTemplates | Organization resolved from selected site | scalar | Yes | inferred |
| body | updateSiteInfo | networktemplate_id | Scoped collection | listOrgNetworkTemplates | Organization resolved from selected site | scalar | Yes | inferred |
| body | updateSiteInfo | rftemplate_id | Scoped collection | listOrgRfTemplates | Organization resolved from selected site | scalar | Yes | inferred |
| body | updateSiteInfo | routertemplate_id | Existing value | getSiteInfo | Current routertemplate_id on the selected object only | scalar | Yes | inferred |
| body | updateSiteInfo | secpolicy_id | Scoped collection | listOrgSecPolicies | Organization resolved from selected site | scalar | Yes | inferred |
| body | updateSiteInfo | sitegroup_ids | Scoped collection | listOrgSiteGroups | Organization resolved from selected site | array | No | inferred |
| body | updateSiteInfo | sitetemplate_id | Existing value | getSiteInfo | Current sitetemplate_id on the selected object only | scalar | Yes | inferred |
| body | updateSiteMap | mapstack_id | Scoped collection | listSiteMapStacks | Action site | scalar | No | inferred |
| body | updateSiteMxEdge | mxcluster_id | Scoped collection | listOrgMxEdgeClusters | Organization resolved from selected site | scalar | Yes | inferred |
| body | updateSiteMxEdgeUpgrade | mxedge_ids | Scoped collection | listSiteMxEdges | Action site | array | No | inferred |
| body | updateSiteRfdiagRecording | sdkclient_id | Observed value | getSiteSdkStatsByMap | Choose a lookup map to see observed clients. Statistics may be incomplete. Use By ID for other clients. when type = sdkclient (manual otherwise) | scalar | No | exception |
| body | updateSiteSettings | gateway.networks.zone_id | Scoped collection | listOrgSecurityZones | Organization resolved from selected site | scalar | No | exception |
| body | updateSiteSettings | gateway.service_policies.antivirus.avprofile_id | Scoped collection | listOrgAntivirusProfiles | Organization resolved from selected site | scalar | No | inferred |
| body | updateSiteSettings | gateway.service_policies.idp.idpprofile_id | Scoped collection | listOrgIdpProfiles | Organization resolved from selected site | scalar | No | inferred |
| body | updateSiteSettings | gateway.service_policies.secintel.secintelprofile_id | Existing value | getSiteSetting | Distinct assignments across saved rows of this object | scalar | No | inferred |
| body | updateSiteSettings | gateway.service_policies.servicepolicy_id | Scoped collection | listOrgServicePolicies | Organization resolved from selected site | scalar | No | inferred |
| body | updateSiteSettings | mxedge.mist_nacedge.caching_site_ids | Scoped collection | listOrgSites | Organization resolved from selected site | array | No | exception |
| body | updateSiteVBeacon | map_id | Scoped collection | listSiteMaps | Action site | scalar | No | inferred |
| body | updateSiteWebhook | assetfilter_ids | Scoped collection | listSiteAssetFilters | Action site | array | No | inferred |
| body | updateSiteWlan | ap_ids | Scoped collection | listSiteDevices | Action site | array | Yes | inferred |
| body | updateSiteWlan | app_limit.wxtag_ids | Scoped collection | listSiteWxTags | Hostname WxLAN Tag IDs → Bandwidth (kbps) | dictionary | No | exception |
| body | updateSiteWlan | mxtunnel_id | Scoped collection | listOrgMxTunnels | Organization resolved from selected site | scalar | No | inferred |
| body | updateSiteWlan | mxtunnel_ids | Scoped collection | listOrgMxTunnels | Organization resolved from selected site | array | No | inferred |
| body | updateSiteWlan | radsec.mxcluster_ids | Scoped collection | listOrgMxEdgeClusters | Organization resolved from selected site | array | No | inferred |
| body | updateSiteWlan | template_id | Scoped collection | listOrgTemplates | Organization resolved from selected site | scalar | Yes | inferred |
| body | updateSiteWlan | wxtag_ids | Scoped collection | listSiteWxTags | Action site | array | Yes | inferred |
| body | updateSiteWlan | wxtunnel_id | Scoped collection | listSiteWxTunnels | Action site | scalar | Yes | inferred |
| body | updateSiteWlan | wxtunnel_remote_id | Scoped collection | getSiteWxTunnel | Selected wxtunnel_id → sessions | scalar | Yes | exception |
| body | upgradeOrgDevices | site_ids | Scoped collection | listOrgSites | Action organization / credential default | array | No | inferred |
| body | upgradeOrgMxEdges | mxedge_ids | Scoped collection | listOrgMxEdges | Action organization / credential default | array | No | inferred |
| body | upgradeOrgSsrs | device_ids | Observed value | listOrgDevicesStats | Action organization, gateway models with t128_device from listDeviceModels (single selection) | array | No | exception |
| body | upgradeSiteDevices | device_ids | Scoped collection | listSiteDevices | Action site | array | No | inferred |
| body | upgradeSiteDevicesBios | device_ids | Scoped collection | listSiteDevices | Action site | array | No | inferred |
| body | upgradeSiteDevicesFpga | device_ids | Scoped collection | listSiteDevices | Action site | array | No | inferred |
| body | upgradeSiteMxEdges | mxedge_ids | Scoped collection | listSiteMxEdges | Action site | array | No | inferred |
| query | countOrgAuditLogs | admin_id | Scoped collection | listOrgAdmins | Action organization / credential default | scalar | No | inferred |
| query | countOrgAuditLogs | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| query | countOrgDeviceEvents | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| query | countOrgDevices | lldp_port_id | Observed value | searchOrgDevices | Observed lldp_port_id in up to 500 records (partial) | scalar | No | inferred |
| query | countOrgDevices | mxedge_id | Scoped collection | listOrgMxEdges | Action organization / credential default | scalar | No | inferred |
| query | countOrgDevices | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| query | countOrgInventory | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| query | countOrgMarvisClientEvents | device_id | Observed value | searchOrgMarvisClientEvents | Observed device_id in up to 100 records (partial) | scalar | No | inferred |
| query | countOrgMarvisClientsStats | device_id | Observed value | searchOrgMarvisClientsStats | Observed device_id in up to 100 records (partial) | scalar | No | exception |
| query | countOrgMxEdges | mxcluster_id | Scoped collection | listOrgMxEdgeClusters | Action organization / credential default | scalar | No | inferred |
| query | countOrgMxEdges | mxedge_id | Scoped collection | listOrgMxEdges | Action organization / credential default | scalar | No | inferred |
| query | countOrgMxEdges | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| query | countOrgNacClients | idp_id | Scoped collection | listOrgSsos | Action organization / credential default | scalar | No | alias |
| query | countOrgNacClients | last_nacrule_id | Scoped collection | listOrgNacRules | Action organization / credential default | scalar | No | alias |
| query | countOrgNacClients | last_vlan_id | Observed value | searchOrgNacClients | Observed last_vlan in up to 500 records (partial) | scalar | No | alias |
| query | countOrgNacClients | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| query | countOrgSiteMxEdgeEvents | mxcluster_id | Scoped collection | listOrgMxEdgeClusters | Action organization / credential default | scalar | No | inferred |
| query | countOrgSiteMxEdgeEvents | mxedge_id | Scoped collection | listOrgMxEdges | Action organization / credential default | scalar | No | inferred |
| query | countOrgSwOrGwPorts | port_id | Observed value | searchOrgSwOrGwPorts | Observed port_id in up to 500 records (partial) | scalar | No | exception |
| query | countOrgSwOrGwPorts | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| query | countOrgVars | site_id | Scoped collection | listOrgSites | Action organization / credential default | csv | No | inferred |
| query | countOrgWirelessClientEvents | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| query | countOrgWirelessClientEvents | wlan_id | Scoped collection | listOrgWlans | Action organization / credential default | scalar | No | inferred |
| query | countOrgWirelessClientsSessions | wlan_id | Scoped collection | listOrgWlans | Action organization / credential default | scalar | No | inferred |
| query | countSiteDevices | lldp_port_id | Observed value | searchSiteDevices | Observed lldp_port_id in up to 500 records (partial) | scalar | No | inferred |
| query | countSiteDevices | map_id | Scoped collection | listSiteMaps | Action site | scalar | No | inferred |
| query | countSiteDevices | mxedge_id | Scoped collection | listSiteMxEdges | Action site | scalar | No | inferred |
| query | countSiteMarvisConfigActions | admin_id | Scoped collection | listOrgAdmins | Organization resolved from selected site | scalar | No | inferred |
| query | countSiteMarvisConfigActions | port_id | Observed value | searchSiteMarvisConfigActions | Observed port_id in up to 100 records (partial) | scalar | No | inferred |
| query | countSiteMarvisConfigActions | vlan_ids | Observed value | searchSiteMarvisConfigActions | Observed vlan_ids in up to 100 records (partial) | integer | No | inferred |
| query | countSiteMxEdgeEvents | mxcluster_id | Scoped collection | listOrgMxEdgeClusters | Organization resolved from selected site | scalar | No | inferred |
| query | countSiteMxEdgeEvents | mxedge_id | Scoped collection | listSiteMxEdges | Action site | scalar | No | inferred |
| query | countSiteNacClients | idp_id | Scoped collection | listOrgSsos | Organization resolved from selected site | scalar | No | alias |
| query | countSiteNacClients | last_nacrule_id | Scoped collection | listOrgNacRules | Organization resolved from selected site | scalar | No | alias |
| query | countSiteNacClients | last_vlan_id | Observed value | searchSiteNacClients | Observed last_vlan in up to 500 records (partial) | scalar | No | alias |
| query | countSiteServicePathEvents | port_id | Observed value | searchSiteServicePathEvents | Observed port_id in up to 500 records (partial) | scalar | No | inferred |
| query | countSiteSwOrGwPorts | port_id | Observed value | searchSiteSwOrGwPorts | Observed port_id in up to 500 records (partial) | scalar | No | exception |
| query | countSiteWanUsage | peer_port_id | Observed value | searchSiteWanUsage | Observed peer_port_id in up to 100 records (partial) | scalar | No | inferred |
| query | countSiteWanUsage | port_id | Observed value | searchSiteWanUsage | Observed port_id in up to 100 records (partial) | scalar | No | inferred |
| query | countSiteWiredClients | port_id | Observed value | searchSiteWiredClients | Observed port_id in up to 500 records (partial) | scalar | No | inferred |
| query | countSiteWirelessClientEvents | wlan_id | Scoped collection | listSiteWlans | Action site | scalar | No | inferred |
| query | countSiteWirelessClientSessions | wlan_id | Scoped collection | listSiteWlans | Action site | scalar | No | inferred |
| query | countSiteZoneSessions | scope_id | Scoped collection | listSiteMaps / listSiteZones / listSiteRssiZones | Action site | scalar | No | inferred |
| query | getOrgInventory | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| query | getOrgJuniperDevicesCommand | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| query | getSiteBeamCoverageOverview | map_id | Scoped collection | listSiteMaps | Action site | scalar | No | inferred |
| query | getSiteEventsForClient | wlan_id | Scoped collection | listSiteWlans | Action site | scalar | No | inferred |
| query | getSiteInsightMetricsForDevice | port_id | Observed value | getSiteDeviceStats | Reported ports on the selected device. | scalar | No | exception |
| query | getSiteInsightMetricsForGateway | port_id | Observed value | getSiteDeviceStats | Reported ports on the selected gateway. | scalar | No | exception |
| query | getSiteInsightMetricsForMxEdge | port_id | Observed value | listSiteMxEdgesStats | Reported ports on the selected mxedge. | scalar | No | exception |
| query | getSiteInsightMetricsForSwitch | port_id | Observed value | getSiteDeviceStats | Reported ports on the selected switch. | scalar | No | exception |
| query | getSiteMachineLearningCurrentStat | map_id | Scoped collection | listSiteMaps | Action site | scalar | No | inferred |
| query | listInstallerListOfRecentlyClaimedDevices | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| query | listMspAuditLogs | site_id | Scoped collection | listOrgSites | Choose a lookup organization to browse this list, or enter IDs directly. | scalar | No | inferred |
| query | listOrgAuditLogs | site_id | Scoped collection | listOrgSites | Action organization / credential default | csv | No | inferred |
| query | listOrgAuditLogsLegacy | site_id | Scoped collection | listOrgSites | Action organization / credential default | csv | No | inferred |
| query | listOrgDevicesStats | evpntopo_id | Scoped collection | listOrgEvpnTopologies | Action organization / credential default | scalar | No | alias |
| query | listOrgDevicesStats | site_id | Scoped collection | listOrgSites | Action organization / credential default | csv | No | inferred |
| query | listOrgIssuedClientCertificates | device_id | Observed value | listOrgIssuedClientCertificates | Observed device_id in up to 100 records (partial) | csv | No | inferred |
| query | listSiteAllGuestAuthorizations | wlan_id | Scoped collection | listSiteWlans | Action site | csv | No | inferred |
| query | listSiteAllGuestAuthorizationsDerived | wlan_id | Scoped collection | listSiteWlans | Action site | csv | No | inferred |
| query | listSiteAssetsStats | map_id | Scoped collection | listSiteMaps | Action site | scalar | No | inferred |
| query | listSiteMaps | mapstack_id | Scoped collection | listSiteMapStacks | Action site | scalar | No | inferred |
| query | listSiteTroubleshootCalls | meeting_id | Observed value | searchSiteCalls | Observed meeting_id in up to 500 records (partial) | scalar | No | exception |
| query | listSiteWlansDerived | wlan_id | Scoped collection | listSiteWlans | Action site | scalar | No | inferred |
| query | listSiteZonesStats | map_id | Scoped collection | listSiteMaps | Action site | scalar | No | inferred |
| query | searchMspOrgs | org_id | Scoped collection | listMspOrgs | Action MSP | scalar | No | inferred |
| query | searchOrgAlarms | site_id | Scoped collection | listOrgSites | Action organization / credential default | csv | No | inferred |
| query | searchOrgAssets | map_id | Scoped collection | listSiteMaps | Choose a site in the same form before loading this list. | scalar | No | inferred |
| query | searchOrgAssets | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| query | searchOrgBgpStats | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| query | searchOrgDeviceLastConfigs | evpntopo_id | Scoped collection | listOrgEvpnTopologies | Action organization / credential default | csv | No | alias |
| query | searchOrgDeviceLastConfigs | wlan_ids | Scoped collection | listOrgWlans | Action organization / credential default | csv | No | inferred |
| query | searchOrgDevices | evpntopo_id | Scoped collection | listOrgEvpnTopologies | Action organization / credential default | scalar | No | alias |
| query | searchOrgDevices | lldp_port_id | Observed value | searchOrgDevices | Observed lldp_port_id in up to 500 records (partial) | csv | No | inferred |
| query | searchOrgDevices | mxedge_id | Scoped collection | listOrgMxEdges | Action organization / credential default | csv | No | inferred |
| query | searchOrgDevices | mxedge_ids | Scoped collection | listOrgMxEdges | Action organization / credential default | csv | No | inferred |
| query | searchOrgDevices | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| query | searchOrgGuestAuthorization | wlan_id | Scoped collection | listOrgWlans | Action organization / credential default | scalar | No | inferred |
| query | searchOrgInventory | site_id | Scoped collection | listOrgSites | Action organization / credential default | csv | No | inferred |
| query | searchOrgJsiAssetsAndContracts | pbn_id | Scoped collection | searchOrgJsiPbn | Action organization / credential default | scalar | No | inferred |
| query | searchOrgJsiAssetsAndContracts | sirt_id | Scoped collection | searchOrgJsiSirt | Action organization / credential default | scalar | No | inferred |
| query | searchOrgMarvisClientEvents | device_id | Observed value | searchOrgMarvisClientEvents | Observed device_id in up to 100 records (partial) | scalar | No | inferred |
| query | searchOrgMarvisClientsStats | device_id | Observed value | searchOrgMarvisClientsStats | Observed device_id in up to 100 records (partial) | scalar | No | exception |
| query | searchOrgMistEdgeEvents | mxcluster_id | Scoped collection | listOrgMxEdgeClusters | Action organization / credential default | scalar | No | inferred |
| query | searchOrgMistEdgeEvents | mxedge_id | Scoped collection | listOrgMxEdges | Action organization / credential default | scalar | No | inferred |
| query | searchOrgMxEdges | mxcluster_id | Scoped collection | listOrgMxEdgeClusters | Action organization / credential default | csv | No | inferred |
| query | searchOrgMxEdges | mxedge_id | Scoped collection | listOrgMxEdges | Action organization / credential default | csv | No | inferred |
| query | searchOrgMxEdges | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| query | searchOrgNacClientEvents | dryrun_nacrule_id | Scoped collection | listOrgNacRules | Action organization / credential default | scalar | No | alias |
| query | searchOrgNacClientEvents | idp_id | Scoped collection | listOrgSsos | Action organization / credential default | scalar | No | alias |
| query | searchOrgNacClientEvents | nacrule_id | Scoped collection | listOrgNacRules | Action organization / credential default | csv | No | inferred |
| query | searchOrgNacClientEvents | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| query | searchOrgNacClients | idp_id | Scoped collection | listOrgSsos | Action organization / credential default | scalar | No | alias |
| query | searchOrgNacClients | nacrule_id | Scoped collection | listOrgNacRules | Action organization / credential default | scalar | No | inferred |
| query | searchOrgNacClients | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| query | searchOrgOspfStats | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| query | searchOrgOtherDeviceEvents | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| query | searchOrgPeerPathStats | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| query | searchOrgPskPortalLogs | admin_id | Scoped collection | listOrgAdmins | Action organization / credential default | scalar | No | inferred |
| query | searchOrgPskPortalLogs | psk_id | Scoped collection | listOrgPsks | Action organization / credential default | scalar | No | inferred |
| query | searchOrgPskPortalLogs | pskportal_id | Scoped collection | listOrgPskPortals | Action organization / credential default | scalar | No | inferred |
| query | searchOrgScepEvents | device_id | Observed value | searchOrgScepEvents | Observed device_id in up to 500 records (partial) | scalar | No | inferred |
| query | searchOrgSwOrGwPorts | port_id | Observed value | searchOrgSwOrGwPorts | Observed port_id in up to 500 records (partial) | csv | No | exception |
| query | searchOrgTunnelsStats | mxcluster_id | Scoped collection | listOrgMxEdgeClusters | Action organization / credential default | scalar | No | inferred |
| query | searchOrgTunnelsStats | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| query | searchOrgTunnelsStats | wxtunnel_id | Scoped collection | listOrgWxTunnels | Action organization / credential default | scalar | No | inferred |
| query | searchOrgVars | site_id | Scoped collection | listOrgSites | Action organization / credential default | csv | No | inferred |
| query | searchOrgVtepStats | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| query | searchOrgWanClientEvents | nacrule_id | Scoped collection | listOrgNacRules | Action organization / credential default | scalar | No | inferred |
| query | searchOrgWanClients | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| query | searchOrgWiredClients | nacrule_id | Scoped collection | listOrgNacRules | Action organization / credential default | scalar | No | inferred |
| query | searchOrgWiredClients | port_id | Observed value | searchOrgWiredClients | Observed port_id in up to 500 records (partial) | csv | No | inferred |
| query | searchOrgWiredClients | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| query | searchOrgWirelessClientEvents | nacrule_id | Scoped collection | listOrgNacRules | Action organization / credential default | csv | No | inferred |
| query | searchOrgWirelessClientEvents | wlan_id | Scoped collection | listOrgWlans | Action organization / credential default | scalar | No | inferred |
| query | searchOrgWirelessClients | psk_id | Scoped collection | listOrgPsks | Action organization / credential default | scalar | No | inferred |
| query | searchOrgWirelessClients | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| query | searchOrgWirelessClientSessions | psk_id | Scoped collection | listOrgPsks | Action organization / credential default | scalar | No | inferred |
| query | searchOrgWirelessClientSessions | wlan_id | Scoped collection | listOrgWlans | Action organization / credential default | scalar | No | inferred |
| query | searchSiteAssets | map_id | Scoped collection | listSiteMaps | Action site | scalar | No | inferred |
| query | searchSiteDevices | evpntopo_id | Scoped collection | listSiteEvpnTopologies | Action site | scalar | No | alias |
| query | searchSiteDevices | lldp_port_id | Observed value | searchSiteDevices | Observed lldp_port_id in up to 500 records (partial) | scalar | No | inferred |
| query | searchSiteDevices | mxedge_id | Scoped collection | listSiteMxEdges | Action site | scalar | No | inferred |
| query | searchSiteDevices | mxedge_ids | Scoped collection | listSiteMxEdges | Action site | csv | No | inferred |
| query | searchSiteGuestAuthorization | wlan_id | Scoped collection | listSiteWlans | Action site | scalar | No | inferred |
| query | searchSiteMarvisConfigActions | admin_id | Scoped collection | listOrgAdmins | Organization resolved from selected site | scalar | No | inferred |
| query | searchSiteMarvisConfigActions | port_id | Observed value | searchSiteMarvisConfigActions | Observed port_id in up to 100 records (partial) | scalar | No | inferred |
| query | searchSiteMarvisConfigActions | vlan_ids | Observed value | searchSiteMarvisConfigActions | Observed vlan_ids in up to 100 records (partial) | integer | No | inferred |
| query | searchSiteMistEdgeEvents | mxcluster_id | Scoped collection | listOrgMxEdgeClusters | Organization resolved from selected site | scalar | No | inferred |
| query | searchSiteMistEdgeEvents | mxedge_id | Scoped collection | listSiteMxEdges | Action site | scalar | No | inferred |
| query | searchSiteNacClientEvents | dryrun_nacrule_id | Scoped collection | listOrgNacRules | Organization resolved from selected site | scalar | No | alias |
| query | searchSiteNacClientEvents | idp_id | Scoped collection | listOrgSsos | Organization resolved from selected site | scalar | No | alias |
| query | searchSiteNacClientEvents | nacrule_id | Scoped collection | listOrgNacRules | Organization resolved from selected site | scalar | No | inferred |
| query | searchSiteNacClients | idp_id | Scoped collection | listOrgSsos | Organization resolved from selected site | scalar | No | alias |
| query | searchSiteNacClients | nacrule_id | Scoped collection | listOrgNacRules | Organization resolved from selected site | scalar | No | inferred |
| query | searchSiteServicePathEvents | port_id | Observed value | searchSiteServicePathEvents | Observed port_id in up to 500 records (partial) | scalar | No | inferred |
| query | searchSiteSwOrGwPorts | port_id | Observed value | searchSiteSwOrGwPorts | Observed port_id in up to 500 records (partial) | scalar | No | exception |
| query | searchSiteSyntheticTest | port_id | Observed value | searchSiteSyntheticTest | Observed port_id in up to 500 records (partial) | scalar | No | inferred |
| query | searchSiteSyntheticTest | vlan_id | Observed value | searchSiteSyntheticTest | Observed vlan_id in up to 500 records (partial) | scalar | No | inferred |
| query | searchSiteWanClientEvents | nacrule_id | Scoped collection | listOrgNacRules | Organization resolved from selected site | scalar | No | inferred |
| query | searchSiteWanUsage | peer_port_id | Observed value | searchSiteWanUsage | Observed peer_port_id in up to 100 records (partial) | scalar | No | inferred |
| query | searchSiteWanUsage | port_id | Observed value | searchSiteWanUsage | Observed port_id in up to 100 records (partial) | scalar | No | inferred |
| query | searchSiteWiredClients | nacrule_id | Scoped collection | listOrgNacRules | Organization resolved from selected site | scalar | No | inferred |
| query | searchSiteWiredClients | port_id | Observed value | searchSiteWiredClients | Observed port_id in up to 500 records (partial) | scalar | No | inferred |
| query | searchSiteWirelessClientEvents | nacrule_id | Scoped collection | listOrgNacRules | Organization resolved from selected site | scalar | No | inferred |
| query | searchSiteWirelessClientEvents | wlan_id | Scoped collection | listSiteWlans | Action site | scalar | No | inferred |
| query | searchSiteWirelessClients | psk_id | Scoped collection | listSitePsks | Action site | scalar | No | inferred |
| query | searchSiteWirelessClientSessions | psk_id | Scoped collection | listSitePsks | Action site | scalar | No | inferred |
| query | searchSiteWirelessClientSessions | wlan_id | Scoped collection | listSiteWlans | Action site | scalar | No | inferred |
| query | searchSiteZoneSessions | scope_id | Scoped collection | listSiteMaps / listSiteZones / listSiteRssiZones | Action site | scalar | No | inferred |
| query | troubleshootOrg | site_id | Scoped collection | listOrgSites | Action organization / credential default | scalar | No | inferred |
| query | troubleshootSiteCall | meeting_id | Observed value | searchSiteCalls | Observed meeting_id in up to 500 records (partial) | scalar | No | exception |

Searchable controls have separate form names so original raw-ID inputs survive n8n save/load. Choose one input per property; simultaneous raw and searchable values fail. Omitting both omits an optional property. Required fields default to raw IDs. Enable the list switch to search. An explicitly empty body array sends `[]`; a CSV query selection requires at least one ID. Nullable body references accept a null expression or JSON null. Changing the parent refreshes choices, but native n8n may retain selected IDs: review them after scope changes. Preview construction performs no lookups or membership validation.
