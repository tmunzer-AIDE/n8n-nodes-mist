# Mist operation test plan

OAS 2611.1.5. Offline prioritization only. No classification authorizes a request. Effects are conservative hints. Confirm the specific target and review every payload.

| Review category | Operations |
|---|---:|
| change requiring review | 281 |
| external or account effect | 57 |
| operational disruption | 69 |
| destructive | 146 |
| sensitive read | 403 |
| scoped read | 125 |
| disposable create candidate | 1 |
| unsupported authentication | 3 |
| initial read candidate | 8 |

## acceptSiteApLocalizationData

`POST /api/v1/sites/{site_id}/maps/{map_id}/apply_autoplacement` · change requiring review

Accept Site Ap Localization Data. Required inputs include `path.site_id`, `path.map_id`. Confirmation applies to every item. Disable Retry On Fail.

## ackOrgAlarm

`POST /api/v1/orgs/{org_id}/alarms/{alarm_id}/ack` · change requiring review

Ack Org Alarm. Required inputs include `path.org_id`, `path.alarm_id`. Confirmation applies to every item. Disable Retry On Fail.

## ackOrgAllAlarms

`POST /api/v1/orgs/{org_id}/alarms/ack_all` · change requiring review

Ack Org All Alarms. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## ackOrgMultipleAlarms

`POST /api/v1/orgs/{org_id}/alarms/ack` · change requiring review

Ack Org Multiple Alarms. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## ackSiteAlarm

`POST /api/v1/sites/{site_id}/alarms/{alarm_id}/ack` · change requiring review

Ack Site Alarm. Required inputs include `path.site_id`, `path.alarm_id`. Confirmation applies to every item. Disable Retry On Fail.

## ackSiteAllAlarms

`POST /api/v1/sites/{site_id}/alarms/ack_all` · change requiring review

Ack Site All Alarms. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## AckSiteMultipleAlarms

`POST /api/v1/sites/{site_id}/alarms/ack` · change requiring review

Ack Site Multiple Alarms. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## activateSdkInvite

`POST /api/v1/mobile/verify/{secret}` · external or account effect

Activate Sdk Invite. Required inputs include `path.secret`. Confirmation applies to every item. Disable Retry On Fail. Review 4 response flags.

## addInstallerDeviceImage

`POST /api/v1/installer/orgs/{org_id}/devices/{device_mac}/{image_name}` · change requiring review

Add Installer Device Image. Required inputs include `path.org_id`, `path.image_name`, `path.device_mac`. Confirmation applies to every item. Disable Retry On Fail.

## addOrgInventory

`POST /api/v1/orgs/{org_id}/inventory` · change requiring review

Add Org Inventory. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 12 response flags.

## addOrgMxEdgeImage

`POST /api/v1/orgs/{org_id}/mxedges/{mxedge_id}/image/{image_number}` · change requiring review

Add Org Mx Edge Image. Required inputs include `path.org_id`, `path.mxedge_id`, `path.image_number`. Confirmation applies to every item. Disable Retry On Fail.

## addOrgOauthAppAccounts

`POST /api/v1/orgs/{org_id}/setting/{app_name}/link_accounts` · external or account effect

Add Org Oauth App Accounts. Required inputs include `path.org_id`, `path.app_name`. Confirmation applies to every item. Disable Retry On Fail. Review 30 response flags.

## addOrgTicketComment

`POST /api/v1/orgs/{org_id}/tickets/{ticket_id}/comments` · external or account effect

Add Org Ticket Comment. Required inputs include `path.org_id`, `path.ticket_id`. Confirmation applies to every item. Disable Retry On Fail. Review 10 response flags.

## addSiteDeviceGbpTag

`POST /api/v1/sites/{site_id}/devices/{device_id}/add_gbp_tag` · change requiring review

Add Site Device Gbp Tag. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## addSiteDeviceImage

`POST /api/v1/sites/{site_id}/devices/{device_id}/image/{image_number}` · change requiring review

Add Site Device Image. Required inputs include `path.site_id`, `path.device_id`, `path.image_number`. Confirmation applies to every item. Disable Retry On Fail.

## addSiteMapImage

`POST /api/v1/sites/{site_id}/maps/{map_id}/image` · change requiring review

Add Site Map Image. Required inputs include `path.site_id`, `path.map_id`. Confirmation applies to every item. Disable Retry On Fail.

## adoptOrgJsiDevice

`GET /api/v1/orgs/{org_id}/jsi/devices/outbound_ssh_cmd` · external or account effect

Adopt Org Jsi Device. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 1 response flags.

## applySiteAutoMapAssignment

`POST /api/v1/sites/{site_id}/apply_auto_map_assignment` · change requiring review

Apply Site Auto Map Assignment. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## arpFromDevice

`POST /api/v1/sites/{site_id}/devices/{device_id}/arp` · operational disruption

Arp From Device. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## assignOrgDeviceProfile

`POST /api/v1/orgs/{org_id}/deviceprofiles/{deviceprofile_id}/assign` · change requiring review

Assign Org Device Profile. Required inputs include `path.org_id`, `path.deviceprofile_id`. Confirmation applies to every item. Disable Retry On Fail.

## assignOrgMxEdgeToSite

`POST /api/v1/orgs/{org_id}/mxedges/assign` · change requiring review

Assign Org Mx Edge To Site. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## attachSiteAssetImage

`POST /api/v1/sites/{site_id}/assets/{asset_id}/image` · change requiring review

Attach Site Asset Image. Required inputs include `path.site_id`, `path.asset_id`. Confirmation applies to every item. Disable Retry On Fail.

## bounceDevicePort

`POST /api/v1/sites/{site_id}/devices/{device_id}/bounce_port` · operational disruption

Bounce Device Port. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## bounceOrgMxEdgeDataPorts

`POST /api/v1/orgs/{org_id}/mxedges/{mxedge_id}/services/tunterm/bounce_port` · operational disruption

Bounce Org Mx Edge Data Ports. Required inputs include `path.org_id`, `path.mxedge_id`. Confirmation applies to every item. Disable Retry On Fail.

## bulkAssignSiteApsToMap

`POST /api/v1/sites/{site_id}/maps/{map_id}/set_map` · change requiring review

Bulk Assign Site Aps To Map. Required inputs include `path.site_id`, `path.map_id`. Confirmation applies to every item. Disable Retry On Fail.

## cableTestFromSwitch

`POST /api/v1/sites/{site_id}/devices/{device_id}/cable_test` · operational disruption

Cable Test From Switch. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## cancelOrgDeviceUpgrade

`POST /api/v1/orgs/{org_id}/devices/upgrade/{upgrade_id}/cancel` · change requiring review

Cancel Org Device Upgrade. Required inputs include `path.org_id`, `path.upgrade_id`. Confirmation applies to every item. Disable Retry On Fail.

## cancelOrgMxEdgeUpgrade

`POST /api/v1/orgs/{org_id}/mxedges/upgrade/{upgrade_id}/cancel` · change requiring review

Cancel Org Mx Edge Upgrade. Required inputs include `path.org_id`, `path.upgrade_id`. Confirmation applies to every item. Disable Retry On Fail.

## cancelOrgSsrUpgrade

`POST /api/v1/orgs/{org_id}/ssr/upgrade/{upgrade_id}/cancel` · change requiring review

Cancel Org Ssr Upgrade. Required inputs include `path.org_id`, `path.upgrade_id`. Confirmation applies to every item. Disable Retry On Fail.

## cancelSiteAutoMapAssignment

`DELETE /api/v1/sites/{site_id}/auto_map_assignment` · destructive

Cancel Site Auto Map Assignment. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## cancelSiteDeviceUpgrade

`POST /api/v1/sites/{site_id}/devices/upgrade/{upgrade_id}/cancel` · change requiring review

Cancel Site Device Upgrade. Required inputs include `path.site_id`, `path.upgrade_id`. Confirmation applies to every item. Disable Retry On Fail.

## cancelSiteMxEdgeUpgrade

`POST /api/v1/sites/{site_id}/mxedges/upgrade/{upgrade_id}/cancel` · change requiring review

Cancel Site Mx Edge Upgrade. Required inputs include `path.site_id`, `path.upgrade_id`. Confirmation applies to every item. Disable Retry On Fail.

## changeSiteSwitchVcPortMode

`POST /api/v1/sites/{site_id}/devices/{device_id}/set_vc_port_mode` · change requiring review

Change Site Switch Vc Port Mode. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## claimInstallerDevices

`POST /api/v1/installer/orgs/{org_id}/devices` · external or account effect

Claim Installer Devices. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 12 response flags.

## claimMspLicense

`POST /api/v1/msps/{msp_id}/claim` · external or account effect

Claim Msp License. Required inputs include `path.msp_id`. Confirmation applies to every item. Disable Retry On Fail. Review 14 response flags.

## claimOrgLicense

`POST /api/v1/orgs/{org_id}/claim` · external or account effect

Claim Org License. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 14 response flags.

## claimOrgMxEdge

`POST /api/v1/orgs/{org_id}/mxedges/claim` · external or account effect

Claim Org Mx Edge. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## clearAllLearnedMacsFromPortOnSwitch

`POST /api/v1/sites/{site_id}/devices/{device_id}/clear_macs` · destructive

Clear All Learned Macs From Port On Switch. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## clearBpduErrorsFromPortsOnSwitch

`POST /api/v1/sites/{site_id}/devices/{device_id}/clear_bpdu_error` · destructive

Clear Bpdu Errors From Ports On Switch. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## clearOrgCertificates

`POST /api/v1/orgs/{org_id}/cert/regenerate` · destructive

Clear Org Certificates. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 1 response flags.

## clearSiteApAutoOrient

`POST /api/v1/sites/{site_id}/maps/{map_id}/clear_auto_orient` · destructive

Clear Site Ap Auto Orient. Required inputs include `path.site_id`, `path.map_id`. Confirmation applies to every item. Disable Retry On Fail.

## clearSiteApAutoplacement

`POST /api/v1/sites/{site_id}/maps/{map_id}/clear_autoplacement` · destructive

Clear Site Ap Autoplacement. Required inputs include `path.site_id`, `path.map_id`. Confirmation applies to every item. Disable Retry On Fail.

## clearSiteAutoMapAssignment

`POST /api/v1/sites/{site_id}/clear_auto_map_assignment` · destructive

Clear Site Auto Map Assignment. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## clearSiteDeviceDot1xSession

`POST /api/v1/sites/{site_id}/devices/{device_id}/clear_dot1x` · destructive

Clear Site Device Dot1x Session. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## clearSiteDeviceMacTable

`POST /api/v1/sites/{site_id}/devices/{device_id}/clear_mac_table` · destructive

Clear Site Device Mac Table. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## clearSiteDevicePendingVersion

`POST /api/v1/sites/{site_id}/devices/{device_id}/clear_pending_version` · destructive

Clear Site Device Pending Version. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## clearSiteDevicePolicyHitCount

`POST /api/v1/sites/{site_id}/devices/{device_id}/clear_policy_hit_count` · destructive

Clear Site Device Policy Hit Count. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## clearSiteDeviceSession

`POST /api/v1/sites/{site_id}/devices/{device_id}/clear_session` · destructive

Clear Site Device Session. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## clearSiteMlOverwriteForDevice

`DELETE /api/v1/sites/{site_id}/location/ml/device/{device_id}` · destructive

Clear Site Ml Overwrite For Device. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## clearSiteMlOverwriteForMap

`DELETE /api/v1/sites/{site_id}/location/ml/map/{map_id}` · destructive

Clear Site Ml Overwrite For Map. Required inputs include `path.site_id`, `path.map_id`. Confirmation applies to every item. Disable Retry On Fail.

## clearSiteMultipleDevicePendingVersion

`POST /api/v1/sites/{site_id}/devices/clear_pending_version` · destructive

Clear Site Multiple Device Pending Version. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## clearSiteSsrArpCache

`POST /api/v1/sites/{site_id}/devices/{device_id}/clear_arp` · destructive

Clear Site Ssr Arp Cache. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## clearSiteSsrBgpRoutes

`POST /api/v1/sites/{site_id}/devices/{device_id}/clear_bgp` · destructive

Clear Site Ssr Bgp Routes. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## cloneOrg

`POST /api/v1/orgs/{org_id}/clone` · change requiring review

Clone Org. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 6 response flags.

## cloneOrgTemplate

`POST /api/v1/orgs/{org_id}/templates/{template_id}/clone` · change requiring review

Clone Org Template. Required inputs include `path.org_id`, `path.template_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## confirmSiteApLocalizationData

`POST /api/v1/sites/{site_id}/maps/{map_id}/use_auto_ap_values` · change requiring review · **Deprecated**

Confirm Site Ap Localization Data. Required inputs include `path.site_id`, `path.map_id`. Confirmation applies to every item. Disable Retry On Fail.

## controlOrgMxEdgeServices

`POST /api/v1/orgs/{org_id}/mxedges/{mxedge_id}/services/{name}/{action}` · change requiring review

Control Org Mx Edge Services. Required inputs include `path.org_id`, `path.mxedge_id`, `path.name`, `path.action`. Confirmation applies to every item. Disable Retry On Fail.

## convertSiteVirtualChassisToVirtualMac

`POST /api/v1/sites/{site_id}/devices/{device_id}/vc/convert_to_virtualmac` · change requiring review

Convert Site Virtual Chassis To Virtual Mac. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## countMspAuditLogs

`GET /api/v1/msps/{msp_id}/logs/count` · sensitive read

Count Msp Audit Logs. Required inputs include `path.msp_id`. Review permissions and returned data. Review 1 response flags.

## countMspsMarvisActions

`GET /api/v1/msps/{msp_id}/suggestion/count` · scoped read

Count Msps Marvis Actions. Required inputs include `path.msp_id`. Review permissions and returned data.

## countMspTickets

`GET /api/v1/msps/{msp_id}/tickets/count` · scoped read

Count Msp Tickets. Required inputs include `path.msp_id`. Review permissions and returned data.

## countOrgAlarms

`GET /api/v1/orgs/{org_id}/alarms/count` · scoped read

Count Org Alarms. Required inputs include `path.org_id`. Review permissions and returned data.

## countOrgAssetsByDistanceField

`GET /api/v1/orgs/{org_id}/stats/assets/count` · scoped read

Count Org Assets By Distance Field. Required inputs include `path.org_id`. Review permissions and returned data.

## countOrgAuditLogs

`GET /api/v1/orgs/{org_id}/logs/count` · sensitive read

Count Org Audit Logs. Required inputs include `path.org_id`. Review permissions and returned data. Review 1 response flags.

## countOrgBgpStats

`GET /api/v1/orgs/{org_id}/stats/bgp_peers/count` · scoped read

Count Org Bgp Stats. Required inputs include `path.org_id`. Review permissions and returned data.

## countOrgClientFingerprints

`GET /api/v1/orgs/{org_id}/insights/fingerprints/count` · scoped read

Count Org Client Fingerprints. Required inputs include `path.org_id`. Review permissions and returned data.

## countOrgDeviceEvents

`GET /api/v1/orgs/{org_id}/devices/events/count` · scoped read

Count Org Device Events. Required inputs include `path.org_id`. Review permissions and returned data.

## countOrgDeviceLastConfigs

`GET /api/v1/orgs/{org_id}/devices/last_config/count` · scoped read

Count Org Device Last Configs. Required inputs include `path.org_id`. Review permissions and returned data.

## countOrgDevices

`GET /api/v1/orgs/{org_id}/devices/count` · scoped read

Count Org Devices. Required inputs include `path.org_id`. Review permissions and returned data.

## countOrgGuestAuthorizations

`GET /api/v1/orgs/{org_id}/guests/count` · scoped read

Count Org Guest Authorizations. Required inputs include `path.org_id`. Review permissions and returned data.

## countOrgInventory

`GET /api/v1/orgs/{org_id}/inventory/count` · scoped read

Count Org Inventory. Required inputs include `path.org_id`. Review permissions and returned data.

## countOrgJsiAssetsAndContracts

`GET /api/v1/orgs/{org_id}/jsi/inventory/count` · scoped read

Count Org Jsi Assets And Contracts. Required inputs include `path.org_id`. Review permissions and returned data.

## countOrgJsiPbn

`GET /api/v1/orgs/{org_id}/jsi/pbn/count` · scoped read

Count Org Jsi Pbn. Required inputs include `path.org_id`, `query.distinct`. Review permissions and returned data.

## countOrgJsiSirt

`GET /api/v1/orgs/{org_id}/jsi/sirt/count` · scoped read

Count Org Jsi Sirt. Required inputs include `path.org_id`, `query.distinct`. Review permissions and returned data.

## countOrgMarvisClientEvents

`GET /api/v1/orgs/{org_id}/marvisclients/events/count` · scoped read

Count Org Marvis Client Events. Required inputs include `path.org_id`. Review permissions and returned data.

## countOrgMarvisClientsStats

`GET /api/v1/orgs/{org_id}/stats/marvisclients/count` · scoped read

Count Org Marvis Clients Stats. Required inputs include `path.org_id`. Review permissions and returned data.

## countOrgMxEdges

`GET /api/v1/orgs/{org_id}/mxedges/count` · scoped read

Count Org Mx Edges. Required inputs include `path.org_id`. Review permissions and returned data.

## countOrgNacClientEvents

`GET /api/v1/orgs/{org_id}/nac_clients/events/count` · scoped read

Count Org Nac Client Events. Required inputs include `path.org_id`. Review permissions and returned data.

## countOrgNacClients

`GET /api/v1/orgs/{org_id}/nac_clients/count` · scoped read

Count Org Nac Clients. Required inputs include `path.org_id`. Review permissions and returned data.

## countOrgOspfStats

`GET /api/v1/orgs/{org_id}/stats/ospf_peers/count` · scoped read

Count Org Ospf Stats. Required inputs include `path.org_id`. Review permissions and returned data.

## countOrgOtherDeviceEvents

`GET /api/v1/orgs/{org_id}/otherdevices/events/count` · scoped read

Count Org Other Device Events. Required inputs include `path.org_id`. Review permissions and returned data.

## countOrgPeerPathStats

`GET /api/v1/orgs/{org_id}/stats/vpn_peers/count` · scoped read

Count Org Peer Path Stats. Required inputs include `path.org_id`. Review permissions and returned data.

## countOrgPskPortalLogs

`GET /api/v1/orgs/{org_id}/pskportals/logs/count` · sensitive read

Count Org Psk Portal Logs. Required inputs include `path.org_id`. Review permissions and returned data. Review 1 response flags.

## countOrgSiteMxEdgeEvents

`GET /api/v1/orgs/{org_id}/mxedges/events/count` · scoped read

Count Org Site Mx Edge Events. Required inputs include `path.org_id`. Review permissions and returned data.

## countOrgSites

`GET /api/v1/orgs/{org_id}/sites/count` · scoped read

Count Org Sites. Required inputs include `path.org_id`. Review permissions and returned data.

## countOrgSwOrGwPorts

`GET /api/v1/orgs/{org_id}/stats/ports/count` · scoped read

Count Org Sw Or Gw Ports. Required inputs include `path.org_id`. Review permissions and returned data.

## countOrgSystemEvents

`GET /api/v1/orgs/{org_id}/events/system/count` · scoped read

Count Org System Events. Required inputs include `path.org_id`. Review permissions and returned data.

## countOrgTickets

`GET /api/v1/orgs/{org_id}/tickets/count` · scoped read

Count Org Tickets. Required inputs include `path.org_id`. Review permissions and returned data.

## countOrgTunnelsStats

`GET /api/v1/orgs/{org_id}/stats/tunnels/count` · scoped read

Count Org Tunnels Stats. Required inputs include `path.org_id`. Review permissions and returned data.

## countOrgUserMacs

`GET /api/v1/orgs/{org_id}/usermacs/count` · sensitive read

Count Org User Macs. Required inputs include `path.org_id`, `query.distinct`. Review permissions and returned data. Review 7 response flags.

## countOrgVars

`GET /api/v1/orgs/{org_id}/vars/count` · scoped read

Count Org Vars. Required inputs include `path.org_id`. Review permissions and returned data.

## countOrgVtepStats

`GET /api/v1/orgs/{org_id}/stats/vtep_peers/count` · scoped read

Count Org Vtep Stats. Required inputs include `path.org_id`. Review permissions and returned data.

## countOrgWanClientEvents

`GET /api/v1/orgs/{org_id}/wan_clients/events/count` · scoped read

Count Org Wan Client Events. Required inputs include `path.org_id`. Review permissions and returned data.

## countOrgWanClients

`GET /api/v1/orgs/{org_id}/wan_clients/count` · scoped read

Count Org Wan Clients. Required inputs include `path.org_id`. Review permissions and returned data.

## countOrgWebhooksDeliveries

`GET /api/v1/orgs/{org_id}/webhooks/{webhook_id}/events/count` · scoped read

Count Org Webhooks Deliveries. Required inputs include `path.org_id`, `path.webhook_id`. Review permissions and returned data.

## countOrgWiredClients

`GET /api/v1/orgs/{org_id}/wired_clients/count` · scoped read

Count Org Wired Clients. Required inputs include `path.org_id`. Review permissions and returned data.

## countOrgWirelessClientEvents

`GET /api/v1/orgs/{org_id}/clients/events/count` · scoped read

Count Org Wireless Client Events. Required inputs include `path.org_id`. Review permissions and returned data.

## countOrgWirelessClients

`GET /api/v1/orgs/{org_id}/clients/count` · scoped read

Count Org Wireless Clients. Required inputs include `path.org_id`. Review permissions and returned data.

## countOrgWirelessClientsSessions

`GET /api/v1/orgs/{org_id}/clients/sessions/count` · scoped read

Count Org Wireless Clients Sessions. Required inputs include `path.org_id`. Review permissions and returned data.

## countSiteAlarms

`GET /api/v1/sites/{site_id}/alarms/count` · scoped read

Count Site Alarms. Required inputs include `path.site_id`. Review permissions and returned data.

## countSiteApps

`GET /api/v1/sites/{site_id}/stats/apps/count` · scoped read

Count Site Apps. Required inputs include `path.site_id`. Review permissions and returned data.

## countSiteAssets

`GET /api/v1/sites/{site_id}/stats/assets/count` · scoped read

Count Site Assets. Required inputs include `path.site_id`. Review permissions and returned data.

## countSiteBgpStats

`GET /api/v1/sites/{site_id}/stats/bgp_peers/count` · scoped read

Count Site Bgp Stats. Required inputs include `path.site_id`. Review permissions and returned data.

## countSiteCalls

`GET /api/v1/sites/{site_id}/stats/calls/count` · scoped read

Count Site Calls. Required inputs include `path.site_id`. Review permissions and returned data.

## countSiteDeviceConfigHistory

`GET /api/v1/sites/{site_id}/devices/config_history/count` · scoped read

Count Site Device Config History. Required inputs include `path.site_id`. Review permissions and returned data.

## countSiteDeviceEvents

`GET /api/v1/sites/{site_id}/devices/events/count` · scoped read

Count Site Device Events. Required inputs include `path.site_id`. Review permissions and returned data.

## countSiteDeviceLastConfig

`GET /api/v1/sites/{site_id}/devices/last_config/count` · scoped read

Count Site Device Last Config. Required inputs include `path.site_id`. Review permissions and returned data.

## countSiteDevices

`GET /api/v1/sites/{site_id}/devices/count` · scoped read

Count Site Devices. Required inputs include `path.site_id`. Review permissions and returned data.

## countSiteDiscoveredSwitches

`GET /api/v1/sites/{site_id}/stats/discovered_switches/count` · scoped read

Count Site Discovered Switches. Required inputs include `path.site_id`. Review permissions and returned data.

## countSiteGuestAuthorizations

`GET /api/v1/sites/{site_id}/guests/count` · scoped read

Count Site Guest Authorizations. Required inputs include `path.site_id`. Review permissions and returned data.

## countSiteIotEndpoints

`GET /api/v1/sites/{site_id}/iotendpoints/count` · scoped read

Count Site Iot Endpoints. Required inputs include `path.site_id`. Review permissions and returned data.

## countSiteMarvisConfigActions

`GET /api/v1/sites/{site_id}/marvis_configs/count` · scoped read

Count Site Marvis Config Actions. Required inputs include `path.site_id`. Review permissions and returned data.

## countSiteMxEdgeEvents

`GET /api/v1/sites/{site_id}/mxedges/events/count` · scoped read

Count Site Mx Edge Events. Required inputs include `path.site_id`. Review permissions and returned data.

## countSiteNacClientEvents

`GET /api/v1/sites/{site_id}/nac_clients/events/count` · scoped read

Count Site Nac Client Events. Required inputs include `path.site_id`. Review permissions and returned data.

## countSiteNacClients

`GET /api/v1/sites/{site_id}/nac_clients/count` · scoped read

Count Site Nac Clients. Required inputs include `path.site_id`. Review permissions and returned data.

## countSiteOspfStats

`GET /api/v1/sites/{site_id}/stats/ospf_peers/count` · scoped read

Count Site Ospf Stats. Required inputs include `path.site_id`. Review permissions and returned data.

## countSiteOtherDeviceEvents

`GET /api/v1/sites/{site_id}/otherdevices/events/count` · scoped read

Count Site Other Device Events. Required inputs include `path.site_id`. Review permissions and returned data.

## countSiteRogueEvents

`GET /api/v1/sites/{site_id}/rogues/events/count` · scoped read

Count Site Rogue Events. Required inputs include `path.site_id`. Review permissions and returned data.

## countSiteServicePathEvents

`GET /api/v1/sites/{site_id}/services/events/count` · scoped read

Count Site Service Path Events. Required inputs include `path.site_id`. Review permissions and returned data.

## countSiteSkyatpEvents

`GET /api/v1/sites/{site_id}/skyatp/events/count` · scoped read

Count Site Skyatp Events. Required inputs include `path.site_id`. Review permissions and returned data.

## countSiteSwOrGwPorts

`GET /api/v1/sites/{site_id}/stats/ports/count` · scoped read

Count Site Sw Or Gw Ports. Required inputs include `path.site_id`. Review permissions and returned data.

## countSiteSystemEvents

`GET /api/v1/sites/{site_id}/events/system/count` · scoped read

Count Site System Events. Required inputs include `path.site_id`. Review permissions and returned data.

## countSiteVtepStats

`GET /api/v1/sites/{site_id}/stats/vtep_peers/count` · scoped read

Count Site Vtep Stats. Required inputs include `path.site_id`. Review permissions and returned data.

## countSiteWanClientEvents

`GET /api/v1/sites/{site_id}/wan_clients/events/count` · scoped read

Count Site Wan Client Events. Required inputs include `path.site_id`. Review permissions and returned data.

## countSiteWanClients

`GET /api/v1/sites/{site_id}/wan_clients/count` · scoped read

Count Site Wan Clients. Required inputs include `path.site_id`. Review permissions and returned data.

## countSiteWanUsage

`GET /api/v1/sites/{site_id}/wan_usages/count` · scoped read

Count Site Wan Usage. Required inputs include `path.site_id`. Review permissions and returned data.

## countSiteWebhooksDeliveries

`GET /api/v1/sites/{site_id}/webhooks/{webhook_id}/events/count` · scoped read

Count Site Webhooks Deliveries. Required inputs include `path.site_id`, `path.webhook_id`. Review permissions and returned data.

## countSiteWiredClients

`GET /api/v1/sites/{site_id}/wired_clients/count` · scoped read

Count Site Wired Clients. Required inputs include `path.site_id`. Review permissions and returned data.

## countSiteWirelessClientEvents

`GET /api/v1/sites/{site_id}/clients/events/count` · scoped read

Count Site Wireless Client Events. Required inputs include `path.site_id`. Review permissions and returned data.

## countSiteWirelessClients

`GET /api/v1/sites/{site_id}/clients/count` · scoped read

Count Site Wireless Clients. Required inputs include `path.site_id`. Review permissions and returned data.

## countSiteWirelessClientSessions

`GET /api/v1/sites/{site_id}/clients/sessions/count` · scoped read

Count Site Wireless Client Sessions. Required inputs include `path.site_id`. Review permissions and returned data.

## countSiteZoneSessions

`GET /api/v1/sites/{site_id}/{zone_type}/count` · scoped read

Count Site Zone Sessions. Required inputs include `path.site_id`, `path.zone_type`. Review permissions and returned data.

## createApiToken

`POST /api/v1/self/apitokens` · change requiring review

Create Api Token. Confirmation applies to every item. Disable Retry On Fail. Review 5 response flags.

## createInstallerMap

`POST /api/v1/installer/orgs/{org_id}/sites/{site_name}/maps/{map_id}` · change requiring review

Create Installer Map. Required inputs include `path.org_id`, `path.site_name`, `path.map_id`. Confirmation applies to every item. Disable Retry On Fail. Review 38 response flags.

## createInstallerVirtualChassis

`POST /api/v1/installer/orgs/{org_id}/devices/{fpc0_mac}/vc` · change requiring review

Create Installer Virtual Chassis. Required inputs include `path.org_id`, `path.fpc0_mac`. Confirmation applies to every item. Disable Retry On Fail. Review 16 response flags.

## createMsp

`POST /api/v1/msps` · change requiring review

Create Msp. Confirmation applies to every item. Disable Retry On Fail. Review 6 response flags.

## createMspOrg

`POST /api/v1/msps/{msp_id}/orgs` · change requiring review

Create Msp Org. Required inputs include `path.msp_id`. Confirmation applies to every item. Disable Retry On Fail. Review 6 response flags.

## createMspOrgGroup

`POST /api/v1/msps/{msp_id}/orggroups` · change requiring review

Create Msp Org Group. Required inputs include `path.msp_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## createMspSso

`POST /api/v1/msps/{msp_id}/ssos` · change requiring review

Create Msp Sso. Required inputs include `path.msp_id`. Confirmation applies to every item. Disable Retry On Fail. Review 32 response flags.

## createMspSsoRole

`POST /api/v1/msps/{msp_id}/ssoroles` · change requiring review

Create Msp Sso Role. Required inputs include `path.msp_id`. Confirmation applies to every item. Disable Retry On Fail. Review 4 response flags.

## createOrg

`POST /api/v1/orgs` · change requiring review

Create Org. Confirmation applies to every item. Disable Retry On Fail. Review 6 response flags.

## createOrgAAMWProfile

`POST /api/v1/orgs/{org_id}/aamwprofiles` · change requiring review

Create Org AAMW Profile. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 3 response flags.

## createOrgAlarmTemplate

`POST /api/v1/orgs/{org_id}/alarmtemplates` · change requiring review

Create Org Alarm Template. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## createOrgAntivirusProfile

`POST /api/v1/orgs/{org_id}/avprofiles` · change requiring review

Create Org Antivirus Profile. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## createOrgApiToken

`POST /api/v1/orgs/{org_id}/apitokens` · change requiring review

Create Org Api Token. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 7 response flags.

## createOrgAptemplate

`POST /api/v1/orgs/{org_id}/aptemplates` · change requiring review

Create Org Aptemplate. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 26 response flags.

## createOrgAsset

`POST /api/v1/orgs/{org_id}/assets` · change requiring review

Create Org Asset. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 4 response flags.

## createOrgAssetFilter

`POST /api/v1/orgs/{org_id}/assetfilters` · change requiring review

Create Org Asset Filter. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 6 response flags.

## createOrgAsyncClaim

`POST /api/v1/orgs/{org_id}/claims` · external or account effect

Create Org Async Claim. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## createOrgDeviceProfile

`POST /api/v1/orgs/{org_id}/deviceprofiles` · change requiring review

Create Org Device Profile. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 336 response flags.

## createOrgEvpnTopology

`POST /api/v1/orgs/{org_id}/evpn_topologies` · change requiring review

Create Org Evpn Topology. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 50 response flags.

## createOrgGatewayHaCluster

`POST /api/v1/orgs/{org_id}/inventory/create_ha_cluster` · change requiring review

Create Org Gateway Ha Cluster. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## createOrgGatewayTemplate

`POST /api/v1/orgs/{org_id}/gatewaytemplates` · change requiring review

Create Org Gateway Template. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 206 response flags.

## createOrgIdpProfile

`POST /api/v1/orgs/{org_id}/idpprofiles` · change requiring review

Create Org Idp Profile. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 6 response flags.

## createOrgJsiDeviceShellSession

`POST /api/v1/orgs/{org_id}/jsi/devices/{device_mac}/shell` · change requiring review

Create Org Jsi Device Shell Session. Required inputs include `path.org_id`, `path.device_mac`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## createOrgMarvisClientInvite

`POST /api/v1/orgs/{org_id}/marvisinvites` · external or account effect

Create Org Marvis Client Invite. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 6 response flags.

## createOrgMxEdge

`POST /api/v1/orgs/{org_id}/mxedges` · change requiring review

Create Org Mx Edge. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 38 response flags.

## createOrgMxEdgeCluster

`POST /api/v1/orgs/{org_id}/mxclusters` · change requiring review

Create Org Mx Edge Cluster. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 26 response flags.

## createOrgMxTunnel

`POST /api/v1/orgs/{org_id}/mxtunnels` · change requiring review

Create Org Mx Tunnel. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## createOrgNacPortal

`POST /api/v1/orgs/{org_id}/nacportals` · change requiring review

Create Org Nac Portal. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 28 response flags.

## createOrgNacRule

`POST /api/v1/orgs/{org_id}/nacrules` · change requiring review

Create Org Nac Rule. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## createOrgNacTag

`POST /api/v1/orgs/{org_id}/nactags` · change requiring review

Create Org Nac Tag. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## createOrgNetwork

`POST /api/v1/orgs/{org_id}/networks` · change requiring review

Create Org Network. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 26 response flags.

## createOrgNetworkTemplate

`POST /api/v1/orgs/{org_id}/networktemplates` · change requiring review

Create Org Network Template. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 140 response flags.

## createOrgPsk

`POST /api/v1/orgs/{org_id}/psks` · change requiring review

Create Org Psk. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 15 response flags.

## createOrgPskPortal

`POST /api/v1/orgs/{org_id}/pskportals` · change requiring review

Create Org Psk Portal. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 19 response flags.

## createOrgRfTemplate

`POST /api/v1/orgs/{org_id}/rftemplates` · change requiring review

Create Org Rf Template. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## createOrgSecIntelProfile

`POST /api/v1/orgs/{org_id}/secintelprofiles` · change requiring review

Create Org Sec Intel Profile. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## createOrgSecPolicy

`POST /api/v1/orgs/{org_id}/secpolicies` · change requiring review

Create Org Sec Policy. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 108 response flags.

## createOrgSecurityZone

`POST /api/v1/orgs/{org_id}/securityzones` · change requiring review

Create Org Security Zone. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## createOrgService

`POST /api/v1/orgs/{org_id}/services` · change requiring review

Create Org Service. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## createOrgServicePolicy

`POST /api/v1/orgs/{org_id}/servicepolicies` · change requiring review

Create Org Service Policy. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 4 response flags.

## createOrgSite

`POST /api/v1/orgs/{org_id}/sites` · change requiring review

Create Org Site. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 8 response flags.

## createOrgSiteGroup

`POST /api/v1/orgs/{org_id}/sitegroups` · disposable create candidate

Create Org Site Group. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Verify the new ID and ownership before separate cleanup with `deleteOrgSiteGroup`. Review 2 response flags.

## createOrgSiteTemplate

`POST /api/v1/orgs/{org_id}/sitetemplates` · change requiring review

Create Org Site Template. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## createOrgSso

`POST /api/v1/orgs/{org_id}/ssos` · change requiring review

Create Org Sso. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 32 response flags.

## createOrgSsoRole

`POST /api/v1/orgs/{org_id}/ssoroles` · change requiring review

Create Org Sso Role. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## createOrgTemplate

`POST /api/v1/orgs/{org_id}/templates` · change requiring review

Create Org Template. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## createOrgTicket

`POST /api/v1/orgs/{org_id}/tickets` · external or account effect

Create Org Ticket. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 10 response flags.

## createOrgUiSettings

`POST /api/v1/orgs/{org_id}/uisettings` · change requiring review

Create Org Ui Settings. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 4 response flags.

## createOrgUserMac

`POST /api/v1/orgs/{org_id}/usermacs` · change requiring review

Create Org User Mac. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 6 response flags.

## createOrgVpn

`POST /api/v1/orgs/{org_id}/vpns` · change requiring review

Create Org Vpn. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 4 response flags.

## createOrgWebhook

`POST /api/v1/orgs/{org_id}/webhooks` · external or account effect

Create Org Webhook. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 22 response flags.

## createOrgWirelessClientsBlocklist

`POST /api/v1/orgs/{org_id}/setting/blacklist` · change requiring review

Create Org Wireless Clients Blocklist. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## createOrgWlan

`POST /api/v1/orgs/{org_id}/wlans` · change requiring review

Create Org Wlan. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 106 response flags.

## createOrgWxRule

`POST /api/v1/orgs/{org_id}/wxrules` · change requiring review

Create Org Wx Rule. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## createOrgWxTag

`POST /api/v1/orgs/{org_id}/wxtags` · change requiring review

Create Org Wx Tag. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 6 response flags.

## createOrgWxTunnel

`POST /api/v1/orgs/{org_id}/wxtunnels` · change requiring review

Create Org Wx Tunnel. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 10 response flags.

## createOrgZonePolicy

`POST /api/v1/orgs/{org_id}/zonepolicies` · change requiring review

Create Org Zone Policy. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## createOrUpdateInstallerSites

`PUT /api/v1/installer/orgs/{org_id}/sites/{site_name}` · change requiring review

Create Or Update Installer Sites. Required inputs include `path.org_id`, `path.site_name`. Confirmation applies to every item. Disable Retry On Fail.

## createSdkInvite

`POST /api/v1/orgs/{org_id}/sdkinvites` · external or account effect

Create Sdk Invite. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## createSdkTemplate

`POST /api/v1/orgs/{org_id}/sdktemplates` · change requiring review

Create Sdk Template. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## createSiteAsset

`POST /api/v1/sites/{site_id}/assets` · change requiring review

Create Site Asset. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail. Review 4 response flags.

## createSiteAssetFilter

`POST /api/v1/sites/{site_id}/assetfilters` · change requiring review

Create Site Asset Filter. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail. Review 6 response flags.

## createSiteBeacon

`POST /api/v1/sites/{site_id}/beacons` · change requiring review

Create Site Beacon. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail. Review 10 response flags.

## createSiteDeviceHaCluster

`POST /api/v1/sites/{site_id}/devices/{device_id}/ha` · change requiring review

Create Site Device Ha Cluster. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## createSiteDeviceShellSession

`POST /api/v1/sites/{site_id}/devices/{device_id}/shell` · change requiring review

Create Site Device Shell Session. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## createSiteDeviceSnapshot

`POST /api/v1/sites/{site_id}/devices/{device_id}/snapshot` · change requiring review

Create Site Device Snapshot. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## createSiteEvpnTopology

`POST /api/v1/sites/{site_id}/evpn_topologies` · change requiring review

Create Site Evpn Topology. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail. Review 50 response flags.

## createSiteMap

`POST /api/v1/sites/{site_id}/maps` · change requiring review

Create Site Map. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail. Review 38 response flags.

## createSiteMapStack

`POST /api/v1/sites/{site_id}/mapstacks` · change requiring review

Create Site Map Stack. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## createSitePsk

`POST /api/v1/sites/{site_id}/psks` · change requiring review

Create Site Psk. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail. Review 15 response flags.

## createSiteRssiZone

`POST /api/v1/sites/{site_id}/rssizones` · change requiring review

Create Site Rssi Zone. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail. Review 1 response flags.

## createSiteUiSettings

`POST /api/v1/sites/{site_id}/uisettings` · change requiring review

Create Site Ui Settings. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail. Review 8 response flags.

## createSiteVBeacon

`POST /api/v1/sites/{site_id}/vbeacons` · change requiring review

Create Site V Beacon. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail. Review 10 response flags.

## createSiteVirtualChassis

`POST /api/v1/sites/{site_id}/devices/{device_id}/vc` · change requiring review

Create Site Virtual Chassis. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## createSiteWatchedStations

`POST /api/v1/sites/{site_id}/setting/watched_station` · change requiring review

Create Site Watched Stations. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## createSiteWebhook

`POST /api/v1/sites/{site_id}/webhooks` · external or account effect

Create Site Webhook. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail. Review 22 response flags.

## createSiteWirelessClientsAllowlist

`POST /api/v1/sites/{site_id}/setting/whitelist` · change requiring review

Create Site Wireless Clients Allowlist. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## createSiteWirelessClientsBlocklist

`POST /api/v1/sites/{site_id}/setting/blacklist` · change requiring review

Create Site Wireless Clients Blocklist. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## createSiteWlan

`POST /api/v1/sites/{site_id}/wlans` · change requiring review

Create Site Wlan. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail. Review 106 response flags.

## createSiteWxRule

`POST /api/v1/sites/{site_id}/wxrules` · change requiring review

Create Site Wx Rule. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## createSiteWxTag

`POST /api/v1/sites/{site_id}/wxtags` · change requiring review

Create Site Wx Tag. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail. Review 6 response flags.

## createSiteWxTunnel

`POST /api/v1/sites/{site_id}/wxtunnels` · change requiring review

Create Site Wx Tunnel. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail. Review 10 response flags.

## createSiteZone

`POST /api/v1/sites/{site_id}/zones` · change requiring review

Create Site Zone. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail. Review 6 response flags.

## deauthSiteWirelessClientsConnectedToARogue

`POST /api/v1/sites/{site_id}/rogues/{rogue_bssid}/deauth_clients` · operational disruption

Deauth Site Wireless Clients Connected To A Rogue. Required inputs include `path.site_id`, `path.rogue_bssid`. Confirmation applies to every item. Disable Retry On Fail.

## deleteApiToken

`DELETE /api/v1/self/apitokens/{apitoken_id}` · destructive

Delete Api Token. Required inputs include `path.apitoken_id`. Confirmation applies to every item. Disable Retry On Fail. Review 1 response flags.

## deleteInstallerDeviceImage

`DELETE /api/v1/installer/orgs/{org_id}/devices/{device_mac}/{image_name}` · destructive

Delete Installer Device Image. Required inputs include `path.org_id`, `path.image_name`, `path.device_mac`. Confirmation applies to every item. Disable Retry On Fail.

## deleteInstallerMap

`DELETE /api/v1/installer/orgs/{org_id}/sites/{site_name}/maps/{map_id}` · destructive

Delete Installer Map. Required inputs include `path.org_id`, `path.site_name`, `path.map_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteMsp

`DELETE /api/v1/msps/{msp_id}` · destructive

Delete Msp. Required inputs include `path.msp_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteMspLogo

`DELETE /api/v1/msps/{msp_id}/logo` · destructive

Delete Msp Logo. Required inputs include `path.msp_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteMspOrg

`DELETE /api/v1/msps/{msp_id}/orgs/{org_id}` · destructive

Delete Msp Org. Required inputs include `path.msp_id`, `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteMspOrgGroup

`DELETE /api/v1/msps/{msp_id}/orggroups/{orggroup_id}` · destructive

Delete Msp Org Group. Required inputs include `path.msp_id`, `path.orggroup_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteMspSso

`DELETE /api/v1/msps/{msp_id}/ssos/{sso_id}` · destructive

Delete Msp Sso. Required inputs include `path.msp_id`, `path.sso_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteMspSsoAdmins

`POST /api/v1/msps/{msp_id}/ssos/{sso_id}/delete_admins` · destructive

Delete Msp Sso Admins. Required inputs include `path.msp_id`, `path.sso_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteMspSsoRole

`DELETE /api/v1/msps/{msp_id}/ssoroles/{ssorole_id}` · destructive

Delete Msp Sso Role. Required inputs include `path.msp_id`, `path.ssorole_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrg

`DELETE /api/v1/orgs/{org_id}` · destructive

Delete Org. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgAAMWProfile

`DELETE /api/v1/orgs/{org_id}/aamwprofiles/{aamwprofile_id}` · destructive

Delete Org AAMW Profile. Required inputs include `path.org_id`, `path.aamwprofile_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgAlarmTemplate

`DELETE /api/v1/orgs/{org_id}/alarmtemplates/{alarmtemplate_id}` · destructive

Delete Org Alarm Template. Required inputs include `path.org_id`, `path.alarmtemplate_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgAntivirusProfile

`DELETE /api/v1/orgs/{org_id}/avprofiles/{avprofile_id}` · destructive

Delete Org Antivirus Profile. Required inputs include `path.org_id`, `path.avprofile_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgApiToken

`DELETE /api/v1/orgs/{org_id}/apitokens/{apitoken_id}` · destructive

Delete Org Api Token. Required inputs include `path.org_id`, `path.apitoken_id`. Confirmation applies to every item. Disable Retry On Fail. Review 1 response flags.

## deleteOrgAptemplate

`DELETE /api/v1/orgs/{org_id}/aptemplates/{aptemplate_id}` · destructive

Delete Org Aptemplate. Required inputs include `path.org_id`, `path.aptemplate_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgAsset

`DELETE /api/v1/orgs/{org_id}/assets/{asset_id}` · destructive

Delete Org Asset. Required inputs include `path.org_id`, `path.asset_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgAssetFilter

`DELETE /api/v1/orgs/{org_id}/assetfilters/{assetfilter_id}` · destructive

Delete Org Asset Filter. Required inputs include `path.org_id`, `path.assetfilter_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgCradlepointConnection

`DELETE /api/v1/orgs/{org_id}/setting/cradlepoint/setup` · destructive

Delete Org Cradlepoint Connection. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgDeviceProfile

`DELETE /api/v1/orgs/{org_id}/deviceprofiles/{deviceprofile_id}` · destructive

Delete Org Device Profile. Required inputs include `path.org_id`, `path.deviceprofile_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgEvpnTopology

`DELETE /api/v1/orgs/{org_id}/evpn_topologies/{evpn_topology_id}` · destructive

Delete Org Evpn Topology. Required inputs include `path.org_id`, `path.evpn_topology_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgGatewayHaCluster

`POST /api/v1/orgs/{org_id}/inventory/delete_ha_cluster` · destructive

Delete Org Gateway Ha Cluster. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgGatewayTemplate

`DELETE /api/v1/orgs/{org_id}/gatewaytemplates/{gatewaytemplate_id}` · destructive

Delete Org Gateway Template. Required inputs include `path.org_id`, `path.gatewaytemplate_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgGuestAuthorization

`DELETE /api/v1/orgs/{org_id}/guests/{guest_mac}` · destructive

Delete Org Guest Authorization. Required inputs include `path.org_id`, `path.guest_mac`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgIdpProfile

`DELETE /api/v1/orgs/{org_id}/idpprofiles/{idpprofile_id}` · destructive

Delete Org Idp Profile. Required inputs include `path.org_id`, `path.idpprofile_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgJseIntegration

`DELETE /api/v1/orgs/{org_id}/setting/jse/setup` · destructive

Delete Org Jse Integration. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgMarvisClient

`DELETE /api/v1/orgs/{org_id}/stats/marvisclients` · destructive

Delete Org Marvis Client. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgMarvisClientInvite

`DELETE /api/v1/orgs/{org_id}/marvisinvites/{marvisinvite_id}` · destructive

Delete Org Marvis Client Invite. Required inputs include `path.org_id`, `path.marvisinvite_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgMultipleUserMacs

`POST /api/v1/orgs/{org_id}/usermacs/delete` · destructive

Delete Org Multiple User Macs. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgMxEdge

`DELETE /api/v1/orgs/{org_id}/mxedges/{mxedge_id}` · destructive

Delete Org Mx Edge. Required inputs include `path.org_id`, `path.mxedge_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgMxEdgeCluster

`DELETE /api/v1/orgs/{org_id}/mxclusters/{mxcluster_id}` · destructive

Delete Org Mx Edge Cluster. Required inputs include `path.org_id`, `path.mxcluster_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgMxEdgeImage

`DELETE /api/v1/orgs/{org_id}/mxedges/{mxedge_id}/image/{image_number}` · destructive

Delete Org Mx Edge Image. Required inputs include `path.org_id`, `path.mxedge_id`, `path.image_number`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgMxTunnel

`DELETE /api/v1/orgs/{org_id}/mxtunnels/{mxtunnel_id}` · destructive

Delete Org Mx Tunnel. Required inputs include `path.org_id`, `path.mxtunnel_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgNacCrl

`DELETE /api/v1/orgs/{org_id}/setting/mist_nac_crls/{naccrl_id}` · destructive

Delete Org Nac Crl. Required inputs include `path.org_id`, `path.naccrl_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgNacPortal

`DELETE /api/v1/orgs/{org_id}/nacportals/{nacportal_id}` · destructive

Delete Org Nac Portal. Required inputs include `path.org_id`, `path.nacportal_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgNacPortalImage

`DELETE /api/v1/orgs/{org_id}/nacportals/{nacportal_id}/portal_image` · destructive

Delete Org Nac Portal Image. Required inputs include `path.org_id`, `path.nacportal_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgNacRule

`DELETE /api/v1/orgs/{org_id}/nacrules/{nacrule_id}` · destructive

Delete Org Nac Rule. Required inputs include `path.org_id`, `path.nacrule_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgNacTag

`DELETE /api/v1/orgs/{org_id}/nactags/{nactag_id}` · destructive

Delete Org Nac Tag. Required inputs include `path.org_id`, `path.nactag_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgNetwork

`DELETE /api/v1/orgs/{org_id}/networks/{network_id}` · destructive

Delete Org Network. Required inputs include `path.org_id`, `path.network_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgNetworkTemplate

`DELETE /api/v1/orgs/{org_id}/networktemplates/{networktemplate_id}` · destructive

Delete Org Network Template. Required inputs include `path.org_id`, `path.networktemplate_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgOauthAppAuthorization

`DELETE /api/v1/orgs/{org_id}/setting/{app_name}/link_accounts/{account_id}` · destructive

Delete Org Oauth App Authorization. Required inputs include `path.org_id`, `path.app_name`, `path.account_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgOtherDevice

`DELETE /api/v1/orgs/{org_id}/otherdevices/{device_mac}` · destructive

Delete Org Other Device. Required inputs include `path.org_id`, `path.device_mac`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgPsk

`DELETE /api/v1/orgs/{org_id}/psks/{psk_id}` · destructive

Delete Org Psk. Required inputs include `path.org_id`, `path.psk_id`. Confirmation applies to every item. Disable Retry On Fail. Review 1 response flags.

## deleteOrgPskList

`POST /api/v1/orgs/{org_id}/psks/delete` · destructive

Delete Org Psk List. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 1 response flags.

## deleteOrgPskOldPassphrase

`POST /api/v1/orgs/{org_id}/psks/{psk_id}/delete_old_passphrase` · destructive

Delete Org Psk Old Passphrase. Required inputs include `path.org_id`, `path.psk_id`. Confirmation applies to every item. Disable Retry On Fail. Review 15 response flags.

## deleteOrgPskPortal

`DELETE /api/v1/orgs/{org_id}/pskportals/{pskportal_id}` · destructive

Delete Org Psk Portal. Required inputs include `path.org_id`, `path.pskportal_id`. Confirmation applies to every item. Disable Retry On Fail. Review 1 response flags.

## deleteOrgPskPortalImage

`DELETE /api/v1/orgs/{org_id}/pskportals/{pskportal_id}/portal_image` · destructive

Delete Org Psk Portal Image. Required inputs include `path.org_id`, `path.pskportal_id`. Confirmation applies to every item. Disable Retry On Fail. Review 1 response flags.

## deleteOrgRfTemplate

`DELETE /api/v1/orgs/{org_id}/rftemplates/{rftemplate_id}` · destructive

Delete Org Rf Template. Required inputs include `path.org_id`, `path.rftemplate_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgSecIntelProfile

`DELETE /api/v1/orgs/{org_id}/secintelprofiles/{secintelprofile_id}` · destructive

Delete Org Sec Intel Profile. Required inputs include `path.org_id`, `path.secintelprofile_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgSecPolicy

`DELETE /api/v1/orgs/{org_id}/secpolicies/{secpolicy_id}` · destructive

Delete Org Sec Policy. Required inputs include `path.org_id`, `path.secpolicy_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgSecurityZone

`DELETE /api/v1/orgs/{org_id}/securityzones/{securityzone_id}` · destructive

Delete Org Security Zone. Required inputs include `path.org_id`, `path.securityzone_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgService

`DELETE /api/v1/orgs/{org_id}/services/{service_id}` · destructive

Delete Org Service. Required inputs include `path.org_id`, `path.service_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgServicePolicy

`DELETE /api/v1/orgs/{org_id}/servicepolicies/{servicepolicy_id}` · destructive

Delete Org Service Policy. Required inputs include `path.org_id`, `path.servicepolicy_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgSiteGroup

`DELETE /api/v1/orgs/{org_id}/sitegroups/{sitegroup_id}` · destructive

Delete Org Site Group. Required inputs include `path.org_id`, `path.sitegroup_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgSiteTemplate

`DELETE /api/v1/orgs/{org_id}/sitetemplates/{sitetemplate_id}` · destructive

Delete Org Site Template. Required inputs include `path.org_id`, `path.sitetemplate_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgSkyAtpIntegration

`DELETE /api/v1/orgs/{org_id}/setting/skyatp/setup` · destructive

Delete Org Sky Atp Integration. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgSso

`DELETE /api/v1/orgs/{org_id}/ssos/{sso_id}` · destructive

Delete Org Sso. Required inputs include `path.org_id`, `path.sso_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgSsoAdmins

`POST /api/v1/orgs/{org_id}/ssos/{sso_id}/delete_admins` · destructive

Delete Org Sso Admins. Required inputs include `path.org_id`, `path.sso_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgSsoRole

`DELETE /api/v1/orgs/{org_id}/ssoroles/{ssorole_id}` · destructive

Delete Org Sso Role. Required inputs include `path.org_id`, `path.ssorole_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgTemplate

`DELETE /api/v1/orgs/{org_id}/templates/{template_id}` · destructive

Delete Org Template. Required inputs include `path.org_id`, `path.template_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgUiSetting

`DELETE /api/v1/orgs/{org_id}/uisettings/{uisetting_id}` · destructive

Delete Org Ui Setting. Required inputs include `path.org_id`, `path.uisetting_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgUserMac

`DELETE /api/v1/orgs/{org_id}/usermacs/{usermac_id}` · destructive

Delete Org User Mac. Required inputs include `path.org_id`, `path.usermac_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgVpn

`DELETE /api/v1/orgs/{org_id}/vpns/{vpn_id}` · destructive

Delete Org Vpn. Required inputs include `path.org_id`, `path.vpn_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgWebhook

`DELETE /api/v1/orgs/{org_id}/webhooks/{webhook_id}` · destructive

Delete Org Webhook. Required inputs include `path.org_id`, `path.webhook_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgWirelessClientsBlocklist

`DELETE /api/v1/orgs/{org_id}/setting/blacklist` · destructive

Delete Org Wireless Clients Blocklist. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgWlan

`DELETE /api/v1/orgs/{org_id}/wlans/{wlan_id}` · destructive

Delete Org Wlan. Required inputs include `path.org_id`, `path.wlan_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgWlanPortalImage

`DELETE /api/v1/orgs/{org_id}/wlans/{wlan_id}/portal_image` · destructive

Delete Org Wlan Portal Image. Required inputs include `path.org_id`, `path.wlan_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgWxRule

`DELETE /api/v1/orgs/{org_id}/wxrules/{wxrule_id}` · destructive

Delete Org Wx Rule. Required inputs include `path.org_id`, `path.wxrule_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgWxTag

`DELETE /api/v1/orgs/{org_id}/wxtags/{wxtag_id}` · destructive

Delete Org Wx Tag. Required inputs include `path.org_id`, `path.wxtag_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgWxTunnel

`DELETE /api/v1/orgs/{org_id}/wxtunnels/{wxtunnel_id}` · destructive

Delete Org Wx Tunnel. Required inputs include `path.org_id`, `path.wxtunnel_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgZonePolicy

`DELETE /api/v1/orgs/{org_id}/zonepolicies/{zonepolicy_id}` · destructive

Delete Org Zone Policy. Required inputs include `path.org_id`, `path.zonepolicy_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteOrgZscalerIntegration

`DELETE /api/v1/orgs/{org_id}/setting/zscaler/setup` · destructive

Delete Org Zscaler Integration. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSdkTemplate

`DELETE /api/v1/orgs/{org_id}/sdktemplates/{sdktemplate_id}` · destructive

Delete Sdk Template. Required inputs include `path.org_id`, `path.sdktemplate_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSelf

`DELETE /api/v1/self` · destructive

Delete Self. Confirmation applies to every item. Disable Retry On Fail.

## deleteSite

`DELETE /api/v1/sites/{site_id}` · destructive

Delete Site. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSiteApAutoOrientation

`DELETE /api/v1/sites/{site_id}/maps/{map_id}/auto_orient` · destructive

Delete Site Ap Auto Orientation. Required inputs include `path.map_id`, `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSiteApAutoplacement

`DELETE /api/v1/sites/{site_id}/maps/{map_id}/auto_placement` · destructive

Delete Site Ap Autoplacement. Required inputs include `path.site_id`, `path.map_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSiteAsset

`DELETE /api/v1/sites/{site_id}/assets/{asset_id}` · destructive

Delete Site Asset. Required inputs include `path.site_id`, `path.asset_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSiteAssetFilter

`DELETE /api/v1/sites/{site_id}/assetfilters/{assetfilter_id}` · destructive

Delete Site Asset Filter. Required inputs include `path.site_id`, `path.assetfilter_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSiteAssetImage

`DELETE /api/v1/sites/{site_id}/assets/{asset_id}/image` · destructive

Delete Site Asset Image. Required inputs include `path.site_id`, `path.asset_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSiteBeacon

`DELETE /api/v1/sites/{site_id}/beacons/{beacon_id}` · destructive

Delete Site Beacon. Required inputs include `path.site_id`, `path.beacon_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSiteDeviceHaCluster

`DELETE /api/v1/sites/{site_id}/devices/{device_id}/ha` · destructive

Delete Site Device Ha Cluster. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSiteDeviceImage

`DELETE /api/v1/sites/{site_id}/devices/{device_id}/image/{image_number}` · destructive

Delete Site Device Image. Required inputs include `path.site_id`, `path.device_id`, `path.image_number`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSiteEvpnTopology

`DELETE /api/v1/sites/{site_id}/evpn_topologies/{evpn_topology_id}` · destructive

Delete Site Evpn Topology. Required inputs include `path.site_id`, `path.evpn_topology_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSiteGuestAuthorization

`DELETE /api/v1/sites/{site_id}/guests/{guest_mac}` · destructive

Delete Site Guest Authorization. Required inputs include `path.site_id`, `path.guest_mac`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSiteLocalSwitchPortConfig

`DELETE /api/v1/sites/{site_id}/devices/{device_id}/local_port_config` · destructive

Delete Site Local Switch Port Config. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSiteMap

`DELETE /api/v1/sites/{site_id}/maps/{map_id}` · destructive

Delete Site Map. Required inputs include `path.site_id`, `path.map_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSiteMapAutoZone

`DELETE /api/v1/sites/{site_id}/maps/{map_id}/auto_zones` · destructive

Delete Site Map Auto Zone. Required inputs include `path.map_id`, `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSiteMapImage

`DELETE /api/v1/sites/{site_id}/maps/{map_id}/image` · destructive

Delete Site Map Image. Required inputs include `path.site_id`, `path.map_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSiteMapStack

`DELETE /api/v1/sites/{site_id}/mapstacks/{mapstack_id}` · destructive

Delete Site Map Stack. Required inputs include `path.site_id`, `path.mapstack_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSiteMarvisConfigAction

`DELETE /api/v1/sites/{site_id}/marvis_configs/{id}` · destructive

Delete Site Marvis Config Action. Required inputs include `path.site_id`, `path.id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSiteMxEdge

`DELETE /api/v1/sites/{site_id}/mxedges/{mxedge_id}` · destructive

Delete Site Mx Edge. Required inputs include `path.site_id`, `path.mxedge_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSitePsk

`DELETE /api/v1/sites/{site_id}/psks/{psk_id}` · destructive

Delete Site Psk. Required inputs include `path.site_id`, `path.psk_id`. Confirmation applies to every item. Disable Retry On Fail. Review 1 response flags.

## deleteSiteRfdiagRecording

`DELETE /api/v1/sites/{site_id}/rfdiags/{rfdiag_id}` · destructive

Delete Site Rfdiag Recording. Required inputs include `path.site_id`, `path.rfdiag_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSiteRssiZone

`DELETE /api/v1/sites/{site_id}/rssizones/{rssizone_id}` · destructive

Delete Site Rssi Zone. Required inputs include `path.site_id`, `path.rssizone_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSiteUiSetting

`DELETE /api/v1/sites/{site_id}/uisettings/{uisetting_id}` · destructive

Delete Site Ui Setting. Required inputs include `path.site_id`, `path.uisetting_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSiteVBeacon

`DELETE /api/v1/sites/{site_id}/vbeacons/{vbeacon_id}` · destructive

Delete Site V Beacon. Required inputs include `path.site_id`, `path.vbeacon_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSiteVirtualChassis

`DELETE /api/v1/sites/{site_id}/devices/{device_id}/vc` · destructive

Delete Site Virtual Chassis. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSiteWatchedStations

`DELETE /api/v1/sites/{site_id}/setting/watched_station` · destructive

Delete Site Watched Stations. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSiteWebhook

`DELETE /api/v1/sites/{site_id}/webhooks/{webhook_id}` · destructive

Delete Site Webhook. Required inputs include `path.site_id`, `path.webhook_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSiteWirelessClientsAllowlist

`DELETE /api/v1/sites/{site_id}/setting/whitelist` · destructive

Delete Site Wireless Clients Allowlist. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSiteWirelessClientsBlocklist

`DELETE /api/v1/sites/{site_id}/setting/blacklist` · destructive

Delete Site Wireless Clients Blocklist. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSiteWlan

`DELETE /api/v1/sites/{site_id}/wlans/{wlan_id}` · destructive

Delete Site Wlan. Required inputs include `path.site_id`, `path.wlan_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSiteWlanPortalImage

`DELETE /api/v1/sites/{site_id}/wlans/{wlan_id}/portal_image` · destructive

Delete Site Wlan Portal Image. Required inputs include `path.site_id`, `path.wlan_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSiteWxRule

`DELETE /api/v1/sites/{site_id}/wxrules/{wxrule_id}` · destructive

Delete Site Wx Rule. Required inputs include `path.site_id`, `path.wxrule_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSiteWxTag

`DELETE /api/v1/sites/{site_id}/wxtags/{wxtag_id}` · destructive

Delete Site Wx Tag. Required inputs include `path.site_id`, `path.wxtag_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSiteWxTunnel

`DELETE /api/v1/sites/{site_id}/wxtunnels/{wxtunnel_id}` · destructive

Delete Site Wx Tunnel. Required inputs include `path.site_id`, `path.wxtunnel_id`. Confirmation applies to every item. Disable Retry On Fail.

## deleteSiteZone

`DELETE /api/v1/sites/{site_id}/zones/{zone_id}` · destructive

Delete Site Zone. Required inputs include `path.site_id`, `path.zone_id`. Confirmation applies to every item. Disable Retry On Fail.

## disableOrgE911Report

`DELETE /api/v1/orgs/{org_id}/exports/e911_report` · destructive

Disable Org E911 Report. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 4 response flags.

## disableOrgMistScep

`DELETE /api/v1/orgs/{org_id}/setting/mist_scep` · destructive

Disable Org Mist Scep. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 8 response flags.

## disconnectOrgMxEdgeTuntermAps

`POST /api/v1/orgs/{org_id}/mxedges/{mxedge_id}/services/tunterm/disconnect_aps` · operational disruption

Disconnect Org Mx Edge Tunterm Aps. Required inputs include `path.org_id`, `path.mxedge_id`. Confirmation applies to every item. Disable Retry On Fail.

## disconnectSiteMultipleClients

`POST /api/v1/sites/{site_id}/clients/disconnect` · operational disruption

Disconnect Site Multiple Clients. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## disconnectSiteWirelessClient

`POST /api/v1/sites/{site_id}/clients/{client_mac}/disconnect` · operational disruption

Disconnect Site Wireless Client. Required inputs include `path.site_id`, `path.client_mac`. Confirmation applies to every item. Disable Retry On Fail.

## downloadMspSamlMetadata

`GET /api/v1/msps/{msp_id}/ssos/{sso_id}/metadata.xml` · sensitive read

Download Msp Saml Metadata. Required inputs include `path.msp_id`, `path.sso_id`. Review permissions and returned data. Review 1 response flags.

## downloadOrgNacPortalSamlMetadata

`GET /api/v1/orgs/{org_id}/nacportals/{nacportal_id}/saml_metadata.xml` · sensitive read

Download Org Nac Portal Saml Metadata. Required inputs include `path.org_id`, `path.nacportal_id`. Review permissions and returned data. Review 1 response flags.

## downloadOrgSamlMetadata

`GET /api/v1/orgs/{org_id}/ssos/{sso_id}/metadata.xml` · sensitive read

Download Org Saml Metadata. Required inputs include `path.org_id`, `path.sso_id`. Review permissions and returned data. Review 1 response flags.

## downloadSiteRfdiagRecording

`GET /api/v1/sites/{site_id}/rfdiags/{rfdiag_id}/download` · sensitive read

Download Site Rfdiag Recording. Required inputs include `path.site_id`, `path.rfdiag_id`. Review permissions and returned data. Review 1 response flags.

## enableOrgE911Report

`POST /api/v1/orgs/{org_id}/exports/e911_report` · change requiring review

Enable Org E911 Report. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 4 response flags.

## enableSiteDeviceZigbeeJoin

`POST /api/v1/sites/{site_id}/devices/{device_id}/zigbee_join` · change requiring review

Enable Site Device Zigbee Join. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## exchangeOauthToken

`POST /api/v1/orgs/oauth/token` · unsupported authentication

Exchange Oauth Token. Preview only. Review 5 response flags.

## exportOrgSsrIdTokens

`POST /api/v1/orgs/{org_id}/ssr/export_idtokens` · change requiring review

Export Org Ssr Id Tokens. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 5 response flags.

## exportSiteDevices

`GET /api/v1/sites/{site_id}/devices/export` · sensitive read

Export Site Devices. Required inputs include `path.site_id`. Review permissions and returned data. Review 1 response flags.

## generateSecretFor2faVerification

`GET /api/v1/self/two_factor/token` · external or account effect

Generate Secret For2fa Verification. Confirmation applies to every item. Disable Retry On Fail. Review 3 response flags.

## getAdminRegistrationInfo

`GET /api/v1/register/recaptcha` · sensitive read

Get Admin Registration Info. Review permissions and returned data. Review 1 response flags.

## getApiToken

`GET /api/v1/self/apitokens/{apitoken_id}` · sensitive read

Get Api Token. Required inputs include `path.apitoken_id`. Review permissions and returned data. Review 5 response flags.

## getGatewayDefaultConfig

`GET /api/v1/const/default_gateway_config` · sensitive read

Get Gateway Default Config. Required inputs include `query.model`. Review permissions and returned data. Review 2 response flags.

## getInstallerDeviceVirtualChassis

`GET /api/v1/installer/orgs/{org_id}/devices/{fpc0_mac}/vc` · sensitive read

Get Installer Device Virtual Chassis. Required inputs include `path.org_id`, `path.fpc0_mac`. Review permissions and returned data. Review 16 response flags.

## getMspAdmin

`GET /api/v1/msps/{msp_id}/admins/{admin_id}` · sensitive read

Get Msp Admin. Required inputs include `path.msp_id`, `path.admin_id`. Review permissions and returned data. Review 20 response flags.

## getMspDetails

`GET /api/v1/msps/{msp_id}` · sensitive read

Get Msp Details. Required inputs include `path.msp_id`. Review permissions and returned data. Review 6 response flags.

## getMspInventoryByMac

`GET /api/v1/msps/{msp_id}/inventory/{device_mac}` · sensitive read

Get Msp Inventory By Mac. Required inputs include `path.msp_id`, `path.device_mac`. Review permissions and returned data. Review 4 response flags.

## getMspOrg

`GET /api/v1/msps/{msp_id}/orgs/{org_id}` · sensitive read

Get Msp Org. Required inputs include `path.msp_id`, `path.org_id`. Review permissions and returned data. Review 6 response flags.

## getMspOrgGroup

`GET /api/v1/msps/{msp_id}/orggroups/{orggroup_id}` · sensitive read

Get Msp Org Group. Required inputs include `path.msp_id`, `path.orggroup_id`. Review permissions and returned data. Review 2 response flags.

## getMspSamlMetadata

`GET /api/v1/msps/{msp_id}/ssos/{sso_id}/metadata` · sensitive read

Get Msp Saml Metadata. Required inputs include `path.msp_id`, `path.sso_id`. Review permissions and returned data. Review 6 response flags.

## getMspSle

`GET /api/v1/msps/{msp_id}/insights/{metric}` · sensitive read

Get Msp Sle. Required inputs include `path.msp_id`, `path.metric`. Review permissions and returned data. Review 2 response flags.

## getMspSso

`GET /api/v1/msps/{msp_id}/ssos/{sso_id}` · sensitive read

Get Msp Sso. Required inputs include `path.msp_id`, `path.sso_id`. Review permissions and returned data. Review 32 response flags.

## getOauth2AuthorizationUrlForLogin

`GET /api/v1/login/oauth/{provider}` · sensitive read

Get Oauth2 Authorization Url For Login. Required inputs include `path.provider`. Review permissions and returned data. Review 4 response flags.

## getOauth2UrlForLinking

`GET /api/v1/self/oauth/{provider}` · sensitive read

Get Oauth2 Url For Linking. Required inputs include `path.provider`. Review permissions and returned data. Review 2 response flags.

## getOauthAuthorization

`GET /api/v1/orgs/oauth/authorize` · unsupported authentication

Get Oauth Authorization. Required inputs include `query.client_id`, `query.redirect_uri`, `query.response_type`, `query.state`. Preview only. Review 2 response flags.

## getOrg

`GET /api/v1/orgs/{org_id}` · sensitive read

Get Org. Required inputs include `path.org_id`. Review permissions and returned data. Review 6 response flags.

## getOrg128TRegistrationCommands

`GET /api/v1/orgs/{org_id}/128routers/register_cmd` · external or account effect · **Deprecated**

Get Org128 T Registration Commands. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 3 response flags.

## getOrgAAMWProfile

`GET /api/v1/orgs/{org_id}/aamwprofiles/{aamwprofile_id}` · sensitive read

Get Org AAMW Profile. Required inputs include `path.org_id`, `path.aamwprofile_id`. Review permissions and returned data. Review 3 response flags.

## getOrgAlarmTemplate

`GET /api/v1/orgs/{org_id}/alarmtemplates/{alarmtemplate_id}` · sensitive read

Get Org Alarm Template. Required inputs include `path.org_id`, `path.alarmtemplate_id`. Review permissions and returned data. Review 2 response flags.

## getOrgAntivirusProfile

`GET /api/v1/orgs/{org_id}/avprofiles/{avprofile_id}` · sensitive read

Get Org Antivirus Profile. Required inputs include `path.org_id`, `path.avprofile_id`. Review permissions and returned data. Review 2 response flags.

## getOrgAoscxRegisterCmd

`GET /api/v1/orgs/{org_id}/aoscx/register_cmd` · external or account effect

Get Org Aoscx Register Cmd. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 3 response flags.

## getOrgApiToken

`GET /api/v1/orgs/{org_id}/apitokens/{apitoken_id}` · sensitive read

Get Org Api Token. Required inputs include `path.org_id`, `path.apitoken_id`. Review permissions and returned data. Review 7 response flags.

## getOrgApplicationList

`GET /api/v1/orgs/{org_id}/wxtags/apps` · sensitive read

Get Org Application List. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## getOrgAptemplate

`GET /api/v1/orgs/{org_id}/aptemplates/{aptemplate_id}` · sensitive read

Get Org Aptemplate. Required inputs include `path.org_id`, `path.aptemplate_id`. Review permissions and returned data. Review 26 response flags.

## getOrgAsset

`GET /api/v1/orgs/{org_id}/assets/{asset_id}` · sensitive read

Get Org Asset. Required inputs include `path.org_id`, `path.asset_id`. Review permissions and returned data. Review 4 response flags.

## getOrgAssetFilter

`GET /api/v1/orgs/{org_id}/assetfilters/{assetfilter_id}` · sensitive read

Get Org Asset Filter. Required inputs include `path.org_id`, `path.assetfilter_id`. Review permissions and returned data. Review 6 response flags.

## getOrgAsyncClaimStatus

`GET /api/v1/orgs/{org_id}/claims/{claim_id}` · sensitive read

Get Org Async Claim Status. Required inputs include `path.org_id`, `path.claim_id`. Review permissions and returned data. Review 2 response flags.

## getOrgCapturingStatus

`GET /api/v1/orgs/{org_id}/pcaps/capture` · sensitive read

Get Org Capturing Status. Required inputs include `path.org_id`. Review permissions and returned data. Review 10 response flags.

## getOrgCrlFile

`GET /api/v1/orgs/{org_id}/crl` · sensitive read

Get Org Crl File. Required inputs include `path.org_id`. Review permissions and returned data. Review 1 response flags.

## getOrgCurrentMatchingClientsOfAWxTag

`GET /api/v1/orgs/{org_id}/wxtags/{wxtag_id}/clients` · sensitive read

Get Org Current Matching Clients Of A Wx Tag. Required inputs include `path.org_id`, `path.wxtag_id`. Review permissions and returned data. Review 2 response flags.

## getOrgDeviceProfile

`GET /api/v1/orgs/{org_id}/deviceprofiles/{deviceprofile_id}` · sensitive read

Get Org Device Profile. Required inputs include `path.org_id`, `path.deviceprofile_id`. Review permissions and returned data. Review 336 response flags.

## getOrgDeviceUpgrade

`GET /api/v1/orgs/{org_id}/devices/upgrade/{upgrade_id}` · scoped read

Get Org Device Upgrade. Required inputs include `path.org_id`, `path.upgrade_id`. Review permissions and returned data.

## getOrgE911Report

`GET /api/v1/orgs/{org_id}/exports/e911_report` · sensitive read

Get Org E911 Report. Required inputs include `path.org_id`. Review permissions and returned data. Review 4 response flags.

## getOrgEdgeconnectRegisterCmd

`GET /api/v1/orgs/{org_id}/edgeconnect/register_cmd` · external or account effect

Get Org Edgeconnect Register Cmd. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 3 response flags.

## getOrgEvpnTopology

`GET /api/v1/orgs/{org_id}/evpn_topologies/{evpn_topology_id}` · sensitive read

Get Org Evpn Topology. Required inputs include `path.org_id`, `path.evpn_topology_id`. Review permissions and returned data. Review 50 response flags.

## getOrgGatewayTemplate

`GET /api/v1/orgs/{org_id}/gatewaytemplates/{gatewaytemplate_id}` · sensitive read

Get Org Gateway Template. Required inputs include `path.org_id`, `path.gatewaytemplate_id`. Review permissions and returned data. Review 206 response flags.

## getOrgGuestAuthorization

`GET /api/v1/orgs/{org_id}/guests/{guest_mac}` · sensitive read

Get Org Guest Authorization. Required inputs include `path.org_id`, `path.guest_mac`. Review permissions and returned data. Review 14 response flags.

## getOrgIdpProfile

`GET /api/v1/orgs/{org_id}/idpprofiles/{idpprofile_id}` · sensitive read

Get Org Idp Profile. Required inputs include `path.org_id`, `path.idpprofile_id`. Review permissions and returned data. Review 6 response flags.

## getOrgInventory

`GET /api/v1/orgs/{org_id}/inventory` · sensitive read

Get Org Inventory. Required inputs include `path.org_id`. Review permissions and returned data. Review 16 response flags.

## getOrgJseInfo

`GET /api/v1/orgs/{org_id}/setting/jse/info` · sensitive read

Get Org Jse Info. Required inputs include `path.org_id`. Review permissions and returned data. Review 4 response flags.

## getOrgJseIntegration

`GET /api/v1/orgs/{org_id}/setting/jse/setup` · sensitive read

Get Org Jse Integration. Required inputs include `path.org_id`. Review permissions and returned data. Review 4 response flags.

## getOrgJuniperDevicesCommand

`GET /api/v1/orgs/{org_id}/ocdevices/outbound_ssh_cmd` · external or account effect

Get Org Juniper Devices Command. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 1 response flags.

## GetOrgLicenseAsyncClaimStatus

`GET /api/v1/orgs/{org_id}/claim/status` · sensitive read

Get Org License Async Claim Status. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## getOrgLicensesBySite

`GET /api/v1/orgs/{org_id}/licenses/usages` · scoped read

Get Org Licenses By Site. Required inputs include `path.org_id`. Review permissions and returned data.

## getOrgLicensesSummary

`GET /api/v1/orgs/{org_id}/licenses` · scoped read

Get Org Licenses Summary. Required inputs include `path.org_id`. Review permissions and returned data.

## getOrgMarvisClientInsights

`GET /api/v1/orgs/{org_id}/insights/marvisclient/{marvisclient_id}/marvisclient-metrics` · scoped read

Get Org Marvis Client Insights. Required inputs include `path.org_id`, `path.marvisclient_id`. Review permissions and returned data.

## getOrgMarvisClientInvite

`GET /api/v1/orgs/{org_id}/marvisinvites/{marvisinvite_id}` · sensitive read

Get Org Marvis Client Invite. Required inputs include `path.org_id`, `path.marvisinvite_id`. Review permissions and returned data. Review 6 response flags.

## getOrgMistScep

`GET /api/v1/orgs/{org_id}/setting/mist_scep` · sensitive read

Get Org Mist Scep. Required inputs include `path.org_id`. Review permissions and returned data. Review 8 response flags.

## getOrgMxEdge

`GET /api/v1/orgs/{org_id}/mxedges/{mxedge_id}` · sensitive read

Get Org Mx Edge. Required inputs include `path.org_id`, `path.mxedge_id`. Review permissions and returned data. Review 38 response flags.

## getOrgMxEdgeCluster

`GET /api/v1/orgs/{org_id}/mxclusters/{mxcluster_id}` · sensitive read

Get Org Mx Edge Cluster. Required inputs include `path.org_id`, `path.mxcluster_id`. Review permissions and returned data. Review 26 response flags.

## getOrgMxEdgeStats

`GET /api/v1/orgs/{org_id}/stats/mxedges/{mxedge_id}` · sensitive read

Get Org Mx Edge Stats. Required inputs include `path.org_id`, `path.mxedge_id`. Review permissions and returned data. Review 44 response flags.

## getOrgMxEdgeUpgrade

`GET /api/v1/orgs/{org_id}/mxedges/upgrade/{upgrade_id}` · sensitive read

Get Org Mx Edge Upgrade. Required inputs include `path.org_id`, `path.upgrade_id`. Review permissions and returned data. Review 2 response flags.

## getOrgMxEdgeUpgradeInfo

`GET /api/v1/orgs/{org_id}/mxedges/versions` · scoped read

Get Org Mx Edge Upgrade Info. Required inputs include `path.org_id`. Review permissions and returned data.

## getOrgMxEdgeVmParams

`GET /api/v1/orgs/{org_id}/mxedges/{mxedge_id}/vm_params` · sensitive read

Get Org Mx Edge Vm Params. Required inputs include `path.org_id`, `path.mxedge_id`. Review permissions and returned data. Review 2 response flags.

## getOrgMxTunnel

`GET /api/v1/orgs/{org_id}/mxtunnels/{mxtunnel_id}` · sensitive read

Get Org Mx Tunnel. Required inputs include `path.org_id`, `path.mxtunnel_id`. Review permissions and returned data. Review 2 response flags.

## getOrgNacCrl

`GET /api/v1/orgs/{org_id}/setting/mist_nac_crls` · sensitive read

Get Org Nac Crl. Required inputs include `path.org_id`. Review permissions and returned data. Review 4 response flags.

## getOrgNacPortal

`GET /api/v1/orgs/{org_id}/nacportals/{nacportal_id}` · sensitive read

Get Org Nac Portal. Required inputs include `path.org_id`, `path.nacportal_id`. Review permissions and returned data. Review 28 response flags.

## getOrgNacPortalSamlMetadata

`GET /api/v1/orgs/{org_id}/nacportals/{nacportal_id}/saml_metadata` · sensitive read

Get Org Nac Portal Saml Metadata. Required inputs include `path.org_id`, `path.nacportal_id`. Review permissions and returned data. Review 6 response flags.

## getOrgNacRule

`GET /api/v1/orgs/{org_id}/nacrules/{nacrule_id}` · sensitive read

Get Org Nac Rule. Required inputs include `path.org_id`, `path.nacrule_id`. Review permissions and returned data. Review 2 response flags.

## getOrgNacTag

`GET /api/v1/orgs/{org_id}/nactags/{nactag_id}` · sensitive read

Get Org Nac Tag. Required inputs include `path.org_id`, `path.nactag_id`. Review permissions and returned data. Review 2 response flags.

## getOrgNetwork

`GET /api/v1/orgs/{org_id}/networks/{network_id}` · sensitive read

Get Org Network. Required inputs include `path.org_id`, `path.network_id`. Review permissions and returned data. Review 26 response flags.

## getOrgNetworkTemplate

`GET /api/v1/orgs/{org_id}/networktemplates/{networktemplate_id}` · sensitive read

Get Org Network Template. Required inputs include `path.org_id`, `path.networktemplate_id`. Review permissions and returned data. Review 70 response flags.

## getOrgOauthAppLinkedStatus

`GET /api/v1/orgs/{org_id}/setting/{app_name}/link_accounts` · sensitive read

Get Org Oauth App Linked Status. Required inputs include `path.org_id`, `path.app_name`, `query.forward`. Review permissions and returned data. Review 31 response flags.

## getOrgOtherDevice

`GET /api/v1/orgs/{org_id}/otherdevices/{device_mac}` · sensitive read

Get Org Other Device. Required inputs include `path.org_id`, `path.device_mac`. Review permissions and returned data. Review 8 response flags.

## getOrgOtherDeviceStats

`GET /api/v1/orgs/{org_id}/stats/otherdevices/{device_mac}` · sensitive read

Get Org Other Device Stats. Required inputs include `path.org_id`, `path.device_mac`. Review permissions and returned data. Review 18 response flags.

## getOrgPsk

`GET /api/v1/orgs/{org_id}/psks/{psk_id}` · sensitive read

Get Org Psk. Required inputs include `path.org_id`, `path.psk_id`. Review permissions and returned data. Review 15 response flags.

## getOrgPskPortal

`GET /api/v1/orgs/{org_id}/pskportals/{pskportal_id}` · sensitive read

Get Org Psk Portal. Required inputs include `path.org_id`, `path.pskportal_id`. Review permissions and returned data. Review 19 response flags.

## getOrgRfTemplate

`GET /api/v1/orgs/{org_id}/rftemplates/{rftemplate_id}` · sensitive read

Get Org Rf Template. Required inputs include `path.org_id`, `path.rftemplate_id`. Review permissions and returned data. Review 2 response flags.

## getOrgSamlMetadata

`GET /api/v1/orgs/{org_id}/ssos/{sso_id}/metadata` · sensitive read

Get Org Saml Metadata. Required inputs include `path.org_id`, `path.sso_id`. Review permissions and returned data. Review 6 response flags.

## getOrgSecIntelProfile

`GET /api/v1/orgs/{org_id}/secintelprofiles/{secintelprofile_id}` · sensitive read

Get Org Sec Intel Profile. Required inputs include `path.org_id`, `path.secintelprofile_id`. Review permissions and returned data. Review 2 response flags.

## getOrgSecPolicy

`GET /api/v1/orgs/{org_id}/secpolicies/{secpolicy_id}` · sensitive read

Get Org Sec Policy. Required inputs include `path.org_id`, `path.secpolicy_id`. Review permissions and returned data. Review 108 response flags.

## getOrgSecurityZone

`GET /api/v1/orgs/{org_id}/securityzones/{securityzone_id}` · sensitive read

Get Org Security Zone. Required inputs include `path.org_id`, `path.securityzone_id`. Review permissions and returned data. Review 2 response flags.

## getOrgService

`GET /api/v1/orgs/{org_id}/services/{service_id}` · sensitive read

Get Org Service. Required inputs include `path.org_id`, `path.service_id`. Review permissions and returned data. Review 2 response flags.

## getOrgServicePolicy

`GET /api/v1/orgs/{org_id}/servicepolicies/{servicepolicy_id}` · sensitive read

Get Org Service Policy. Required inputs include `path.org_id`, `path.servicepolicy_id`. Review permissions and returned data. Review 4 response flags.

## getOrgSettings

`GET /api/v1/orgs/{org_id}/setting` · sensitive read

Get Org Settings. Required inputs include `path.org_id`. Review permissions and returned data. Review 66 response flags.

## getOrgSiteGroup

`GET /api/v1/orgs/{org_id}/sitegroups/{sitegroup_id}` · sensitive read

Get Org Site Group. Required inputs include `path.org_id`, `path.sitegroup_id`. Review permissions and returned data. Review 2 response flags.

## getOrgSitesSle

`GET /api/v1/orgs/{org_id}/insights/sites-sle` · scoped read

Get Org Sites Sle. Required inputs include `path.org_id`. Review permissions and returned data.

## getOrgSiteTemplate

`GET /api/v1/orgs/{org_id}/sitetemplates/{sitetemplate_id}` · sensitive read

Get Org Site Template. Required inputs include `path.org_id`, `path.sitetemplate_id`. Review permissions and returned data. Review 2 response flags.

## getOrgSkyAtpIntegration

`GET /api/v1/orgs/{org_id}/setting/skyatp/setup` · sensitive read

Get Org Sky Atp Integration. Required inputs include `path.org_id`. Review permissions and returned data. Review 4 response flags.

## getOrgSle

`GET /api/v1/orgs/{org_id}/insights/{metric}` · sensitive read

Get Org Sle. Required inputs include `path.org_id`, `path.metric`. Review permissions and returned data. Review 2 response flags.

## getOrgSslProxyCert

`GET /api/v1/orgs/{org_id}/ssl_proxy_cert` · sensitive read

Get Org Ssl Proxy Cert. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## getOrgSso

`GET /api/v1/orgs/{org_id}/ssos/{sso_id}` · sensitive read

Get Org Sso. Required inputs include `path.org_id`, `path.sso_id`. Review permissions and returned data. Review 32 response flags.

## getOrgSsoRole

`GET /api/v1/orgs/{org_id}/ssoroles/{ssorole_id}` · sensitive read

Get Org Sso Role. Required inputs include `path.org_id`, `path.ssorole_id`. Review permissions and returned data. Review 2 response flags.

## getOrgSsrRegistrationCommands

`GET /api/v1/orgs/{org_id}/ssr/register_cmd` · external or account effect

Get Org Ssr Registration Commands. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 3 response flags.

## getOrgSsrUpgrade

`GET /api/v1/orgs/{org_id}/ssr/upgrade/{upgrade_id}/cancel` · sensitive read

Get Org Ssr Upgrade. Required inputs include `path.org_id`, `path.upgrade_id`. Review permissions and returned data. Review 2 response flags.

## getOrgStats

`GET /api/v1/orgs/{org_id}/stats` · sensitive read

Get Org Stats. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## getOrgTemplate

`GET /api/v1/orgs/{org_id}/templates/{template_id}` · sensitive read

Get Org Template. Required inputs include `path.org_id`, `path.template_id`. Review permissions and returned data. Review 2 response flags.

## getOrgTicket

`GET /api/v1/orgs/{org_id}/tickets/{ticket_id}` · sensitive read

Get Org Ticket. Required inputs include `path.org_id`, `path.ticket_id`. Review permissions and returned data. Review 10 response flags.

## GetOrgTicketAttachment

`GET /api/v1/orgs/{org_id}/tickets/{ticket_id}/attachments/{attachment_id}` · sensitive read

Get Org Ticket Attachment. Required inputs include `path.org_id`, `path.ticket_id`, `path.attachment_id`. Review permissions and returned data. Review 2 response flags.

## getOrgUiSetting

`GET /api/v1/orgs/{org_id}/uisettings/{uisetting_id}` · sensitive read

Get Org Ui Setting. Required inputs include `path.org_id`, `path.uisetting_id`. Review permissions and returned data. Review 4 response flags.

## getOrgUserMac

`GET /api/v1/orgs/{org_id}/usermacs/{usermac_id}` · sensitive read

Get Org User Mac. Required inputs include `path.org_id`, `path.usermac_id`. Review permissions and returned data. Review 6 response flags.

## getOrgVpn

`GET /api/v1/orgs/{org_id}/vpns/{vpn_id}` · sensitive read

Get Org Vpn. Required inputs include `path.org_id`, `path.vpn_id`. Review permissions and returned data. Review 4 response flags.

## getOrgWebhook

`GET /api/v1/orgs/{org_id}/webhooks/{webhook_id}` · sensitive read

Get Org Webhook. Required inputs include `path.org_id`, `path.webhook_id`. Review permissions and returned data. Review 22 response flags.

## getOrgWLAN

`GET /api/v1/orgs/{org_id}/wlans/{wlan_id}` · sensitive read

Get Org WLAN. Required inputs include `path.org_id`, `path.wlan_id`. Review permissions and returned data. Review 106 response flags.

## getOrgWxRule

`GET /api/v1/orgs/{org_id}/wxrules/{wxrule_id}` · scoped read

Get Org Wx Rule. Required inputs include `path.org_id`, `path.wxrule_id`. Review permissions and returned data.

## getOrgWxTag

`GET /api/v1/orgs/{org_id}/wxtags/{wxtag_id}` · sensitive read

Get Org Wx Tag. Required inputs include `path.org_id`, `path.wxtag_id`. Review permissions and returned data. Review 6 response flags.

## getOrgWxTunnel

`GET /api/v1/orgs/{org_id}/wxtunnels/{wxtunnel_id}` · sensitive read

Get Org Wx Tunnel. Required inputs include `path.org_id`, `path.wxtunnel_id`. Review permissions and returned data. Review 10 response flags.

## getOrgZonePolicy

`GET /api/v1/orgs/{org_id}/zonepolicies/{zonepolicy_id}` · sensitive read

Get Org Zone Policy. Required inputs include `path.org_id`, `path.zonepolicy_id`. Review permissions and returned data. Review 2 response flags.

## getOrgZscalerIntegration

`GET /api/v1/orgs/{org_id}/setting/zscaler/setup` · sensitive read

Get Org Zscaler Integration. Required inputs include `path.org_id`. Review permissions and returned data. Review 6 response flags.

## getSdkInvite

`GET /api/v1/orgs/{org_id}/sdkinvites/{sdkinvite_id}` · sensitive read

Get Sdk Invite. Required inputs include `path.org_id`, `path.sdkinvite_id`. Review permissions and returned data. Review 2 response flags.

## getSdkInviteQrCode

`GET /api/v1/orgs/{org_id}/sdkinvites/{sdkinvite_id}/qrcode` · sensitive read

Get Sdk Invite Qr Code. Required inputs include `path.org_id`, `path.sdkinvite_id`. Review permissions and returned data. Review 1 response flags.

## getSdkTemplate

`GET /api/v1/orgs/{org_id}/sdktemplates/{sdktemplate_id}` · sensitive read

Get Sdk Template. Required inputs include `path.org_id`, `path.sdktemplate_id`. Review permissions and returned data. Review 2 response flags.

## getSelf

`GET /api/v1/self` · sensitive read

Get Self. Review permissions and returned data. Review 20 response flags.

## getSelfApiUsage

`GET /api/v1/self/usage` · scoped read

Get Self Api Usage. Review permissions and returned data.

## getSelfLoginFailures

`GET /api/v1/self/login_failures` · sensitive read

Get Self Login Failures. Review permissions and returned data. Review 2 response flags.

## getSiteAllClientsStatsByDevice

`GET /api/v1/sites/{site_id}/stats/devices/{device_id}/clients` · sensitive read

Get Site All Clients Stats By Device. Required inputs include `path.site_id`, `path.device_id`. Review permissions and returned data. Review 17 response flags.

## getSiteAnomalyEventsForClient

`GET /api/v1/sites/{site_id}/anomaly/client/{client_mac}/{metric}` · scoped read

Get Site Anomaly Events For Client. Required inputs include `path.site_id`, `path.client_mac`, `path.metric`. Review permissions and returned data.

## getSiteAnomalyEventsForDevice

`GET /api/v1/sites/{site_id}/anomaly/device/{device_mac}/{metric}` · scoped read

Get Site Anomaly Events For Device. Required inputs include `path.site_id`, `path.metric`, `path.device_mac`. Review permissions and returned data.

## getSiteApAutoOrientation

`GET /api/v1/sites/{site_id}/maps/{map_id}/auto_orient` · scoped read

Get Site Ap Auto Orientation. Required inputs include `path.map_id`, `path.site_id`. Review permissions and returned data.

## getSiteApAutoPlacement

`GET /api/v1/sites/{site_id}/maps/{map_id}/auto_placement` · scoped read

Get Site Ap Auto Placement. Required inputs include `path.site_id`, `path.map_id`. Review permissions and returned data.

## getSiteApplicationList

`GET /api/v1/sites/{site_id}/wxtags/apps` · sensitive read

Get Site Application List. Required inputs include `path.site_id`. Review permissions and returned data. Review 2 response flags.

## getSiteAsset

`GET /api/v1/sites/{site_id}/assets/{asset_id}` · sensitive read

Get Site Asset. Required inputs include `path.site_id`, `path.asset_id`. Review permissions and returned data. Review 4 response flags.

## getSiteAssetFilter

`GET /api/v1/sites/{site_id}/assetfilters/{assetfilter_id}` · sensitive read

Get Site Asset Filter. Required inputs include `path.site_id`, `path.assetfilter_id`. Review permissions and returned data. Review 6 response flags.

## getSiteAssetsOfInterest

`GET /api/v1/sites/{site_id}/stats/filtered_assets` · sensitive read

Get Site Assets Of Interest. Required inputs include `path.site_id`. Review permissions and returned data. Review 8 response flags.

## getSiteAssetStats

`GET /api/v1/sites/{site_id}/stats/assets/{asset_id}` · sensitive read

Get Site Asset Stats. Required inputs include `path.site_id`, `path.asset_id`. Review permissions and returned data. Review 12 response flags.

## getSiteAutoMapAssignmentStatus

`GET /api/v1/sites/{site_id}/auto_map_assignment` · scoped read

Get Site Auto Map Assignment Status. Required inputs include `path.site_id`. Review permissions and returned data.

## getSiteBeacon

`GET /api/v1/sites/{site_id}/beacons/{beacon_id}` · sensitive read

Get Site Beacon. Required inputs include `path.site_id`, `path.beacon_id`. Review permissions and returned data. Review 10 response flags.

## getSiteBeamCoverageOverview

`GET /api/v1/sites/{site_id}/location/coverage` · scoped read

Get Site Beam Coverage Overview. Required inputs include `path.site_id`. Review permissions and returned data.

## getSiteCallsSummary

`GET /api/v1/sites/{site_id}/stats/calls/summary` · scoped read

Get Site Calls Summary. Required inputs include `path.site_id`. Review permissions and returned data.

## getSiteCapturingStatus

`GET /api/v1/sites/{site_id}/pcaps/capture` · sensitive read

Get Site Capturing Status. Required inputs include `path.site_id`. Review permissions and returned data. Review 10 response flags.

## getSiteChannelScores

`GET /api/v1/sites/{site_id}/rrm/channel_scores/band/{band}` · scoped read

Get Site Channel Scores. Required inputs include `path.site_id`, `path.band`. Review permissions and returned data.

## getSiteCurrentChannelPlanning

`GET /api/v1/sites/{site_id}/rrm/current` · sensitive read

Get Site Current Channel Planning. Required inputs include `path.site_id`. Review permissions and returned data. Review 4 response flags.

## getSiteCurrentRrmConsiderations

`GET /api/v1/sites/{site_id}/rrm/current/devices/{device_id}/band/{band}` · sensitive read

Get Site Current Rrm Considerations. Required inputs include `path.site_id`, `path.device_id`, `path.band`. Review permissions and returned data. Review 2 response flags.

## getSiteDefaultPlfForModels

`GET /api/v1/sites/{site_id}/location/ml/defaults` · sensitive read

Get Site Default Plf For Models. Required inputs include `path.site_id`. Review permissions and returned data. Review 2 response flags.

## getSiteDevice

`GET /api/v1/sites/{site_id}/devices/{device_id}` · sensitive read

Get Site Device. Required inputs include `path.site_id`, `path.device_id`. Review permissions and returned data. Review 358 response flags.

## getSiteDeviceConfigCmd

`GET /api/v1/sites/{site_id}/devices/{device_id}/config_cmd` · scoped read

Get Site Device Config Cmd. Required inputs include `path.site_id`, `path.device_id`. Review permissions and returned data.

## getSiteDeviceDerivedConfig

`GET /api/v1/sites/{site_id}/devices/{device_id}/derived` · sensitive read

Get Site Device Derived Config. Required inputs include `path.site_id`, `path.device_id`. Review permissions and returned data. Review 2 response flags.

## GetSiteDeviceHaClusterNode

`GET /api/v1/sites/{site_id}/devices/{device_id}/ha` · external or account effect

Get Site Device Ha Cluster Node. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## getSiteDeviceIotPort

`GET /api/v1/sites/{site_id}/devices/{device_id}/iot` · scoped read

Get Site Device Iot Port. Required inputs include `path.site_id`, `path.device_id`. Review permissions and returned data.

## getSiteDeviceStats

`GET /api/v1/sites/{site_id}/stats/devices/{device_id}` · sensitive read

Get Site Device Stats. Required inputs include `path.site_id`, `path.device_id`. Review permissions and returned data. Review 160 response flags.

## getSiteDeviceSyntheticTest

`GET /api/v1/sites/{site_id}/devices/{device_id}/synthetic_test` · sensitive read

Get Site Device Synthetic Test. Required inputs include `path.site_id`, `path.device_id`. Review permissions and returned data. Review 2 response flags.

## getSiteDeviceUpgrade

`GET /api/v1/sites/{site_id}/devices/upgrade/{upgrade_id}` · scoped read

Get Site Device Upgrade. Required inputs include `path.site_id`, `path.upgrade_id`. Review permissions and returned data.

## getSiteDeviceVirtualChassis

`GET /api/v1/sites/{site_id}/devices/{device_id}/vc` · sensitive read

Get Site Device Virtual Chassis. Required inputs include `path.site_id`, `path.device_id`. Review permissions and returned data. Review 16 response flags.

## getSiteDeviceZtpPassword

`POST /api/v1/sites/{site_id}/devices/{device_id}/request_ztp_password` · change requiring review

Get Site Device Ztp Password. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## getSiteDiscoveredAssetByMap

`GET /api/v1/sites/{site_id}/stats/maps/{map_id}/discovered_assets` · sensitive read

Get Site Discovered Asset By Map. Required inputs include `path.site_id`, `path.map_id`. Review permissions and returned data. Review 6 response flags.

## getSiteEventsForClient

`GET /api/v1/sites/{site_id}/clients/{client_mac}/events` · sensitive read

Get Site Events For Client. Required inputs include `path.site_id`, `path.client_mac`. Review permissions and returned data. Review 4 response flags.

## getSiteEvpnTopology

`GET /api/v1/sites/{site_id}/evpn_topologies/{evpn_topology_id}` · sensitive read

Get Site Evpn Topology. Required inputs include `path.site_id`, `path.evpn_topology_id`. Review permissions and returned data. Review 50 response flags.

## getSiteFlowCaptureStatus

`GET /api/v1/sites/{site_id}/flow_capture` · sensitive read

Get Site Flow Capture Status. Required inputs include `path.site_id`. Review permissions and returned data. Review 6 response flags.

## getSiteGatewayMetrics

`GET /api/v1/sites/{site_id}/stats/gateways/metrics` · scoped read

Get Site Gateway Metrics. Required inputs include `path.site_id`. Review permissions and returned data.

## getSiteGuestAuthorization

`GET /api/v1/sites/{site_id}/guests/{guest_mac}` · sensitive read

Get Site Guest Authorization. Required inputs include `path.site_id`, `path.guest_mac`. Review permissions and returned data. Review 14 response flags.

## getSiteInfo

`GET /api/v1/sites/{site_id}` · sensitive read

Get Site Info. Required inputs include `path.site_id`. Review permissions and returned data. Review 8 response flags.

## getSiteInsightCallMetrics

`GET /api/v1/sites/{site_id}/insights/call-metrics` · scoped read

Get Site Insight Call Metrics. Required inputs include `path.site_id`. Review permissions and returned data.

## getSiteInsightMetrics

`GET /api/v1/sites/{site_id}/insights` · sensitive read

Get Site Insight Metrics. Required inputs include `path.site_id`, `query.metrics`. Review permissions and returned data. Review 2 response flags.

## getSiteInsightMetricsForAP

`GET /api/v1/sites/{site_id}/insights/ap/{device_id}/stats` · scoped read

Get Site Insight Metrics For AP. Required inputs include `path.site_id`, `path.device_id`, `query.metrics`. Review permissions and returned data.

## getSiteInsightMetricsForClient

`GET /api/v1/sites/{site_id}/insights/client/{client_mac}` · sensitive read

Get Site Insight Metrics For Client. Required inputs include `path.site_id`, `path.client_mac`, `query.metrics`. Review permissions and returned data. Review 2 response flags.

## getSiteInsightMetricsForDevice

`GET /api/v1/sites/{site_id}/insights/device/{device_mac}/{metric}` · scoped read

Get Site Insight Metrics For Device. Required inputs include `path.site_id`, `path.metric`, `path.device_mac`. Review permissions and returned data.

## getSiteInsightMetricsForGateway

`GET /api/v1/sites/{site_id}/insights/gateway/{device_id}/stats` · scoped read

Get Site Insight Metrics For Gateway. Required inputs include `path.site_id`, `path.device_id`, `query.metrics`. Review permissions and returned data.

## getSiteInsightMetricsForMxEdge

`GET /api/v1/sites/{site_id}/insights/mxedge/{device_mac}/{metric}` · scoped read

Get Site Insight Metrics For Mx Edge. Required inputs include `path.site_id`, `path.metric`, `path.device_mac`. Review permissions and returned data.

## getSiteInsightMetricsForSite

`GET /api/v1/sites/{site_id}/insights/site/{site_id}/stats` · sensitive read

Get Site Insight Metrics For Site. Required inputs include `path.site_id`, `query.metrics`. Review permissions and returned data. Review 2 response flags.

## getSiteInsightMetricsForSwitch

`GET /api/v1/sites/{site_id}/insights/switch/{device_mac}/{metric}` · scoped read

Get Site Insight Metrics For Switch. Required inputs include `path.site_id`, `path.metric`, `path.device_mac`. Review permissions and returned data.

## getSiteJseInfo

`GET /api/v1/sites/{site_id}/setting/jse/info` · sensitive read

Get Site Jse Info. Required inputs include `path.site_id`. Review permissions and returned data. Review 4 response flags.

## getSiteLicenseUsage

`GET /api/v1/sites/{site_id}/licenses/usages` · scoped read

Get Site License Usage. Required inputs include `path.site_id`. Review permissions and returned data.

## getSiteMachineLearningCurrentStat

`GET /api/v1/sites/{site_id}/location/ml/current` · sensitive read

Get Site Machine Learning Current Stat. Required inputs include `path.site_id`. Review permissions and returned data. Review 2 response flags.

## getSiteMap

`GET /api/v1/sites/{site_id}/maps/{map_id}` · sensitive read

Get Site Map. Required inputs include `path.site_id`, `path.map_id`. Review permissions and returned data. Review 38 response flags.

## getSiteMapAutoZoneStatus

`GET /api/v1/sites/{site_id}/maps/{map_id}/auto_zones` · sensitive read

Get Site Map Auto Zone Status. Required inputs include `path.map_id`, `path.site_id`. Review permissions and returned data. Review 6 response flags.

## getSiteMapStack

`GET /api/v1/sites/{site_id}/mapstacks/{mapstack_id}` · sensitive read

Get Site Map Stack. Required inputs include `path.site_id`, `path.mapstack_id`. Review permissions and returned data. Review 2 response flags.

## getSiteMxEdge

`GET /api/v1/sites/{site_id}/mxedges/{mxedge_id}` · scoped read

Get Site Mx Edge. Required inputs include `path.site_id`, `path.mxedge_id`. Review permissions and returned data.

## getSiteMxEdgeStats

`GET /api/v1/sites/{site_id}/stats/mxedges/{mxedge_id}` · sensitive read

Get Site Mx Edge Stats. Required inputs include `path.site_id`, `path.mxedge_id`. Review permissions and returned data. Review 44 response flags.

## getSiteMxEdgeUpgrade

`GET /api/v1/sites/{site_id}/mxedges/upgrade/{upgrade_id}` · sensitive read

Get Site Mx Edge Upgrade. Required inputs include `path.site_id`, `path.upgrade_id`. Review permissions and returned data. Review 2 response flags.

## getSitePsk

`GET /api/v1/sites/{site_id}/psks/{psk_id}` · sensitive read

Get Site Psk. Required inputs include `path.site_id`, `path.psk_id`. Review permissions and returned data. Review 15 response flags.

## getSiteRfdiagRecording

`GET /api/v1/sites/{site_id}/rfdiags/{rfdiag_id}` · sensitive read

Get Site Rfdiag Recording. Required inputs include `path.site_id`, `path.rfdiag_id`. Review permissions and returned data. Review 12 response flags.

## getSiteRogueAP

`GET /api/v1/sites/{site_id}/rogues/{rogue_bssid}` · scoped read

Get Site Rogue AP. Required inputs include `path.site_id`, `path.rogue_bssid`. Review permissions and returned data.

## getSiteRssiZone

`GET /api/v1/sites/{site_id}/rssizones/{rssizone_id}` · sensitive read

Get Site Rssi Zone. Required inputs include `path.site_id`, `path.rssizone_id`. Review permissions and returned data. Review 2 response flags.

## getSiteRssiZoneStats

`GET /api/v1/sites/{site_id}/stats/rssizones/{zone_id}` · sensitive read

Get Site Rssi Zone Stats. Required inputs include `path.site_id`, `path.zone_id`. Review permissions and returned data. Review 2 response flags.

## getSiteRunningSpectrumAnalysis

`GET /api/v1/sites/{site_id}/analyze_spectrum` · scoped read

Get Site Running Spectrum Analysis. Required inputs include `path.site_id`. Review permissions and returned data.

## getSiteSdkStats

`GET /api/v1/sites/{site_id}/stats/sdkclients/{sdkclient_id}` · sensitive read

Get Site Sdk Stats. Required inputs include `path.site_id`, `path.sdkclient_id`. Review permissions and returned data. Review 4 response flags.

## getSiteSdkStatsByMap

`GET /api/v1/sites/{site_id}/stats/maps/{map_id}/sdkclients` · sensitive read

Get Site Sdk Stats By Map. Required inputs include `path.site_id`, `path.map_id`. Review permissions and returned data. Review 4 response flags.

## getSiteSetting

`GET /api/v1/sites/{site_id}/setting` · sensitive read

Get Site Setting. Required inputs include `path.site_id`. Review permissions and returned data. Review 632 response flags.

## getSiteSettingDerived

`GET /api/v1/sites/{site_id}/setting/derived` · sensitive read

Get Site Setting Derived. Required inputs include `path.site_id`. Review permissions and returned data. Review 660 response flags.

## getSiteSiteRfdiagRecording

`GET /api/v1/sites/{site_id}/rfdiags` · sensitive read

Get Site Site Rfdiag Recording. Required inputs include `path.site_id`. Review permissions and returned data. Review 12 response flags.

## getSiteSleClassifierDetails

`GET /api/v1/sites/{site_id}/sle/{scope}/{scope_id}/metric/{metric}/classifier/{classifier}/summary` · sensitive read · **Deprecated**

Get Site Sle Classifier Details. Required inputs include `path.site_id`, `path.scope`, `path.scope_id`, `path.metric`, `path.classifier`. Review permissions and returned data. Review 4 response flags.

## getSiteSleClassifierSummaryTrend

`GET /api/v1/sites/{site_id}/sle/{scope}/{scope_id}/metric/{metric}/classifier/{classifier}/summary-trend` · sensitive read

Get Site Sle Classifier Summary Trend. Required inputs include `path.site_id`, `path.scope`, `path.scope_id`, `path.metric`, `path.classifier`. Review permissions and returned data. Review 2 response flags.

## getSiteSleHistogram

`GET /api/v1/sites/{site_id}/sle/{scope}/{scope_id}/metric/{metric}/histogram` · scoped read

Get Site Sle Histogram. Required inputs include `path.site_id`, `path.scope`, `path.scope_id`, `path.metric`. Review permissions and returned data.

## getSiteSleImpactSummary

`GET /api/v1/sites/{site_id}/sle/{scope}/{scope_id}/metric/{metric}/impact-summary` · sensitive read

Get Site Sle Impact Summary. Required inputs include `path.site_id`, `path.scope`, `path.scope_id`, `path.metric`. Review permissions and returned data. Review 12 response flags.

## getSiteSleSummary

`GET /api/v1/sites/{site_id}/sle/{scope}/{scope_id}/metric/{metric}/summary` · sensitive read · **Deprecated**

Get Site Sle Summary. Required inputs include `path.site_id`, `path.scope`, `path.scope_id`, `path.metric`. Review permissions and returned data. Review 6 response flags.

## getSiteSleSummaryTrend

`GET /api/v1/sites/{site_id}/sle/{scope}/{scope_id}/metric/{metric}/summary-trend` · sensitive read

Get Site Sle Summary Trend. Required inputs include `path.site_id`, `path.scope`, `path.scope_id`, `path.metric`. Review permissions and returned data. Review 4 response flags.

## getSiteSleThreshold

`GET /api/v1/sites/{site_id}/sle/{scope}/{scope_id}/metric/{metric}/threshold` · scoped read

Get Site Sle Threshold. Required inputs include `path.site_id`, `path.scope`, `path.scope_id`, `path.metric`. Review permissions and returned data.

## getSiteSsrUpgrade

`GET /api/v1/sites/{site_id}/ssr/upgrade/{upgrade_id}` · sensitive read

Get Site Ssr Upgrade. Required inputs include `path.site_id`, `path.upgrade_id`. Review permissions and returned data. Review 2 response flags.

## getSiteStats

`GET /api/v1/sites/{site_id}/stats` · sensitive read

Get Site Stats. Required inputs include `path.site_id`. Review permissions and returned data. Review 4 response flags.

## getSiteSwitchesMetrics

`GET /api/v1/sites/{site_id}/stats/switches/metrics` · scoped read

Get Site Switches Metrics. Required inputs include `path.site_id`. Review permissions and returned data.

## getSiteUiSetting

`GET /api/v1/sites/{site_id}/uisettings/{uisetting_id}` · sensitive read

Get Site Ui Setting. Required inputs include `path.site_id`, `path.uisetting_id`. Review permissions and returned data. Review 8 response flags.

## getSiteVBeacon

`GET /api/v1/sites/{site_id}/vbeacons/{vbeacon_id}` · sensitive read

Get Site V Beacon. Required inputs include `path.site_id`, `path.vbeacon_id`. Review permissions and returned data. Review 10 response flags.

## getSiteWebhook

`GET /api/v1/sites/{site_id}/webhooks/{webhook_id}` · sensitive read

Get Site Webhook. Required inputs include `path.site_id`, `path.webhook_id`. Review permissions and returned data. Review 22 response flags.

## getSiteWirelessClientsStatsByMap

`GET /api/v1/sites/{site_id}/stats/maps/{map_id}/clients` · sensitive read

Get Site Wireless Clients Stats By Map. Required inputs include `path.site_id`, `path.map_id`. Review permissions and returned data. Review 34 response flags.

## getSiteWirelessClientStats

`GET /api/v1/sites/{site_id}/stats/clients/{client_mac}` · sensitive read

Get Site Wireless Client Stats. Required inputs include `path.site_id`, `path.client_mac`. Review permissions and returned data. Review 34 response flags.

## getSiteWlan

`GET /api/v1/sites/{site_id}/wlans/{wlan_id}` · sensitive read

Get Site Wlan. Required inputs include `path.site_id`, `path.wlan_id`. Review permissions and returned data. Review 106 response flags.

## getSiteWxRule

`GET /api/v1/sites/{site_id}/wxrules/{wxrule_id}` · scoped read

Get Site Wx Rule. Required inputs include `path.site_id`, `path.wxrule_id`. Review permissions and returned data.

## getSiteWxRulesUsage

`GET /api/v1/sites/{site_id}/stats/wxrules` · sensitive read

Get Site Wx Rules Usage. Required inputs include `path.site_id`. Review permissions and returned data. Review 4 response flags.

## getSiteWxTag

`GET /api/v1/sites/{site_id}/wxtags/{wxtag_id}` · sensitive read

Get Site Wx Tag. Required inputs include `path.site_id`, `path.wxtag_id`. Review permissions and returned data. Review 6 response flags.

## getSiteWxTunnel

`GET /api/v1/sites/{site_id}/wxtunnels/{wxtunnel_id}` · sensitive read

Get Site Wx Tunnel. Required inputs include `path.site_id`, `path.wxtunnel_id`. Review permissions and returned data. Review 10 response flags.

## getSiteZone

`GET /api/v1/sites/{site_id}/zones/{zone_id}` · sensitive read

Get Site Zone. Required inputs include `path.site_id`, `path.zone_id`. Review permissions and returned data. Review 6 response flags.

## getSiteZoneStats

`GET /api/v1/sites/{site_id}/stats/zones/{zone_id}` · sensitive read

Get Site Zone Stats. Required inputs include `path.site_id`, `path.zone_id`. Review permissions and returned data. Review 2 response flags.

## grantOauthAuthorization

`POST /api/v1/orgs/oauth/authorize` · unsupported authentication

Grant Oauth Authorization. Preview only.

## importInstallerMap

`POST /api/v1/installer/orgs/{org_id}/sites/{site_name}/maps/import` · change requiring review

Import Installer Map. Required inputs include `path.org_id`, `path.site_name`. Confirmation applies to every item. Disable Retry On Fail. Review 4 response flags.

## importOrgAssets

`POST /api/v1/orgs/{org_id}/assets/import` · change requiring review

Import Org Assets. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## importOrgMaps

`POST /api/v1/orgs/{org_id}/maps/import` · change requiring review

Import Org Maps. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 4 response flags.

## importOrgMapToSite

`POST /api/v1/orgs/{org_id}/sites/{site_name}/maps/import` · change requiring review

Import Org Map To Site. Required inputs include `path.org_id`, `path.site_name`. Confirmation applies to every item. Disable Retry On Fail. Review 4 response flags.

## importOrgNacCrl

`POST /api/v1/orgs/{org_id}/setting/mist_nac_crls` · change requiring review

Import Org Nac Crl. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 4 response flags.

## importOrgPsks

`POST /api/v1/orgs/{org_id}/psks/import` · change requiring review

Import Org Psks. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 15 response flags.

## importOrgUserMacs

`POST /api/v1/orgs/{org_id}/usermacs/import` · change requiring review

Import Org User Macs. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## importSiteAssets

`POST /api/v1/sites/{site_id}/assets/import` · change requiring review

Import Site Assets. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## importSiteDevices

`POST /api/v1/sites/{site_id}/devices/import` · change requiring review

Import Site Devices. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail. Review 358 response flags.

## importSiteMaps

`POST /api/v1/sites/{site_id}/maps/import` · change requiring review

Import Site Maps. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail. Review 4 response flags.

## importSitePsks

`POST /api/v1/sites/{site_id}/psks/import` · change requiring review

Import Site Psks. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail. Review 15 response flags.

## importSiteWayfindings

`POST /api/v1/sites/{site_id}/maps/{map_id}/wayfinding/import` · change requiring review

Import Site Wayfindings. Required inputs include `path.site_id`, `path.map_id`. Confirmation applies to every item. Disable Retry On Fail.

## initiateSiteAnalyzeSpectrum

`POST /api/v1/sites/{site_id}/analyze_spectrum` · change requiring review

Initiate Site Analyze Spectrum. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## inviteMspAdmin

`POST /api/v1/msps/{msp_id}/invites` · external or account effect

Invite Msp Admin. Required inputs include `path.msp_id`. Confirmation applies to every item. Disable Retry On Fail. Review 20 response flags.

## inviteOrgAdmin

`POST /api/v1/orgs/{org_id}/invites` · external or account effect

Invite Org Admin. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## kickSiteDeviceZigbeeClients

`POST /api/v1/sites/{site_id}/devices/{device_id}/zigbee_kick` · change requiring review

Kick Site Device Zigbee Clients. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## linkOauth2MistAccount

`POST /api/v1/self/oauth/{provider}` · external or account effect

Link Oauth2 Mist Account. Required inputs include `path.provider`. Confirmation applies to every item. Disable Retry On Fail.

## linkOrgToJuniperJuniperAccount

`POST /api/v1/orgs/{org_id}/setting/juniper/link_accounts` · change requiring review

Link Org To Juniper Juniper Account. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## listAlarmDefinitions

`GET /api/v1/const/alarm_defs` · sensitive read

List Alarm Definitions. Review permissions and returned data. Review 4 response flags.

## listAlarmSubscriptions

`GET /api/v1/self/subscriptions` · scoped read

List Alarm Subscriptions. Review permissions and returned data.

## listApChannels

`GET /api/v1/const/ap_channels` · sensitive read

List Ap Channels. Review permissions and returned data. Review 2 response flags.

## listApiTokens

`GET /api/v1/self/apitokens` · sensitive read

List Api Tokens. Review permissions and returned data. Review 5 response flags.

## listApLedDefinition

`GET /api/v1/const/ap_led_status` · sensitive read

List Ap Led Definition. Review permissions and returned data. Review 2 response flags.

## listApLEslVersions

`GET /api/v1/const/ap_esl_versions` · initial read candidate

List Ap L Esl Versions. Review permissions and returned data.

## listAppCategoryDefinitions

`GET /api/v1/const/app_categories` · sensitive read

List App Category Definitions. Review permissions and returned data. Review 2 response flags.

## listApplications

`GET /api/v1/const/applications` · sensitive read

List Applications. Review permissions and returned data. Review 2 response flags.

## listAppSubCategoryDefinitions

`GET /api/v1/const/app_subcategories` · sensitive read

List App Sub Category Definitions. Review permissions and returned data. Review 2 response flags.

## listClientEventsDefinitions

`GET /api/v1/const/client_events` · sensitive read

List Client Events Definitions. Review permissions and returned data. Review 4 response flags.

## listCountryCodes

`GET /api/v1/const/countries` · initial read candidate

List Country Codes. Review permissions and returned data.

## listDeviceEventsDefinitions

`GET /api/v1/const/device_events` · sensitive read

List Device Events Definitions. Review permissions and returned data. Review 4 response flags.

## listDeviceModels

`GET /api/v1/const/device_models` · initial read candidate

List Device Models. Review permissions and returned data.

## listFingerprintTypes

`GET /api/v1/const/fingerprint_types` · initial read candidate

List Fingerprint Types. Review permissions and returned data.

## listGatewayApplications

`GET /api/v1/const/gateway_applications` · initial read candidate

List Gateway Applications. Review permissions and returned data.

## listInsightMetrics

`GET /api/v1/const/insight_metrics` · sensitive read

List Insight Metrics. Review permissions and returned data. Review 8 response flags.

## listInstallerAlarmTemplates

`GET /api/v1/installer/orgs/{org_id}/alarmtemplates` · sensitive read

List Installer Alarm Templates. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## listInstallerDeviceProfiles

`GET /api/v1/installer/orgs/{org_id}/deviceprofiles` · sensitive read

List Installer Device Profiles. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## listInstallerListOfRecentlyClaimedDevices

`GET /api/v1/installer/orgs/{org_id}/devices` · sensitive read

List Installer List Of Recently Claimed Devices. Required inputs include `path.org_id`. Review permissions and returned data. Review 20 response flags.

## listInstallerMaps

`GET /api/v1/installer/orgs/{org_id}/sites/{site_name}/maps` · sensitive read

List Installer Maps. Required inputs include `path.org_id`, `path.site_name`. Review permissions and returned data. Review 38 response flags.

## listInstallerRfTemplatesNames

`GET /api/v1/installer/orgs/{org_id}/rftemplates` · sensitive read

List Installer Rf Templates Names. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## listInstallerSiteGroups

`GET /api/v1/installer/orgs/{org_id}/sitegroups` · sensitive read

List Installer Site Groups. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## listInstallerSites

`GET /api/v1/installer/orgs/{org_id}/sites` · sensitive read

List Installer Sites. Required inputs include `path.org_id`. Review permissions and returned data. Review 8 response flags.

## listLicenseTypes

`GET /api/v1/const/license_types` · sensitive read

List License Types. Review permissions and returned data. Review 2 response flags.

## listMarvisClientEventsDefinitions

`GET /api/v1/const/marvisclient_events` · sensitive read

List Marvis Client Events Definitions. Review permissions and returned data. Review 2 response flags.

## listMarvisClientVersions

`GET /api/v1/const/marvisclient_versions` · sensitive read

List Marvis Client Versions. Review permissions and returned data. Review 4 response flags.

## listMspAdmins

`GET /api/v1/msps/{msp_id}/admins` · sensitive read

List Msp Admins. Required inputs include `path.msp_id`. Review permissions and returned data. Review 20 response flags.

## listMspAuditLogs

`GET /api/v1/msps/{msp_id}/logs` · sensitive read

List Msp Audit Logs. Required inputs include `path.msp_id`. Review permissions and returned data. Review 11 response flags.

## listMspLicenses

`GET /api/v1/msps/{msp_id}/licenses` · scoped read

List Msp Licenses. Required inputs include `path.msp_id`. Review permissions and returned data.

## listMspOrgGroups

`GET /api/v1/msps/{msp_id}/orggroups` · sensitive read

List Msp Org Groups. Required inputs include `path.msp_id`. Review permissions and returned data. Review 2 response flags.

## listMspOrgLicenses

`GET /api/v1/msps/{msp_id}/stats/licenses` · scoped read

List Msp Org Licenses. Required inputs include `path.msp_id`. Review permissions and returned data.

## listMspOrgs

`GET /api/v1/msps/{msp_id}/orgs` · sensitive read

List Msp Orgs. Required inputs include `path.msp_id`. Review permissions and returned data. Review 6 response flags.

## listMspOrgStats

`GET /api/v1/msps/{msp_id}/stats/orgs` · sensitive read

List Msp Org Stats. Required inputs include `path.msp_id`. Review permissions and returned data. Review 2 response flags.

## listMspSsoLatestFailures

`GET /api/v1/msps/{msp_id}/ssos/{sso_id}/failures` · sensitive read

List Msp Sso Latest Failures. Required inputs include `path.msp_id`, `path.sso_id`. Review permissions and returned data. Review 2 response flags.

## listMspSsoRoles

`GET /api/v1/msps/{msp_id}/ssoroles` · sensitive read

List Msp Sso Roles. Required inputs include `path.msp_id`. Review permissions and returned data. Review 4 response flags.

## listMspSsos

`GET /api/v1/msps/{msp_id}/ssos` · sensitive read

List Msp Ssos. Required inputs include `path.msp_id`. Review permissions and returned data. Review 32 response flags.

## listMspTickets

`GET /api/v1/msps/{msp_id}/tickets` · sensitive read

List Msp Tickets. Required inputs include `path.msp_id`. Review permissions and returned data. Review 10 response flags.

## listMxEdgeEventsDefinitions

`GET /api/v1/const/mxedge_events` · sensitive read

List Mx Edge Events Definitions. Review permissions and returned data. Review 4 response flags.

## listMxEdgeModels

`GET /api/v1/const/mxedge_models` · initial read candidate

List Mx Edge Models. Review permissions and returned data.

## listNacEventsDefinitions

`GET /api/v1/const/nac_events` · sensitive read

List Nac Events Definitions. Review permissions and returned data. Review 8 response flags.

## listOrgAAMWProfiles

`GET /api/v1/orgs/{org_id}/aamwprofiles` · sensitive read

List Org AAMW Profiles. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## listOrgAdmins

`GET /api/v1/orgs/{org_id}/admins` · sensitive read

List Org Admins. Required inputs include `path.org_id`. Review permissions and returned data. Review 20 response flags.

## listOrgAlarmTemplates

`GET /api/v1/orgs/{org_id}/alarmtemplates` · sensitive read

List Org Alarm Templates. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## listOrgAntivirusProfiles

`GET /api/v1/orgs/{org_id}/avprofiles` · sensitive read

List Org Antivirus Profiles. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## listOrgApiTokens

`GET /api/v1/orgs/{org_id}/apitokens` · sensitive read

List Org Api Tokens. Required inputs include `path.org_id`. Review permissions and returned data. Review 7 response flags.

## listOrgApsMacs

`GET /api/v1/orgs/{org_id}/devices/radio_macs` · sensitive read

List Org Aps Macs. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## listOrgAptemplates

`GET /api/v1/orgs/{org_id}/aptemplates` · sensitive read

List Org Aptemplates. Required inputs include `path.org_id`. Review permissions and returned data. Review 26 response flags.

## listOrgAssetFilters

`GET /api/v1/orgs/{org_id}/assetfilters` · sensitive read

List Org Asset Filters. Required inputs include `path.org_id`. Review permissions and returned data. Review 6 response flags.

## listOrgAssets

`GET /api/v1/orgs/{org_id}/assets` · sensitive read

List Org Assets. Required inputs include `path.org_id`. Review permissions and returned data. Review 4 response flags.

## listOrgAssetsStats

`GET /api/v1/orgs/{org_id}/stats/assets` · sensitive read

List Org Assets Stats. Required inputs include `path.org_id`. Review permissions and returned data. Review 12 response flags.

## listOrgAsyncClaims

`GET /api/v1/orgs/{org_id}/claims` · sensitive read

List Org Async Claims. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## listOrgAuditLogs

`GET /api/v1/orgs/{org_id}/logs/search` · sensitive read

List Org Audit Logs. Required inputs include `path.org_id`. Review permissions and returned data. Review 11 response flags.

## listOrgAuditLogsLegacy

`GET /api/v1/orgs/{org_id}/logs` · sensitive read · **Deprecated**

List Org Audit Logs Legacy. Required inputs include `path.org_id`. Review permissions and returned data. Review 11 response flags.

## listOrgAvailableDeviceVersions

`GET /api/v1/orgs/{org_id}/devices/versions` · scoped read

List Org Available Device Versions. Required inputs include `path.org_id`. Review permissions and returned data.

## listOrgAvailableSsrVersions

`GET /api/v1/orgs/{org_id}/ssr/versions` · scoped read

List Org Available Ssr Versions. Required inputs include `path.org_id`. Review permissions and returned data.

## listOrgCertificates

`GET /api/v1/orgs/{org_id}/cert` · sensitive read

List Org Certificates. Required inputs include `path.org_id`. Review permissions and returned data. Review 3 response flags.

## listOrgDeviceProfiles

`GET /api/v1/orgs/{org_id}/deviceprofiles` · sensitive read

List Org Device Profiles. Required inputs include `path.org_id`. Review permissions and returned data. Review 336 response flags.

## listOrgDevices

`GET /api/v1/orgs/{org_id}/devices` · sensitive read

List Org Devices. Required inputs include `path.org_id`. Review permissions and returned data. Review 4 response flags.

## listOrgDevicesStats

`GET /api/v1/orgs/{org_id}/stats/devices` · sensitive read

List Org Devices Stats. Required inputs include `path.org_id`. Review permissions and returned data. Review 160 response flags.

## listOrgDevicesSummary

`GET /api/v1/orgs/{org_id}/devices/summary` · scoped read

List Org Devices Summary. Required inputs include `path.org_id`. Review permissions and returned data.

## listOrgDeviceUpgrades

`GET /api/v1/orgs/{org_id}/devices/upgrade` · scoped read

List Org Device Upgrades. Required inputs include `path.org_id`. Review permissions and returned data.

## listOrgEvpnTopologies

`GET /api/v1/orgs/{org_id}/evpn_topologies` · sensitive read

List Org Evpn Topologies. Required inputs include `path.org_id`. Review permissions and returned data. Review 6 response flags.

## listOrgGatewayTemplates

`GET /api/v1/orgs/{org_id}/gatewaytemplates` · sensitive read

List Org Gateway Templates. Required inputs include `path.org_id`. Review permissions and returned data. Review 206 response flags.

## listOrgGuestAuthorizations

`GET /api/v1/orgs/{org_id}/guests` · sensitive read

List Org Guest Authorizations. Required inputs include `path.org_id`. Review permissions and returned data. Review 14 response flags.

## listOrgIdpProfiles

`GET /api/v1/orgs/{org_id}/idpprofiles` · sensitive read

List Org Idp Profiles. Required inputs include `path.org_id`. Review permissions and returned data. Review 6 response flags.

## listOrgIssuedClientCertificates

`GET /api/v1/orgs/{org_id}/setting/mist_scep/client_certs` · sensitive read

List Org Issued Client Certificates. Required inputs include `path.org_id`. Review permissions and returned data. Review 3 response flags.

## listOrgJsiDevices

`GET /api/v1/orgs/{org_id}/jsi/devices` · sensitive read

List Org Jsi Devices. Required inputs include `path.org_id`. Review permissions and returned data. Review 6 response flags.

## listOrgJsiPastPurchases

`GET /api/v1/orgs/{org_id}/jsi/inventory` · sensitive read

List Org Jsi Past Purchases. Required inputs include `path.org_id`. Review permissions and returned data. Review 6 response flags.

## listOrgMarvisClientInvites

`GET /api/v1/orgs/{org_id}/marvisinvites` · sensitive read

List Org Marvis Client Invites. Required inputs include `path.org_id`. Review permissions and returned data. Review 6 response flags.

## listOrgMxEdgeClusters

`GET /api/v1/orgs/{org_id}/mxclusters` · sensitive read

List Org Mx Edge Clusters. Required inputs include `path.org_id`. Review permissions and returned data. Review 26 response flags.

## listOrgMxEdges

`GET /api/v1/orgs/{org_id}/mxedges` · sensitive read

List Org Mx Edges. Required inputs include `path.org_id`. Review permissions and returned data. Review 38 response flags.

## listOrgMxEdgesStats

`GET /api/v1/orgs/{org_id}/stats/mxedges` · sensitive read

List Org Mx Edges Stats. Required inputs include `path.org_id`. Review permissions and returned data. Review 44 response flags.

## listOrgMxEdgeUpgrades

`GET /api/v1/orgs/{org_id}/mxedges/upgrade` · sensitive read

List Org Mx Edge Upgrades. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## listOrgMxTunnels

`GET /api/v1/orgs/{org_id}/mxtunnels` · sensitive read

List Org Mx Tunnels. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## listOrgNacPortals

`GET /api/v1/orgs/{org_id}/nacportals` · sensitive read

List Org Nac Portals. Required inputs include `path.org_id`. Review permissions and returned data. Review 28 response flags.

## listOrgNacPortalSsoLatestFailures

`GET /api/v1/orgs/{org_id}/nacportals/{nacportal_id}/failures` · sensitive read

List Org Nac Portal Sso Latest Failures. Required inputs include `path.org_id`, `path.nacportal_id`. Review permissions and returned data. Review 2 response flags.

## listOrgNacRules

`GET /api/v1/orgs/{org_id}/nacrules` · sensitive read

List Org Nac Rules. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## listOrgNacTags

`GET /api/v1/orgs/{org_id}/nactags` · sensitive read

List Org Nac Tags. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## listOrgNetworks

`GET /api/v1/orgs/{org_id}/networks` · sensitive read

List Org Networks. Required inputs include `path.org_id`. Review permissions and returned data. Review 26 response flags.

## listOrgNetworkTemplates

`GET /api/v1/orgs/{org_id}/networktemplates` · sensitive read

List Org Network Templates. Required inputs include `path.org_id`. Review permissions and returned data. Review 140 response flags.

## listOrgOtherDevices

`GET /api/v1/orgs/{org_id}/otherdevices` · sensitive read

List Org Other Devices. Required inputs include `path.org_id`. Review permissions and returned data. Review 8 response flags.

## listOrgPacketCaptures

`GET /api/v1/orgs/{org_id}/pcaps` · sensitive read

List Org Packet Captures. Required inputs include `path.org_id`. Review permissions and returned data. Review 4 response flags.

## listOrgPmaDashboards

`GET /api/v1/orgs/{org_id}/pma/dashboards` · sensitive read

List Org Pma Dashboards. Required inputs include `path.org_id`. Review permissions and returned data. Review 4 response flags.

## listOrgPskPortalLogs

`GET /api/v1/orgs/{org_id}/pskportals/logs` · sensitive read

List Org Psk Portal Logs. Required inputs include `path.org_id`. Review permissions and returned data. Review 5 response flags.

## listOrgPskPortals

`GET /api/v1/orgs/{org_id}/pskportals` · sensitive read

List Org Psk Portals. Required inputs include `path.org_id`. Review permissions and returned data. Review 19 response flags.

## listOrgPsks

`GET /api/v1/orgs/{org_id}/psks` · sensitive read

List Org Psks. Required inputs include `path.org_id`. Review permissions and returned data. Review 15 response flags.

## listOrgRfTemplates

`GET /api/v1/orgs/{org_id}/rftemplates` · sensitive read

List Org Rf Templates. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## listOrgSecIntelProfiles

`GET /api/v1/orgs/{org_id}/secintelprofiles` · sensitive read

List Org Sec Intel Profiles. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## listOrgSecPolicies

`GET /api/v1/orgs/{org_id}/secpolicies` · sensitive read

List Org Sec Policies. Required inputs include `path.org_id`. Review permissions and returned data. Review 108 response flags.

## listOrgSecurityZones

`GET /api/v1/orgs/{org_id}/securityzones` · sensitive read

List Org Security Zones. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## listOrgServicePolicies

`GET /api/v1/orgs/{org_id}/servicepolicies` · sensitive read

List Org Service Policies. Required inputs include `path.org_id`. Review permissions and returned data. Review 4 response flags.

## listOrgServices

`GET /api/v1/orgs/{org_id}/services` · sensitive read

List Org Services. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## listOrgSiteGroups

`GET /api/v1/orgs/{org_id}/sitegroups` · sensitive read

List Org Site Groups. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## listOrgSites

`GET /api/v1/orgs/{org_id}/sites` · sensitive read

List Org Sites. Required inputs include `path.org_id`. Review permissions and returned data. Review 8 response flags.

## listOrgSiteStats

`GET /api/v1/orgs/{org_id}/stats/sites` · sensitive read

List Org Site Stats. Required inputs include `path.org_id`. Review permissions and returned data. Review 8 response flags.

## listOrgSiteTemplates

`GET /api/v1/orgs/{org_id}/sitetemplates` · sensitive read

List Org Site Templates. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## listOrgSsoLatestFailures

`GET /api/v1/orgs/{org_id}/ssos/{sso_id}/failures` · sensitive read

List Org Sso Latest Failures. Required inputs include `path.org_id`, `path.sso_id`. Review permissions and returned data. Review 2 response flags.

## listOrgSsoRoles

`GET /api/v1/orgs/{org_id}/ssoroles` · sensitive read

List Org Sso Roles. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## listOrgSsos

`GET /api/v1/orgs/{org_id}/ssos` · sensitive read

List Org Ssos. Required inputs include `path.org_id`. Review permissions and returned data. Review 32 response flags.

## listOrgSsrUpgrades

`GET /api/v1/orgs/{org_id}/ssr/upgrade` · scoped read

List Org Ssr Upgrades. Required inputs include `path.org_id`. Review permissions and returned data.

## listOrgSuppressedAlarms

`GET /api/v1/orgs/{org_id}/alarmtemplates/suppress` · scoped read

List Org Suppressed Alarms. Required inputs include `path.org_id`. Review permissions and returned data.

## listOrgTemplates

`GET /api/v1/orgs/{org_id}/templates` · sensitive read

List Org Templates. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## listOrgTickets

`GET /api/v1/orgs/{org_id}/tickets` · sensitive read

List Org Tickets. Required inputs include `path.org_id`. Review permissions and returned data. Review 10 response flags.

## listOrgUiSettings

`GET /api/v1/orgs/{org_id}/uisettings` · sensitive read

List Org Ui Settings. Required inputs include `path.org_id`. Review permissions and returned data. Review 4 response flags.

## listOrgVpns

`GET /api/v1/orgs/{org_id}/vpns` · sensitive read

List Org Vpns. Required inputs include `path.org_id`. Review permissions and returned data. Review 4 response flags.

## listOrgWebhooks

`GET /api/v1/orgs/{org_id}/webhooks` · sensitive read

List Org Webhooks. Required inputs include `path.org_id`. Review permissions and returned data. Review 22 response flags.

## listOrgWlans

`GET /api/v1/orgs/{org_id}/wlans` · sensitive read

List Org Wlans. Required inputs include `path.org_id`. Review permissions and returned data. Review 106 response flags.

## listOrgWxRules

`GET /api/v1/orgs/{org_id}/wxrules` · scoped read

List Org Wx Rules. Required inputs include `path.org_id`. Review permissions and returned data.

## listOrgWxTags

`GET /api/v1/orgs/{org_id}/wxtags` · sensitive read

List Org Wx Tags. Required inputs include `path.org_id`. Review permissions and returned data. Review 6 response flags.

## listOrgWxTunnels

`GET /api/v1/orgs/{org_id}/wxtunnels` · sensitive read

List Org Wx Tunnels. Required inputs include `path.org_id`. Review permissions and returned data. Review 10 response flags.

## listOrgZonePolicies

`GET /api/v1/orgs/{org_id}/zonepolicies` · sensitive read

List Org Zone Policies. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## listOtherDeviceEventsDefinitions

`GET /api/v1/const/otherdevice_events` · sensitive read

List Other Device Events Definitions. Review permissions and returned data. Review 4 response flags.

## listSdkInvites

`GET /api/v1/orgs/{org_id}/sdkinvites` · sensitive read

List Sdk Invites. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## listSdkTemplates

`GET /api/v1/orgs/{org_id}/sdktemplates` · sensitive read

List Sdk Templates. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## listSelfAuditLogs

`GET /api/v1/self/logs` · sensitive read

List Self Audit Logs. Review permissions and returned data. Review 9 response flags.

## listSiteAAMWProfilesDerived

`GET /api/v1/sites/{site_id}/aamwprofiles/derived` · sensitive read

List Site AAMW Profiles Derived. Required inputs include `path.site_id`. Review permissions and returned data. Review 2 response flags.

## listSiteAllGuestAuthorizations

`GET /api/v1/sites/{site_id}/guests` · sensitive read

List Site All Guest Authorizations. Required inputs include `path.site_id`. Review permissions and returned data. Review 14 response flags.

## listSiteAllGuestAuthorizationsDerived

`GET /api/v1/sites/{site_id}/guests/derived` · sensitive read

List Site All Guest Authorizations Derived. Required inputs include `path.site_id`. Review permissions and returned data. Review 14 response flags.

## listSiteAnomalyEvents

`GET /api/v1/sites/{site_id}/anomaly/{metric}` · scoped read

List Site Anomaly Events. Required inputs include `path.site_id`, `path.metric`. Review permissions and returned data.

## listSiteAntivirusProfilesDerived

`GET /api/v1/sites/{site_id}/avprofiles/derived` · sensitive read

List Site Antivirus Profiles Derived. Required inputs include `path.site_id`. Review permissions and returned data. Review 2 response flags.

## listSiteApps

`GET /api/v1/sites/{site_id}/apps` · sensitive read

List Site Apps. Required inputs include `path.site_id`. Review permissions and returned data. Review 4 response flags.

## listSiteApTemplatesDerived

`GET /api/v1/sites/{site_id}/aptemplates/derived` · sensitive read

List Site Ap Templates Derived. Required inputs include `path.site_id`. Review permissions and returned data. Review 26 response flags.

## listSiteAssetFilters

`GET /api/v1/sites/{site_id}/assetfilters` · sensitive read

List Site Asset Filters. Required inputs include `path.site_id`. Review permissions and returned data. Review 6 response flags.

## listSiteAssets

`GET /api/v1/sites/{site_id}/assets` · sensitive read

List Site Assets. Required inputs include `path.site_id`. Review permissions and returned data. Review 4 response flags.

## listSiteAssetsStats

`GET /api/v1/sites/{site_id}/stats/assets` · sensitive read

List Site Assets Stats. Required inputs include `path.site_id`. Review permissions and returned data. Review 12 response flags.

## listSiteAvailableDeviceVersions

`GET /api/v1/sites/{site_id}/devices/versions` · scoped read

List Site Available Device Versions. Required inputs include `path.site_id`. Review permissions and returned data.

## listSiteBeacons

`GET /api/v1/sites/{site_id}/beacons` · sensitive read

List Site Beacons. Required inputs include `path.site_id`. Review permissions and returned data. Review 10 response flags.

## listSiteBeaconsStats

`GET /api/v1/sites/{site_id}/stats/beacons` · sensitive read

List Site Beacons Stats. Required inputs include `path.site_id`. Review permissions and returned data. Review 4 response flags.

## listSiteCurrentRrmNeighbors

`GET /api/v1/sites/{site_id}/rrm/neighbors/band/{band}` · sensitive read

List Site Current Rrm Neighbors. Required inputs include `path.site_id`, `path.band`. Review permissions and returned data. Review 4 response flags.

## listSiteDeviceProfilesDerived

`GET /api/v1/sites/{site_id}/deviceprofiles/derived` · sensitive read

List Site Device Profiles Derived. Required inputs include `path.site_id`. Review permissions and returned data. Review 336 response flags.

## listSiteDeviceRadioChannels

`GET /api/v1/sites/{site_id}/devices/ap_channels` · sensitive read

List Site Device Radio Channels. Required inputs include `path.site_id`. Review permissions and returned data. Review 4 response flags.

## listSiteDevices

`GET /api/v1/sites/{site_id}/devices` · sensitive read

List Site Devices. Required inputs include `path.site_id`. Review permissions and returned data. Review 358 response flags.

## listSiteDevicesStats

`GET /api/v1/sites/{site_id}/stats/devices` · sensitive read

List Site Devices Stats. Required inputs include `path.site_id`. Review permissions and returned data. Review 160 response flags.

## listSiteDeviceUpgrades

`GET /api/v1/sites/{site_id}/devices/upgrade` · sensitive read

List Site Device Upgrades. Required inputs include `path.site_id`. Review permissions and returned data. Review 2 response flags.

## listSiteDiscoveredAssets

`GET /api/v1/sites/{site_id}/stats/discovered_assets` · sensitive read

List Site Discovered Assets. Required inputs include `path.site_id`. Review permissions and returned data. Review 2 response flags.

## listSiteDiscoveredSwitchesMetrics

`GET /api/v1/sites/{site_id}/stats/discovered_switches/metrics` · sensitive read

List Site Discovered Switches Metrics. Required inputs include `path.site_id`. Review permissions and returned data. Review 4 response flags.

## listSiteEvpnTopologies

`GET /api/v1/sites/{site_id}/evpn_topologies` · sensitive read

List Site Evpn Topologies. Required inputs include `path.site_id`. Review permissions and returned data. Review 6 response flags.

## listSiteGatewayTemplatesDerived

`GET /api/v1/sites/{site_id}/gatewaytemplates/derived` · sensitive read

List Site Gateway Templates Derived. Required inputs include `path.site_id`. Review permissions and returned data. Review 206 response flags.

## listSiteIdpProfilesDerived

`GET /api/v1/sites/{site_id}/idpprofiles/derived` · sensitive read

List Site Idp Profiles Derived. Required inputs include `path.site_id`. Review permissions and returned data. Review 2 response flags.

## listSiteLanguages

`GET /api/v1/const/languages` · sensitive read

List Site Languages. Review permissions and returned data. Review 2 response flags.

## listSiteMaps

`GET /api/v1/sites/{site_id}/maps` · sensitive read

List Site Maps. Required inputs include `path.site_id`. Review permissions and returned data. Review 38 response flags.

## listSiteMapStacks

`GET /api/v1/sites/{site_id}/mapstacks` · sensitive read

List Site Map Stacks. Required inputs include `path.site_id`. Review permissions and returned data. Review 2 response flags.

## listSiteMxEdges

`GET /api/v1/sites/{site_id}/mxedges` · sensitive read

List Site Mx Edges. Required inputs include `path.site_id`. Review permissions and returned data. Review 38 response flags.

## listSiteMxEdgesStats

`GET /api/v1/sites/{site_id}/stats/mxedges` · sensitive read

List Site Mx Edges Stats. Required inputs include `path.site_id`. Review permissions and returned data. Review 44 response flags.

## listSiteMxEdgeUpgrades

`GET /api/v1/sites/{site_id}/mxedges/upgrade` · sensitive read

List Site Mx Edge Upgrades. Required inputs include `path.site_id`. Review permissions and returned data. Review 2 response flags.

## listSiteNetworksDerived

`GET /api/v1/sites/{site_id}/networks/derived` · sensitive read

List Site Networks Derived. Required inputs include `path.site_id`. Review permissions and returned data. Review 26 response flags.

## listSiteNetworkTemplatesDerived

`GET /api/v1/sites/{site_id}/networktemplates/derived` · sensitive read

List Site Network Templates Derived. Required inputs include `path.site_id`. Review permissions and returned data. Review 140 response flags.

## listSiteOtherDevices

`GET /api/v1/sites/{site_id}/otherdevices` · sensitive read

List Site Other Devices. Required inputs include `path.site_id`. Review permissions and returned data. Review 8 response flags.

## listSitePacketCaptures

`GET /api/v1/sites/{site_id}/pcaps` · sensitive read

List Site Packet Captures. Required inputs include `path.site_id`. Review permissions and returned data. Review 4 response flags.

## listSitePsks

`GET /api/v1/sites/{site_id}/psks` · sensitive read

List Site Psks. Required inputs include `path.site_id`. Review permissions and returned data. Review 15 response flags.

## listSiteRfTemplatesDerived

`GET /api/v1/sites/{site_id}/rftemplates/derived` · sensitive read

List Site Rf Templates Derived. Required inputs include `path.site_id`. Review permissions and returned data. Review 2 response flags.

## listSiteRoamingEvents

`GET /api/v1/sites/{site_id}/events/fast_roam` · sensitive read

List Site Roaming Events. Required inputs include `path.site_id`. Review permissions and returned data. Review 6 response flags.

## listSiteRogueAPs

`GET /api/v1/sites/{site_id}/insights/rogues` · sensitive read

List Site Rogue A Ps. Required inputs include `path.site_id`. Review permissions and returned data. Review 8 response flags.

## listSiteRogueClients

`GET /api/v1/sites/{site_id}/insights/rogues/clients` · sensitive read

List Site Rogue Clients. Required inputs include `path.site_id`. Review permissions and returned data. Review 4 response flags.

## listSiteRrmEvents

`GET /api/v1/sites/{site_id}/rrm/events` · scoped read

List Site Rrm Events. Required inputs include `path.site_id`. Review permissions and returned data.

## listSiteRssiZones

`GET /api/v1/sites/{site_id}/rssizones` · sensitive read

List Site Rssi Zones. Required inputs include `path.site_id`. Review permissions and returned data. Review 1 response flags.

## listSiteRssiZonesStats

`GET /api/v1/sites/{site_id}/stats/rssizones` · sensitive read

List Site Rssi Zones Stats. Required inputs include `path.site_id`. Review permissions and returned data. Review 2 response flags.

## listSiteSecIntelProfilesDerived

`GET /api/v1/sites/{site_id}/secintelprofiles/derived` · sensitive read

List Site Sec Intel Profiles Derived. Required inputs include `path.site_id`. Review permissions and returned data. Review 2 response flags.

## listSiteSecurityZonesDerived

`GET /api/v1/sites/{site_id}/securityzones/derived` · sensitive read

List Site Security Zones Derived. Required inputs include `path.site_id`. Review permissions and returned data. Review 2 response flags.

## listSiteServicePoliciesDerived

`GET /api/v1/sites/{site_id}/servicepolicies/derived` · sensitive read

List Site Service Policies Derived. Required inputs include `path.site_id`. Review permissions and returned data. Review 4 response flags.

## listSiteServicesDerived

`GET /api/v1/sites/{site_id}/services/derived` · sensitive read

List Site Services Derived. Required inputs include `path.site_id`. Review permissions and returned data. Review 2 response flags.

## listSiteSiteTemplatesDerived

`GET /api/v1/sites/{site_id}/sitetemplates/derived` · sensitive read

List Site Site Templates Derived. Required inputs include `path.site_id`. Review permissions and returned data. Review 2 response flags.

## listSiteSleImpactedApplications

`GET /api/v1/sites/{site_id}/sle/{scope}/{scope_id}/metric/{metric}/impacted-applications` · sensitive read

List Site Sle Impacted Applications. Required inputs include `path.site_id`, `path.scope`, `path.scope_id`, `path.metric`. Review permissions and returned data. Review 2 response flags.

## listSiteSleImpactedAps

`GET /api/v1/sites/{site_id}/sle/{scope}/{scope_id}/metric/{metric}/impacted-aps` · sensitive read

List Site Sle Impacted Aps. Required inputs include `path.site_id`, `path.scope`, `path.scope_id`, `path.metric`. Review permissions and returned data. Review 4 response flags.

## listSiteSleImpactedChassis

`GET /api/v1/sites/{site_id}/sle/{scope}/{scope_id}/metric/{metric}/impacted-chassis` · sensitive read

List Site Sle Impacted Chassis. Required inputs include `path.site_id`, `path.scope`, `path.scope_id`, `path.metric`. Review permissions and returned data. Review 4 response flags.

## listSiteSleImpactedGateways

`GET /api/v1/sites/{site_id}/sle/{scope}/{scope_id}/metric/{metric}/impacted-gateways` · sensitive read

List Site Sle Impacted Gateways. Required inputs include `path.site_id`, `path.scope`, `path.scope_id`, `path.metric`. Review permissions and returned data. Review 4 response flags.

## listSiteSleImpactedInterfaces

`GET /api/v1/sites/{site_id}/sle/{scope}/{scope_id}/metric/{metric}/impacted-interfaces` · sensitive read

List Site Sle Impacted Interfaces. Required inputs include `path.site_id`, `path.scope`, `path.scope_id`, `path.metric`. Review permissions and returned data. Review 6 response flags.

## listSiteSleImpactedSwitches

`GET /api/v1/sites/{site_id}/sle/{scope}/{scope_id}/metric/{metric}/impacted-switches` · sensitive read

List Site Sle Impacted Switches. Required inputs include `path.site_id`, `path.scope`, `path.scope_id`, `path.metric`. Review permissions and returned data. Review 4 response flags.

## listSiteSleImpactedWiredClients

`GET /api/v1/sites/{site_id}/sle/{scope}/{scope_id}/metric/{metric}/impacted-clients` · sensitive read

List Site Sle Impacted Wired Clients. Required inputs include `path.site_id`, `path.scope`, `path.scope_id`, `path.metric`. Review permissions and returned data. Review 8 response flags.

## listSiteSleImpactedWirelessClients

`GET /api/v1/sites/{site_id}/sle/{scope}/{scope_id}/metric/{metric}/impacted-users` · sensitive read

List Site Sle Impacted Wireless Clients. Required inputs include `path.site_id`, `path.scope`, `path.scope_id`, `path.metric`. Review permissions and returned data. Review 22 response flags.

## listSiteSleMetricClassifiers

`GET /api/v1/sites/{site_id}/sle/{scope}/{scope_id}/metric/{metric}/classifiers` · scoped read

List Site Sle Metric Classifiers. Required inputs include `path.site_id`, `path.scope`, `path.scope_id`, `path.metric`. Review permissions and returned data.

## listSiteSlesMetrics

`GET /api/v1/sites/{site_id}/sle/{scope}/{scope_id}/metrics` · scoped read

List Site Sles Metrics. Required inputs include `path.site_id`, `path.scope`, `path.scope_id`. Review permissions and returned data.

## listSiteSpectrumAnalysis

`GET /api/v1/sites/{site_id}/stats/analyze_spectrum` · sensitive read

List Site Spectrum Analysis. Required inputs include `path.site_id`. Review permissions and returned data. Review 4 response flags.

## listSiteTroubleshootCalls

`GET /api/v1/sites/{site_id}/stats/calls/troubleshoot` · sensitive read

List Site Troubleshoot Calls. Required inputs include `path.site_id`. Review permissions and returned data. Review 2 response flags.

## listSiteUiSettingDerived

`GET /api/v1/sites/{site_id}/uisettings/derived` · sensitive read

List Site Ui Setting Derived. Required inputs include `path.site_id`. Review permissions and returned data. Review 8 response flags.

## listSiteUiSettings

`GET /api/v1/sites/{site_id}/uisettings` · sensitive read

List Site Ui Settings. Required inputs include `path.site_id`. Review permissions and returned data. Review 8 response flags.

## listSiteUnconnectedClientStats

`GET /api/v1/sites/{site_id}/stats/maps/{map_id}/unconnected_clients` · sensitive read

List Site Unconnected Client Stats. Required inputs include `path.site_id`, `path.map_id`. Review permissions and returned data. Review 4 response flags.

## listSiteVBeacons

`GET /api/v1/sites/{site_id}/vbeacons` · sensitive read

List Site V Beacons. Required inputs include `path.site_id`. Review permissions and returned data. Review 10 response flags.

## listSiteVpnsDerived

`GET /api/v1/sites/{site_id}/vpns/derived` · sensitive read

List Site Vpns Derived. Required inputs include `path.site_id`. Review permissions and returned data. Review 4 response flags.

## listSiteWebhooks

`GET /api/v1/sites/{site_id}/webhooks` · sensitive read

List Site Webhooks. Required inputs include `path.site_id`. Review permissions and returned data. Review 22 response flags.

## listSiteWirelessClientsStats

`GET /api/v1/sites/{site_id}/stats/clients` · sensitive read

List Site Wireless Clients Stats. Required inputs include `path.site_id`. Review permissions and returned data. Review 34 response flags.

## listSiteWlans

`GET /api/v1/sites/{site_id}/wlans` · sensitive read

List Site Wlans. Required inputs include `path.site_id`. Review permissions and returned data. Review 106 response flags.

## listSiteWlansDerived

`GET /api/v1/sites/{site_id}/wlans/derived` · sensitive read

List Site Wlans Derived. Required inputs include `path.site_id`. Review permissions and returned data. Review 106 response flags.

## listSiteWxRules

`GET /api/v1/sites/{site_id}/wxrules` · scoped read

List Site Wx Rules. Required inputs include `path.site_id`. Review permissions and returned data.

## ListSiteWxRulesDerived

`GET /api/v1/sites/{site_id}/wxrules/derived` · scoped read

List Site Wx Rules Derived. Required inputs include `path.site_id`. Review permissions and returned data.

## listSiteWxTags

`GET /api/v1/sites/{site_id}/wxtags` · sensitive read

List Site Wx Tags. Required inputs include `path.site_id`. Review permissions and returned data. Review 6 response flags.

## listSiteWxTunnels

`GET /api/v1/sites/{site_id}/wxtunnels` · sensitive read

List Site Wx Tunnels. Required inputs include `path.site_id`. Review permissions and returned data. Review 10 response flags.

## listSiteZonePoliciesDerived

`GET /api/v1/sites/{site_id}/zonepolicies/derived` · sensitive read

List Site Zone Policies Derived. Required inputs include `path.site_id`. Review permissions and returned data. Review 2 response flags.

## listSiteZones

`GET /api/v1/sites/{site_id}/zones` · sensitive read

List Site Zones. Required inputs include `path.site_id`. Review permissions and returned data. Review 6 response flags.

## listSiteZonesStats

`GET /api/v1/sites/{site_id}/stats/zones` · sensitive read

List Site Zones Stats. Required inputs include `path.site_id`. Review permissions and returned data. Review 10 response flags.

## listStates

`GET /api/v1/const/states` · scoped read

List States. Required inputs include `query.country_code`. Review permissions and returned data.

## listSupportedOtherDeviceModels

`GET /api/v1/const/otherdevice_models` · initial read candidate

List Supported Other Device Models. Review permissions and returned data.

## listSystemEventsDefinitions

`GET /api/v1/const/system_events` · sensitive read

List System Events Definitions. Review permissions and returned data. Review 4 response flags.

## listTrafficTypes

`GET /api/v1/const/traffic_types` · initial read candidate

List Traffic Types. Review permissions and returned data.

## listWebhookTopics

`GET /api/v1/const/webhook_topics` · sensitive read

List Webhook Topics. Review permissions and returned data. Review 4 response flags.

## login

`POST /api/v1/login` · change requiring review

Login. Confirmation applies to every item. Disable Retry On Fail. Review 3 response flags.

## loginOauth2

`POST /api/v1/login/oauth/{provider}` · external or account effect

Login Oauth2. Required inputs include `path.provider`. Confirmation applies to every item. Disable Retry On Fail.

## logout

`POST /api/v1/logout` · change requiring review

Logout. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## lookup

`POST /api/v1/login/lookup` · change requiring review

Lookup. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## manageMspOrgs

`PUT /api/v1/msps/{msp_id}/orgs` · change requiring review

Manage Msp Orgs. Required inputs include `path.msp_id`. Confirmation applies to every item. Disable Retry On Fail.

## monitorSiteDeviceTraffic

`POST /api/v1/sites/{site_id}/devices/{device_id}/monitor_traffic` · change requiring review

Monitor Site Device Traffic. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## moveOrDeleteMspLicenseToAnotherOrg

`PUT /api/v1/msps/{msp_id}/licenses` · external or account effect

Move Or Delete Msp License To Another Org. Required inputs include `path.msp_id`. Confirmation applies to every item. Disable Retry On Fail.

## moveOrDeleteOrgLicenseToAnotherOrg

`PUT /api/v1/orgs/{org_id}/licenses` · external or account effect

Move Or Delete Org License To Another Org. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## optimizeInstallerRrm

`GET /api/v1/installer/sites/{site_name}/optimize` · operational disruption

Optimize Installer Rrm. Required inputs include `path.site_name`. Confirmation applies to every item. Disable Retry On Fail.

## optimizeSiteRrm

`POST /api/v1/sites/{site_id}/rrm/optimize` · operational disruption

Optimize Site Rrm. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## overwriteSiteMlForDevice

`PUT /api/v1/sites/{site_id}/location/ml/device/{device_id}` · change requiring review

Overwrite Site Ml For Device. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## overwriteSiteMlForMap

`PUT /api/v1/sites/{site_id}/location/ml/map/{map_id}` · change requiring review

Overwrite Site Ml For Map. Required inputs include `path.site_id`, `path.map_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## pingFromDevice

`POST /api/v1/sites/{site_id}/devices/{device_id}/ping` · operational disruption

Ping From Device. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## pingOrgWebhook

`POST /api/v1/orgs/{org_id}/webhooks/{webhook_id}/ping` · external or account effect

Ping Org Webhook. Required inputs include `path.org_id`, `path.webhook_id`. Confirmation applies to every item. Disable Retry On Fail.

## pingSiteWebhook

`POST /api/v1/sites/{site_id}/webhooks/{webhook_id}/ping` · external or account effect

Ping Site Webhook. Required inputs include `path.site_id`, `path.webhook_id`. Confirmation applies to every item. Disable Retry On Fail.

## pollSiteSwitchStats

`POST /api/v1/sites/{site_id}/devices/{device_id}/poll_stats` · change requiring review

Poll Site Switch Stats. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## postMspLogo

`POST /api/v1/msps/{msp_id}/logo` · change requiring review

Post Msp Logo. Required inputs include `path.msp_id`. Confirmation applies to every item. Disable Retry On Fail.

## preemptSitesMxTunnel

`POST /api/v1/sites/{site_id}/mxtunnels/{mxtunnel_id}/preempt_aps` · change requiring review

Preempt Sites Mx Tunnel. Required inputs include `path.site_id`, `path.mxtunnel_id`. Confirmation applies to every item. Disable Retry On Fail.

## provisionInstallerDevices

`PUT /api/v1/installer/orgs/{org_id}/devices/{device_mac}` · change requiring review

Provision Installer Devices. Required inputs include `path.org_id`, `path.device_mac`. Confirmation applies to every item. Disable Retry On Fail.

## readoptSiteOctermDevice

`POST /api/v1/sites/{site_id}/devices/{device_id}/readopt` · change requiring review

Readopt Site Octerm Device. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## reauthOrgDot1xWiredClient

`POST /api/v1/orgs/{org_id}/wired_clients/{client_mac}/coa` · change requiring review

Reauth Org Dot1x Wired Client. Required inputs include `path.org_id`, `path.client_mac`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## reauthOrgDot1xWirelessClient

`POST /api/v1/orgs/{org_id}/clients/{client_mac}/coa` · change requiring review

Reauth Org Dot1x Wireless Client. Required inputs include `path.org_id`, `path.client_mac`. Confirmation applies to every item. Disable Retry On Fail.

## reauthSiteDot1xWiredClient

`POST /api/v1/sites/{site_id}/wired_clients/{client_mac}/coa` · change requiring review

Reauth Site Dot1x Wired Client. Required inputs include `path.site_id`, `path.client_mac`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## reauthSiteDot1xWirelessClient

`POST /api/v1/sites/{site_id}/clients/{client_mac}/coa` · change requiring review

Reauth Site Dot1x Wireless Client. Required inputs include `path.site_id`, `path.client_mac`. Confirmation applies to every item. Disable Retry On Fail.

## rebootOrgOtherDevice

`POST /api/v1/orgs/{org_id}/otherdevices/{device_mac}/reboot` · operational disruption

Reboot Org Other Device. Required inputs include `path.org_id`, `path.device_mac`. Confirmation applies to every item. Disable Retry On Fail.

## recoverPassword

`POST /api/v1/recover` · change requiring review

Recover Password. Confirmation applies to every item. Disable Retry On Fail. Review 1 response flags.

## reevaluateOrgAutoAssignment

`POST /api/v1/orgs/{org_id}/inventory/reevaluate_auto_assignment` · change requiring review

Reevaluate Org Auto Assignment. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## registerNewAdmin

`POST /api/v1/register` · external or account effect

Register New Admin. Confirmation applies to every item. Disable Retry On Fail.

## rejoinSiteIotEndpointZigbee

`POST /api/v1/sites/{site_id}/iotendpoints/{id}/zigbee_rejoin` · change requiring review

Rejoin Site Iot Endpoint Zigbee. Required inputs include `path.site_id`, `path.id`. Confirmation applies to every item. Disable Retry On Fail.

## releaseSiteDeviceDhcpLease

`POST /api/v1/sites/{site_id}/devices/{device_id}/release_dhcp_leases` · change requiring review

Release Site Device Dhcp Lease. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## releaseSiteSsrDhcpLease

`POST /api/v1/sites/{site_id}/devices/{device_id}/release_dhcp` · operational disruption

Release Site Ssr Dhcp Lease. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## removeSiteDeviceGbpTag

`POST /api/v1/sites/{site_id}/devices/{device_id}/remove_gbp_tag` · destructive

Remove Site Device Gbp Tag. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## replaceOrgDevices

`POST /api/v1/orgs/{org_id}/inventory/replace` · change requiring review

Replace Org Devices. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## replaceSiteMapImage

`POST /api/v1/sites/{site_id}/maps/{map_id}/replace` · change requiring review

Replace Site Map Image. Required inputs include `path.site_id`, `path.map_id`. Confirmation applies to every item. Disable Retry On Fail.

## replaceSiteSleThreshold

`POST /api/v1/sites/{site_id}/sle/{scope}/{scope_id}/metric/{metric}/threshold` · change requiring review

Replace Site Sle Threshold. Required inputs include `path.site_id`, `path.scope`, `path.scope_id`, `path.metric`. Confirmation applies to every item. Disable Retry On Fail.

## reprovisionSiteAllDevices

`POST /api/v1/sites/{site_id}/devices/reprovision` · change requiring review

Reprovision Site All Devices. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## reprovisionSiteOctermDevice

`POST /api/v1/sites/{site_id}/devices/{device_id}/reprovision` · change requiring review

Reprovision Site Octerm Device. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## resetSiteAllApsToUseRrm

`POST /api/v1/sites/{site_id}/devices/reset_radio_config` · operational disruption

Reset Site All Aps To Use Rrm. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## resetSiteMlStatsByMap

`POST /api/v1/sites/{site_id}/location/ml/reset/map/{map_id}` · operational disruption

Reset Site Ml Stats By Map. Required inputs include `path.site_id`, `path.map_id`. Confirmation applies to every item. Disable Retry On Fail.

## restartOrgMxEdge

`POST /api/v1/orgs/{org_id}/mxedges/{mxedge_id}/restart` · operational disruption

Restart Org Mx Edge. Required inputs include `path.org_id`, `path.mxedge_id`. Confirmation applies to every item. Disable Retry On Fail.

## restartSiteDevice

`POST /api/v1/sites/{site_id}/devices/{device_id}/restart` · operational disruption

Restart Site Device. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## restartSiteMultipleDevices

`POST /api/v1/sites/{site_id}/devices/restart` · operational disruption

Restart Site Multiple Devices. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## restoreSiteDeviceBackupVersion

`POST /api/v1/sites/{site_id}/devices/{device_id}/restore_backup_version` · change requiring review

Restore Site Device Backup Version. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail. Review 1 response flags.

## restoreSiteMultipleDeviceBackupVersion

`POST /api/v1/sites/{site_id}/devices/restore_backup_version` · change requiring review

Restore Site Multiple Device Backup Version. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail. Review 1 response flags.

## revokeMspAdmin

`DELETE /api/v1/msps/{msp_id}/admins/{admin_id}` · destructive

Revoke Msp Admin. Required inputs include `path.msp_id`, `path.admin_id`. Confirmation applies to every item. Disable Retry On Fail.

## revokeOrgAdmin

`DELETE /api/v1/orgs/{org_id}/admins/{admin_id}` · destructive

Revoke Org Admin. Required inputs include `path.org_id`, `path.admin_id`. Confirmation applies to every item. Disable Retry On Fail.

## revokeOrgIssuedClientCertificates

`POST /api/v1/orgs/{org_id}/setting/mist_scep/client_certs/revoke` · destructive

Revoke Org Issued Client Certificates. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 1 response flags.

## revokeSdkInvite

`DELETE /api/v1/orgs/{org_id}/sdkinvites/{sdkinvite_id}` · destructive

Revoke Sdk Invite. Required inputs include `path.org_id`, `path.sdkinvite_id`. Confirmation applies to every item. Disable Retry On Fail.

## rotateOrgCertificate

`POST /api/v1/orgs/{org_id}/cert/apply_pending` · change requiring review

Rotate Org Certificate. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 1 response flags.

## runSiteApAutoplacement

`POST /api/v1/sites/{site_id}/maps/{map_id}/auto_placement` · change requiring review

Run Site Ap Autoplacement. Required inputs include `path.site_id`, `path.map_id`. Confirmation applies to every item. Disable Retry On Fail.

## runSiteSrxTopCommand

`POST /api/v1/sites/{site_id}/devices/{device_id}/run_top` · change requiring review

Run Site Srx Top Command. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## searchMspOrgGroup

`GET /api/v1/msps/{msp_id}/search` · sensitive read

Search Msp Org Group. Required inputs include `path.msp_id`, `query.type`, `query.q`. Review permissions and returned data. Review 2 response flags.

## searchMspOrgs

`GET /api/v1/msps/{msp_id}/orgs/search` · sensitive read

Search Msp Orgs. Required inputs include `path.msp_id`. Review permissions and returned data. Review 2 response flags.

## searchOrgAlarms

`GET /api/v1/orgs/{org_id}/alarms/search` · sensitive read

Search Org Alarms. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## searchOrgAssets

`GET /api/v1/orgs/{org_id}/stats/assets/search` · sensitive read

Search Org Assets. Required inputs include `path.org_id`. Review permissions and returned data. Review 12 response flags.

## searchOrgBgpStats

`GET /api/v1/orgs/{org_id}/stats/bgp_peers/search` · sensitive read

Search Org Bgp Stats. Required inputs include `path.org_id`. Review permissions and returned data. Review 6 response flags.

## searchOrgClientFingerprints

`GET /api/v1/orgs/{org_id}/insights/fingerprints/search` · sensitive read

Search Org Client Fingerprints. Required inputs include `path.org_id`. Review permissions and returned data. Review 4 response flags.

## searchOrgDeviceEvents

`GET /api/v1/orgs/{org_id}/devices/events/search` · sensitive read

Search Org Device Events. Required inputs include `path.org_id`. Review permissions and returned data. Review 16 response flags.

## searchOrgDeviceLastConfigs

`GET /api/v1/orgs/{org_id}/devices/last_config/search` · sensitive read

Search Org Device Last Configs. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## searchOrgDevices

`GET /api/v1/orgs/{org_id}/devices/search` · sensitive read

Search Org Devices. Required inputs include `path.org_id`. Review permissions and returned data. Review 18 response flags.

## searchOrgEvents

`GET /api/v1/orgs/{org_id}/events/search` · sensitive read

Search Org Events. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## searchOrgGuestAuthorization

`GET /api/v1/orgs/{org_id}/guests/search` · sensitive read

Search Org Guest Authorization. Required inputs include `path.org_id`. Review permissions and returned data. Review 14 response flags.

## searchOrgInventory

`GET /api/v1/orgs/{org_id}/inventory/search` · sensitive read

Search Org Inventory. Required inputs include `path.org_id`. Review permissions and returned data. Review 14 response flags.

## searchOrgJsiAssetsAndContracts

`GET /api/v1/orgs/{org_id}/jsi/inventory/search` · sensitive read

Search Org Jsi Assets And Contracts. Required inputs include `path.org_id`. Review permissions and returned data. Review 6 response flags.

## searchOrgJsiPbn

`GET /api/v1/orgs/{org_id}/jsi/pbn/search` · sensitive read

Search Org Jsi Pbn. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## searchOrgJsiSirt

`GET /api/v1/orgs/{org_id}/jsi/sirt/search` · sensitive read

Search Org Jsi Sirt. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## searchOrgMarvisClientEvents

`GET /api/v1/orgs/{org_id}/marvisclients/events/search` · sensitive read

Search Org Marvis Client Events. Required inputs include `path.org_id`. Review permissions and returned data. Review 14 response flags.

## searchOrgMarvisClientsStats

`GET /api/v1/orgs/{org_id}/stats/marvisclients/search` · sensitive read

Search Org Marvis Clients Stats. Required inputs include `path.org_id`. Review permissions and returned data. Review 16 response flags.

## searchOrgMistEdgeEvents

`GET /api/v1/orgs/{org_id}/mxedges/events/search` · sensitive read

Search Org Mist Edge Events. Required inputs include `path.org_id`. Review permissions and returned data. Review 6 response flags.

## searchOrgMxEdges

`GET /api/v1/orgs/{org_id}/mxedges/search` · sensitive read

Search Org Mx Edges. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## searchOrgNacClientEvents

`GET /api/v1/orgs/{org_id}/nac_clients/events/search` · sensitive read

Search Org Nac Client Events. Required inputs include `path.org_id`. Review permissions and returned data. Review 12 response flags.

## searchOrgNacClients

`GET /api/v1/orgs/{org_id}/nac_clients/search` · sensitive read

Search Org Nac Clients. Required inputs include `path.org_id`. Review permissions and returned data. Review 28 response flags.

## searchOrgOspfStats

`GET /api/v1/orgs/{org_id}/stats/ospf_peers/search` · sensitive read

Search Org Ospf Stats. Required inputs include `path.org_id`. Review permissions and returned data. Review 6 response flags.

## searchOrgOtherDeviceEvents

`GET /api/v1/orgs/{org_id}/otherdevices/events/search` · sensitive read

Search Org Other Device Events. Required inputs include `path.org_id`. Review permissions and returned data. Review 6 response flags.

## searchOrgPeerPathStats

`GET /api/v1/orgs/{org_id}/stats/vpn_peers/search` · sensitive read

Search Org Peer Path Stats. Required inputs include `path.org_id`. Review permissions and returned data. Review 8 response flags.

## searchOrgPskPortalLogs

`GET /api/v1/orgs/{org_id}/pskportals/logs/search` · sensitive read

Search Org Psk Portal Logs. Required inputs include `path.org_id`. Review permissions and returned data. Review 5 response flags.

## searchOrgScepEvents

`GET /api/v1/orgs/{org_id}/setting/mist_scep/events/search` · sensitive read

Search Org Scep Events. Required inputs include `path.org_id`. Review permissions and returned data. Review 4 response flags.

## searchOrgSites

`GET /api/v1/orgs/{org_id}/sites/search` · sensitive read

Search Org Sites. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## searchOrgSwOrGwPorts

`GET /api/v1/orgs/{org_id}/stats/ports/search` · sensitive read

Search Org Sw Or Gw Ports. Required inputs include `path.org_id`. Review permissions and returned data. Review 10 response flags.

## searchOrgSystemEvents

`GET /api/v1/orgs/{org_id}/events/system/search` · scoped read

Search Org System Events. Required inputs include `path.org_id`. Review permissions and returned data.

## searchOrgTunnelsStats

`GET /api/v1/orgs/{org_id}/stats/tunnels/search` · sensitive read

Search Org Tunnels Stats. Required inputs include `path.org_id`. Review permissions and returned data. Review 12 response flags.

## searchOrgUserMacs

`GET /api/v1/orgs/{org_id}/usermacs/search` · sensitive read

Search Org User Macs. Required inputs include `path.org_id`. Review permissions and returned data. Review 6 response flags.

## searchOrgVars

`GET /api/v1/orgs/{org_id}/vars/search` · scoped read

Search Org Vars. Required inputs include `path.org_id`. Review permissions and returned data.

## searchOrgVtepStats

`GET /api/v1/orgs/{org_id}/stats/vtep_peers/search` · sensitive read

Search Org Vtep Stats. Required inputs include `path.org_id`. Review permissions and returned data. Review 8 response flags.

## searchOrgWanClientEvents

`GET /api/v1/orgs/{org_id}/wan_clients/events/search` · sensitive read

Search Org Wan Client Events. Required inputs include `path.org_id`. Review permissions and returned data. Review 6 response flags.

## searchOrgWanClients

`GET /api/v1/orgs/{org_id}/wan_clients/search` · sensitive read

Search Org Wan Clients. Required inputs include `path.org_id`. Review permissions and returned data. Review 8 response flags.

## searchOrgWebhooksDeliveries

`GET /api/v1/orgs/{org_id}/webhooks/{webhook_id}/events/search` · sensitive read

Search Org Webhooks Deliveries. Required inputs include `path.org_id`, `path.webhook_id`. Review permissions and returned data. Review 6 response flags.

## searchOrgWiredClients

`GET /api/v1/orgs/{org_id}/wired_clients/search` · sensitive read

Search Org Wired Clients. Required inputs include `path.org_id`. Review permissions and returned data. Review 12 response flags.

## searchOrgWirelessClientEvents

`GET /api/v1/orgs/{org_id}/clients/events/search` · sensitive read

Search Org Wireless Client Events. Required inputs include `path.org_id`. Review permissions and returned data. Review 4 response flags.

## searchOrgWirelessClients

`GET /api/v1/orgs/{org_id}/clients/search` · sensitive read

Search Org Wireless Clients. Required inputs include `path.org_id`. Review permissions and returned data. Review 24 response flags.

## searchOrgWirelessClientSessions

`GET /api/v1/orgs/{org_id}/clients/sessions/search` · sensitive read

Search Org Wireless Client Sessions. Required inputs include `path.org_id`. Review permissions and returned data. Review 4 response flags.

## searchSiteAlarms

`GET /api/v1/sites/{site_id}/alarms/search` · sensitive read

Search Site Alarms. Required inputs include `path.site_id`. Review permissions and returned data. Review 2 response flags.

## searchSiteAssets

`GET /api/v1/sites/{site_id}/stats/assets/search` · sensitive read

Search Site Assets. Required inputs include `path.site_id`. Review permissions and returned data. Review 12 response flags.

## searchSiteBgpStats

`GET /api/v1/sites/{site_id}/stats/bgp_peers/search` · sensitive read

Search Site Bgp Stats. Required inputs include `path.site_id`. Review permissions and returned data. Review 6 response flags.

## searchSiteCalls

`GET /api/v1/sites/{site_id}/stats/calls/search` · sensitive read

Search Site Calls. Required inputs include `path.site_id`. Review permissions and returned data. Review 2 response flags.

## searchSiteDeviceConfigHistory

`GET /api/v1/sites/{site_id}/devices/config_history/search` · sensitive read

Search Site Device Config History. Required inputs include `path.site_id`. Review permissions and returned data. Review 2 response flags.

## searchSiteDeviceEvents

`GET /api/v1/sites/{site_id}/devices/events/search` · sensitive read

Search Site Device Events. Required inputs include `path.site_id`. Review permissions and returned data. Review 16 response flags.

## searchSiteDeviceFlows

`GET /api/v1/sites/{site_id}/devices/{device_id}/flows/search` · sensitive read

Search Site Device Flows. Required inputs include `path.site_id`, `path.device_id`. Review permissions and returned data. Review 6 response flags.

## searchSiteDeviceLastConfigs

`GET /api/v1/sites/{site_id}/devices/last_config/search` · sensitive read

Search Site Device Last Configs. Required inputs include `path.site_id`. Review permissions and returned data. Review 2 response flags.

## searchSiteDevices

`GET /api/v1/sites/{site_id}/devices/search` · sensitive read

Search Site Devices. Required inputs include `path.site_id`. Review permissions and returned data. Review 18 response flags.

## searchSiteDiscoveredSwitches

`GET /api/v1/sites/{site_id}/stats/discovered_switches/search` · sensitive read

Search Site Discovered Switches. Required inputs include `path.site_id`. Review permissions and returned data. Review 8 response flags.

## searchSiteDiscoveredSwitchesMetrics

`GET /api/v1/sites/{site_id}/stats/discovered_switch_metrics/search` · sensitive read

Search Site Discovered Switches Metrics. Required inputs include `path.site_id`. Review permissions and returned data. Review 8 response flags.

## searchSiteFlows

`GET /api/v1/sites/{site_id}/flows/search` · sensitive read

Search Site Flows. Required inputs include `path.site_id`. Review permissions and returned data. Review 6 response flags.

## searchSiteGuestAuthorization

`GET /api/v1/sites/{site_id}/guests/search` · sensitive read

Search Site Guest Authorization. Required inputs include `path.site_id`. Review permissions and returned data. Review 14 response flags.

## searchSiteIotEndpoints

`GET /api/v1/sites/{site_id}/iotendpoints/search` · sensitive read

Search Site Iot Endpoints. Required inputs include `path.site_id`. Review permissions and returned data. Review 4 response flags.

## searchSiteMarvisConfigActions

`GET /api/v1/sites/{site_id}/marvis_configs/search` · sensitive read

Search Site Marvis Config Actions. Required inputs include `path.site_id`. Review permissions and returned data. Review 2 response flags.

## searchSiteMistEdgeEvents

`GET /api/v1/sites/{site_id}/mxedges/events/search` · sensitive read

Search Site Mist Edge Events. Required inputs include `path.site_id`. Review permissions and returned data. Review 6 response flags.

## searchSiteNacClientEvents

`GET /api/v1/sites/{site_id}/nac_clients/events/search` · sensitive read

Search Site Nac Client Events. Required inputs include `path.site_id`. Review permissions and returned data. Review 12 response flags.

## searchSiteNacClients

`GET /api/v1/sites/{site_id}/nac_clients/search` · sensitive read

Search Site Nac Clients. Required inputs include `path.site_id`. Review permissions and returned data. Review 28 response flags.

## searchSiteOspfStats

`GET /api/v1/sites/{site_id}/stats/ospf_peers/search` · sensitive read

Search Site Ospf Stats. Required inputs include `path.site_id`. Review permissions and returned data. Review 6 response flags.

## searchSiteOtherDeviceEvents

`GET /api/v1/sites/{site_id}/otherdevices/events/search` · sensitive read

Search Site Other Device Events. Required inputs include `path.site_id`. Review permissions and returned data. Review 6 response flags.

## searchSiteRogueEvents

`GET /api/v1/sites/{site_id}/rogues/events/search` · sensitive read

Search Site Rogue Events. Required inputs include `path.site_id`. Review permissions and returned data. Review 2 response flags.

## searchSiteServicePathEvents

`GET /api/v1/sites/{site_id}/services/events/search` · sensitive read

Search Site Service Path Events. Required inputs include `path.site_id`. Review permissions and returned data. Review 6 response flags.

## searchSiteSkyatpEvents

`GET /api/v1/sites/{site_id}/skyatp/events/search` · sensitive read

Search Site Skyatp Events. Required inputs include `path.site_id`. Review permissions and returned data. Review 6 response flags.

## searchSiteSwOrGwPorts

`GET /api/v1/sites/{site_id}/stats/ports/search` · sensitive read

Search Site Sw Or Gw Ports. Required inputs include `path.site_id`. Review permissions and returned data. Review 10 response flags.

## searchSiteSyntheticTest

`GET /api/v1/sites/{site_id}/synthetic_test/search` · sensitive read

Search Site Synthetic Test. Required inputs include `path.site_id`. Review permissions and returned data. Review 2 response flags.

## searchSiteSystemEvents

`GET /api/v1/sites/{site_id}/events/system/search` · sensitive read

Search Site System Events. Required inputs include `path.site_id`. Review permissions and returned data. Review 16 response flags.

## searchSiteVtepStats

`GET /api/v1/sites/{site_id}/stats/vtep_peers/search` · sensitive read

Search Site Vtep Stats. Required inputs include `path.site_id`. Review permissions and returned data. Review 8 response flags.

## searchSiteWanClientEvents

`GET /api/v1/sites/{site_id}/wan_clients/events/search` · sensitive read

Search Site Wan Client Events. Required inputs include `path.site_id`. Review permissions and returned data. Review 6 response flags.

## searchSiteWanClients

`GET /api/v1/sites/{site_id}/wan_clients/search` · sensitive read

Search Site Wan Clients. Required inputs include `path.site_id`. Review permissions and returned data. Review 8 response flags.

## searchSiteWanUsage

`GET /api/v1/sites/{site_id}/wan_usages/search` · sensitive read

Search Site Wan Usage. Required inputs include `path.site_id`. Review permissions and returned data. Review 4 response flags.

## searchSiteWebhooksDeliveries

`GET /api/v1/sites/{site_id}/webhooks/{webhook_id}/events/search` · sensitive read

Search Site Webhooks Deliveries. Required inputs include `path.site_id`, `path.webhook_id`. Review permissions and returned data. Review 6 response flags.

## searchSiteWiredClients

`GET /api/v1/sites/{site_id}/wired_clients/search` · sensitive read

Search Site Wired Clients. Required inputs include `path.site_id`. Review permissions and returned data. Review 12 response flags.

## searchSiteWirelessClientEvents

`GET /api/v1/sites/{site_id}/clients/events/search` · sensitive read

Search Site Wireless Client Events. Required inputs include `path.site_id`. Review permissions and returned data. Review 4 response flags.

## searchSiteWirelessClients

`GET /api/v1/sites/{site_id}/clients/search` · sensitive read

Search Site Wireless Clients. Required inputs include `path.site_id`. Review permissions and returned data. Review 24 response flags.

## searchSiteWirelessClientSessions

`GET /api/v1/sites/{site_id}/clients/sessions/search` · sensitive read

Search Site Wireless Client Sessions. Required inputs include `path.site_id`. Review permissions and returned data. Review 4 response flags.

## searchSiteZoneSessions

`GET /api/v1/sites/{site_id}/{zone_type}/visits/search` · scoped read

Search Site Zone Sessions. Required inputs include `path.site_id`, `path.zone_type`. Review permissions and returned data.

## sendOrgNacClientCoA

`POST /api/v1/orgs/{org_id}/nac_clients/{client_mac}/coa` · external or account effect

Send Org Nac Client Co A. Required inputs include `path.org_id`, `path.client_mac`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## sendSdkInviteEmail

`POST /api/v1/orgs/{org_id}/sdkinvites/{sdkinvite_id}/email` · external or account effect

Send Sdk Invite Email. Required inputs include `path.org_id`, `path.sdkinvite_id`. Confirmation applies to every item. Disable Retry On Fail.

## sendSdkInviteSms

`POST /api/v1/orgs/{org_id}/sdkinvites/{sdkinvite_id}/sms` · external or account effect

Send Sdk Invite Sms. Required inputs include `path.org_id`, `path.sdkinvite_id`. Confirmation applies to every item. Disable Retry On Fail.

## sendSiteDevicesArbitraryBleBeacon

`POST /api/v1/sites/{site_id}/devices/send_ble_beacon` · external or account effect

Send Site Devices Arbitrary Ble Beacon. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## sendSiteNacClientCoA

`POST /api/v1/sites/{site_id}/nac_clients/{client_mac}/coa` · external or account effect

Send Site Nac Client Co A. Required inputs include `path.site_id`, `path.client_mac`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## servicePingFromSsr

`POST /api/v1/sites/{site_id}/devices/{device_id}/service_ping` · operational disruption

Service Ping From Ssr. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## setOrgCustomBucket

`POST /api/v1/orgs/{org_id}/setting/pcap_bucket/setup` · change requiring review

Set Org Custom Bucket. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## setSiteDeviceIotPort

`PUT /api/v1/sites/{site_id}/devices/{device_id}/iot` · change requiring review

Set Site Device Iot Port. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## setSiteDevicesGbpTag

`POST /api/v1/sites/{site_id}/devices/gbp_tag` · change requiring review

Set Site Devices Gbp Tag. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## setSiteVcPort

`POST /api/v1/sites/{site_id}/devices/{device_id}/vc/vc_port` · change requiring review

Set Site Vc Port. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## setupOrgAtpIntegration

`POST /api/v1/orgs/{org_id}/setting/skyatp/setup` · change requiring review

Setup Org Atp Integration. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 4 response flags.

## setupOrgCradlepointConnectionToMist

`POST /api/v1/orgs/{org_id}/setting/cradlepoint/setup` · change requiring review

Setup Org Cradlepoint Connection To Mist. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## setupOrgJseIntegration

`POST /api/v1/orgs/{org_id}/setting/jse/setup` · change requiring review

Setup Org Jse Integration. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 4 response flags.

## setupOrgZscalerIntegration

`POST /api/v1/orgs/{org_id}/setting/zscaler/setup` · change requiring review

Setup Org Zscaler Integration. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## showSiteDeviceArpTable

`POST /api/v1/sites/{site_id}/devices/{device_id}/show_arp` · operational disruption

Show Site Device Arp Table. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## showSiteDeviceBgpSummary

`POST /api/v1/sites/{site_id}/devices/{device_id}/show_bgp_summary` · operational disruption

Show Site Device Bgp Summary. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## showSiteDeviceDhcpLeases

`POST /api/v1/sites/{site_id}/devices/{device_id}/show_dhcp_leases` · operational disruption

Show Site Device Dhcp Leases. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## showSiteDeviceDot1xTable

`POST /api/v1/sites/{site_id}/devices/{device_id}/show_dot1x` · operational disruption

Show Site Device Dot1x Table. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## showSiteDeviceEvpnDatabase

`POST /api/v1/sites/{site_id}/devices/{device_id}/show_evpn_database` · operational disruption

Show Site Device Evpn Database. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## showSiteDeviceForwardingTable

`POST /api/v1/sites/{site_id}/devices/{device_id}/show_forwarding_table` · operational disruption

Show Site Device Forwarding Table. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## showSiteDeviceMacTable

`POST /api/v1/sites/{site_id}/devices/{device_id}/show_mac_table` · operational disruption

Show Site Device Mac Table. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## showSiteGatewayOspfDatabase

`POST /api/v1/sites/{site_id}/devices/{device_id}/show_ospf_database` · operational disruption

Show Site Gateway Ospf Database. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## showSiteGatewayOspfInterfaces

`POST /api/v1/sites/{site_id}/devices/{device_id}/show_ospf_interfaces` · operational disruption

Show Site Gateway Ospf Interfaces. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## showSiteGatewayOspfNeighbors

`POST /api/v1/sites/{site_id}/devices/{device_id}/show_ospf_neighbors` · operational disruption

Show Site Gateway Ospf Neighbors. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## showSiteGatewayOspfSummary

`POST /api/v1/sites/{site_id}/devices/{device_id}/show_ospf_summary` · operational disruption

Show Site Gateway Ospf Summary. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## showSiteSsrAndSrxRoutes

`POST /api/v1/sites/{site_id}/devices/{device_id}/show_route` · operational disruption

Show Site Ssr And Srx Routes. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## showSiteSsrAndSrxSessions

`POST /api/v1/sites/{site_id}/devices/{device_id}/show_session` · operational disruption

Show Site Ssr And Srx Sessions. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## showSiteSsrServicePath

`POST /api/v1/sites/{site_id}/devices/{device_id}/show_service_path` · operational disruption

Show Site Ssr Service Path. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## startInstallerLocateDevice

`POST /api/v1/installer/orgs/{org_id}/devices/{device_mac}/locate` · operational disruption

Start Installer Locate Device. Required inputs include `path.org_id`, `path.device_mac`. Confirmation applies to every item. Disable Retry On Fail.

## startOrgPacketCapture

`POST /api/v1/orgs/{org_id}/pcaps/capture` · operational disruption

Start Org Packet Capture. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 6 response flags.

## startSiteApAutoOrientation

`POST /api/v1/sites/{site_id}/maps/{map_id}/auto_orient` · operational disruption

Start Site Ap Auto Orientation. Required inputs include `path.map_id`, `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## startSiteAutoMapAssignment

`POST /api/v1/sites/{site_id}/auto_map_assignment` · operational disruption

Start Site Auto Map Assignment. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## startSiteDeviceZigbeeEventTrail

`POST /api/v1/sites/{site_id}/devices/{device_id}/zigbee_event_trail` · operational disruption

Start Site Device Zigbee Event Trail. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## startSiteDeviceZigbeePacketTrail

`POST /api/v1/sites/{site_id}/devices/{device_id}/zigbee_packet_trail` · operational disruption

Start Site Device Zigbee Packet Trail. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## startSiteFlowCapture

`POST /api/v1/sites/{site_id}/flow_capture` · operational disruption

Start Site Flow Capture. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail. Review 6 response flags.

## startSiteLocateDevice

`POST /api/v1/sites/{site_id}/devices/{device_id}/locate` · operational disruption

Start Site Locate Device. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## startSiteMapAutoGeofence

`POST /api/v1/sites/{site_id}/maps/{map_id}/auto_geofences` · operational disruption

Start Site Map Auto Geofence. Required inputs include `path.map_id`, `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## startSiteMapAutoZone

`POST /api/v1/sites/{site_id}/maps/{map_id}/auto_zones` · operational disruption

Start Site Map Auto Zone. Required inputs include `path.map_id`, `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## startSiteMapsAutoGeofence

`POST /api/v1/sites/{site_id}/maps/auto_geofences` · operational disruption

Start Site Maps Auto Geofence. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## startSitePacketCapture

`POST /api/v1/sites/{site_id}/pcaps/capture` · operational disruption

Start Site Packet Capture. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail. Review 6 response flags.

## startSiteRecording

`POST /api/v1/sites/{site_id}/rfdiags` · operational disruption

Start Site Recording. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail. Review 12 response flags.

## startSiteSwitchRadiusSyntheticTest

`POST /api/v1/sites/{site_id}/devices/{device_id}/check_radius_server` · operational disruption

Start Site Switch Radius Synthetic Test. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## stopInstallerLocateDevice

`POST /api/v1/installer/orgs/{org_id}/devices/{device_mac}/unlocate` · operational disruption

Stop Installer Locate Device. Required inputs include `path.org_id`, `path.device_mac`. Confirmation applies to every item. Disable Retry On Fail.

## stopOrgPacketCapture

`DELETE /api/v1/orgs/{org_id}/pcaps/capture` · destructive

Stop Org Packet Capture. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## stopSiteDeviceZigbeeJoin

`DELETE /api/v1/sites/{site_id}/devices/{device_id}/zigbee_join` · destructive

Stop Site Device Zigbee Join. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## stopSiteFlowCapture

`DELETE /api/v1/sites/{site_id}/flow_capture` · destructive

Stop Site Flow Capture. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## stopSiteLocateDevice

`POST /api/v1/sites/{site_id}/devices/{device_id}/unlocate` · operational disruption

Stop Site Locate Device. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## stopSitePacketCapture

`DELETE /api/v1/sites/{site_id}/pcaps/capture` · destructive

Stop Site Packet Capture. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## stopSiteRfdiagRecording

`POST /api/v1/sites/{site_id}/rfdiags/{rfdiag_id}/stop` · operational disruption

Stop Site Rfdiag Recording. Required inputs include `path.site_id`, `path.rfdiag_id`. Confirmation applies to every item. Disable Retry On Fail.

## submitSiteMarvisConfigFeedback

`POST /api/v1/sites/{site_id}/marvis_configs/{id}/feedback` · change requiring review

Submit Site Marvis Config Feedback. Required inputs include `path.site_id`, `path.id`, `body`. Confirmation applies to every item. Disable Retry On Fail.

## subscribeOrgAlarmsReports

`POST /api/v1/orgs/{org_id}/subscriptions` · external or account effect

Subscribe Org Alarms Reports. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## SubscribeSiteAlarms

`POST /api/v1/sites/{site_id}/subscriptions` · external or account effect

Subscribe Site Alarms. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## suppressOrgAlarm

`POST /api/v1/orgs/{org_id}/alarmtemplates/suppress` · change requiring review

Suppress Org Alarm. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## syncOrgCradlepointRouters

`POST /api/v1/orgs/{org_id}/setting/cradlepoint/sync` · external or account effect

Sync Org Cradlepoint Routers. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## testOrgCradlepointConnection

`GET /api/v1/orgs/{org_id}/setting/cradlepoint/setup` · external or account effect

Test Org Cradlepoint Connection. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 7 response flags.

## testSiteSsrDnsResolution

`POST /api/v1/sites/{site_id}/devices/{device_id}/resolve_dns` · operational disruption

Test Site Ssr Dns Resolution. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## testSiteWlanSmsGlobal

`POST /api/v1/utils/test_smsglobal` · external or account effect

Test Site Wlan Sms Global. Confirmation applies to every item. Disable Retry On Fail.

## testSiteWlanTelstraSetup

`POST /api/v1/utils/test_telstra` · change requiring review

Test Site Wlan Telstra Setup. Confirmation applies to every item. Disable Retry On Fail.

## testSiteWlanTwilioSetup

`POST /api/v1/utils/test_twilio` · change requiring review

Test Site Wlan Twilio Setup. Confirmation applies to every item. Disable Retry On Fail.

## toogleSiteDeviceVcRoutingEnginesRole

`POST /api/v1/sites/{site_id}/devices/{device_id}/vc/switch_master` · operational disruption

Toogle Site Device Vc Routing Engines Role. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## tracerouteFromDevice

`POST /api/v1/sites/{site_id}/devices/{device_id}/traceroute` · operational disruption

Traceroute From Device. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## triggerSiteDeviceSyntheticTest

`POST /api/v1/sites/{site_id}/devices/{device_id}/synthetic_test` · operational disruption

Trigger Site Device Synthetic Test. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## triggerSiteSyntheticTest

`POST /api/v1/sites/{site_id}/synthetic_test` · operational disruption

Trigger Site Synthetic Test. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## troubleshootOrg

`GET /api/v1/orgs/{org_id}/troubleshoot` · sensitive read

Troubleshoot Org. Required inputs include `path.org_id`. Review permissions and returned data. Review 2 response flags.

## troubleshootSiteCall

`GET /api/v1/sites/{site_id}/stats/calls/client/{client_mac}/troubleshoot` · sensitive read

Troubleshoot Site Call. Required inputs include `path.site_id`, `path.client_mac`, `query.meeting_id`. Review permissions and returned data. Review 2 response flags.

## truncateOrgCrlFile

`POST /api/v1/orgs/{org_id}/crl/truncate` · destructive

Truncate Org Crl File. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## twoFactor

`POST /api/v1/login/two_factor` · change requiring review

Two Factor. Confirmation applies to every item. Disable Retry On Fail.

## udpateOrgAtpAllowedList

`PUT /api/v1/orgs/{org_id}/setting/skyatp/secintel_allowlist` · change requiring review

Udpate Org Atp Allowed List. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 6 response flags.

## udpateOrgAtpBlockedList

`PUT /api/v1/orgs/{org_id}/setting/skyatp/secintel_blocklist` · change requiring review

Udpate Org Atp Blocked List. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 6 response flags.

## udpateOrgAtpIntegration

`PUT /api/v1/orgs/{org_id}/setting/skyatp/setup` · change requiring review

Udpate Org Atp Integration. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 4 response flags.

## unackOrgAllAlarms

`POST /api/v1/orgs/{org_id}/alarms/unack_all` · change requiring review

Unack Org All Alarms. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## unackOrgMultipleAlarms

`POST /api/v1/orgs/{org_id}/alarms/unack` · change requiring review

Unack Org Multiple Alarms. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## unackSiteAlarm

`POST /api/v1/sites/{site_id}/alarms/{alarm_id}/unack` · change requiring review

Unack Site Alarm. Required inputs include `path.site_id`, `path.alarm_id`. Confirmation applies to every item. Disable Retry On Fail.

## unackSiteAllAlarms

`POST /api/v1/sites/{site_id}/alarms/unack_all` · change requiring review

Unack Site All Alarms. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## unackSiteMultipleAlarms

`POST /api/v1/sites/{site_id}/alarms/unack` · change requiring review

Unack Site Multiple Alarms. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## unassignInstallerRecentlyClaimedDevice

`DELETE /api/v1/installer/orgs/{org_id}/devices/{device_mac}` · destructive

Unassign Installer Recently Claimed Device. Required inputs include `path.org_id`, `path.device_mac`. Confirmation applies to every item. Disable Retry On Fail.

## unassignOrgDeviceProfile

`POST /api/v1/orgs/{org_id}/deviceprofiles/{deviceprofile_id}/unassign` · operational disruption

Unassign Org Device Profile. Required inputs include `path.org_id`, `path.deviceprofile_id`. Confirmation applies to every item. Disable Retry On Fail.

## unassignOrgMxEdgeFromSite

`POST /api/v1/orgs/{org_id}/mxedges/unassign` · operational disruption

Unassign Org Mx Edge From Site. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## unauthorizeSiteMultipleClients

`POST /api/v1/sites/{site_id}/clients/unauthorize` · change requiring review

Unauthorize Site Multiple Clients. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## unauthorizeSiteWirelessClient

`POST /api/v1/sites/{site_id}/clients/{client_mac}/unauthorize` · change requiring review

Unauthorize Site Wireless Client. Required inputs include `path.site_id`, `path.client_mac`. Confirmation applies to every item. Disable Retry On Fail.

## uninviteMspAdmin

`DELETE /api/v1/msps/{msp_id}/invites/{invite_id}` · destructive

Uninvite Msp Admin. Required inputs include `path.msp_id`, `path.invite_id`. Confirmation applies to every item. Disable Retry On Fail.

## uninviteOrgAdmin

`DELETE /api/v1/orgs/{org_id}/invites/{invite_id}` · destructive

Uninvite Org Admin. Required inputs include `path.org_id`, `path.invite_id`. Confirmation applies to every item. Disable Retry On Fail.

## unlinkOauth2Provider

`DELETE /api/v1/login/oauth/{provider}` · destructive

Unlink Oauth2 Provider. Required inputs include `path.provider`. Confirmation applies to every item. Disable Retry On Fail.

## unlinkOrgFromJuniperCustomerId

`DELETE /api/v1/orgs/{org_id}/setting/juniper/unlink_account` · destructive

Unlink Org From Juniper Customer Id. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## unregisterOrgMxEdge

`POST /api/v1/orgs/{org_id}/mxedges/{mxedge_id}/unregister` · external or account effect

Unregister Org Mx Edge. Required inputs include `path.org_id`, `path.mxedge_id`. Confirmation applies to every item. Disable Retry On Fail.

## unsubscribeOrgAlarmsReports

`DELETE /api/v1/orgs/{org_id}/subscriptions` · destructive

Unsubscribe Org Alarms Reports. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## UnsubscribeSiteAlarms

`DELETE /api/v1/sites/{site_id}/subscriptions` · destructive

Unsubscribe Site Alarms. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## unsuppressOrgSuppressedAlarms

`DELETE /api/v1/orgs/{org_id}/alarmtemplates/suppress` · destructive

Unsuppress Org Suppressed Alarms. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## updateApiToken

`PUT /api/v1/self/apitokens/{apitoken_id}` · change requiring review

Update Api Token. Required inputs include `path.apitoken_id`. Confirmation applies to every item. Disable Retry On Fail. Review 5 response flags.

## updateInstallerMap

`PUT /api/v1/installer/orgs/{org_id}/sites/{site_name}/maps/{map_id}` · change requiring review

Update Installer Map. Required inputs include `path.org_id`, `path.site_name`, `path.map_id`. Confirmation applies to every item. Disable Retry On Fail. Review 38 response flags.

## updateInstallerVirtualChassisMember

`PUT /api/v1/installer/orgs/{org_id}/devices/{fpc0_mac}/vc` · change requiring review

Update Installer Virtual Chassis Member. Required inputs include `path.org_id`, `path.fpc0_mac`. Confirmation applies to every item. Disable Retry On Fail. Review 16 response flags.

## updateMsp

`PUT /api/v1/msps/{msp_id}` · change requiring review

Update Msp. Required inputs include `path.msp_id`. Confirmation applies to every item. Disable Retry On Fail. Review 6 response flags.

## updateMspAdmin

`PUT /api/v1/msps/{msp_id}/admins/{admin_id}` · change requiring review

Update Msp Admin. Required inputs include `path.msp_id`, `path.admin_id`. Confirmation applies to every item. Disable Retry On Fail. Review 20 response flags.

## updateMspAdminInvite

`PUT /api/v1/msps/{msp_id}/invites/{invite_id}` · external or account effect

Update Msp Admin Invite. Required inputs include `path.msp_id`, `path.invite_id`. Confirmation applies to every item. Disable Retry On Fail. Review 20 response flags.

## updateMspOrg

`PUT /api/v1/msps/{msp_id}/orgs/{org_id}` · change requiring review

Update Msp Org. Required inputs include `path.msp_id`, `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 6 response flags.

## updateMspOrgGroup

`PUT /api/v1/msps/{msp_id}/orggroups/{orggroup_id}` · change requiring review

Update Msp Org Group. Required inputs include `path.msp_id`, `path.orggroup_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## updateMspSso

`PUT /api/v1/msps/{msp_id}/ssos/{sso_id}` · change requiring review

Update Msp Sso. Required inputs include `path.msp_id`, `path.sso_id`. Confirmation applies to every item. Disable Retry On Fail. Review 32 response flags.

## updateMspSsoRole

`PUT /api/v1/msps/{msp_id}/ssoroles/{ssorole_id}` · change requiring review

Update Msp Sso Role. Required inputs include `path.msp_id`, `path.ssorole_id`. Confirmation applies to every item. Disable Retry On Fail. Review 4 response flags.

## updateOrg

`PUT /api/v1/orgs/{org_id}` · change requiring review

Update Org. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 6 response flags.

## updateOrgAAMWProfile

`PUT /api/v1/orgs/{org_id}/aamwprofiles/{aamwprofile_id}` · change requiring review

Update Org AAMW Profile. Required inputs include `path.org_id`, `path.aamwprofile_id`. Confirmation applies to every item. Disable Retry On Fail. Review 3 response flags.

## updateOrgAdmin

`PUT /api/v1/orgs/{org_id}/admins/{admin_id}` · change requiring review

Update Org Admin. Required inputs include `path.org_id`, `path.admin_id`. Confirmation applies to every item. Disable Retry On Fail. Review 20 response flags.

## updateOrgAdminInvite

`PUT /api/v1/orgs/{org_id}/invites/{invite_id}` · external or account effect

Update Org Admin Invite. Required inputs include `path.org_id`, `path.invite_id`. Confirmation applies to every item. Disable Retry On Fail.

## updateOrgAlarmTemplate

`PUT /api/v1/orgs/{org_id}/alarmtemplates/{alarmtemplate_id}` · change requiring review

Update Org Alarm Template. Required inputs include `path.org_id`, `path.alarmtemplate_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## updateOrgAntivirusProfile

`PUT /api/v1/orgs/{org_id}/avprofiles/{avprofile_id}` · change requiring review

Update Org Antivirus Profile. Required inputs include `path.org_id`, `path.avprofile_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## updateOrgApiToken

`PUT /api/v1/orgs/{org_id}/apitokens/{apitoken_id}` · change requiring review

Update Org Api Token. Required inputs include `path.org_id`, `path.apitoken_id`. Confirmation applies to every item. Disable Retry On Fail. Review 1 response flags.

## updateOrgAptemplate

`PUT /api/v1/orgs/{org_id}/aptemplates/{aptemplate_id}` · change requiring review

Update Org Aptemplate. Required inputs include `path.org_id`, `path.aptemplate_id`. Confirmation applies to every item. Disable Retry On Fail. Review 26 response flags.

## updateOrgAsset

`PUT /api/v1/orgs/{org_id}/assets/{asset_id}` · change requiring review

Update Org Asset. Required inputs include `path.org_id`, `path.asset_id`. Confirmation applies to every item. Disable Retry On Fail. Review 4 response flags.

## updateOrgAssetFilter

`PUT /api/v1/orgs/{org_id}/assetfilters/{assetfilter_id}` · change requiring review

Update Org Asset Filter. Required inputs include `path.org_id`, `path.assetfilter_id`. Confirmation applies to every item. Disable Retry On Fail. Review 6 response flags.

## updateOrgCradlepointConnectionToMist

`PUT /api/v1/orgs/{org_id}/setting/cradlepoint/setup` · change requiring review

Update Org Cradlepoint Connection To Mist. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## updateOrgDeviceProfile

`PUT /api/v1/orgs/{org_id}/deviceprofiles/{deviceprofile_id}` · change requiring review

Update Org Device Profile. Required inputs include `path.org_id`, `path.deviceprofile_id`. Confirmation applies to every item. Disable Retry On Fail. Review 336 response flags.

## updateOrgEvpnTopology

`PUT /api/v1/orgs/{org_id}/evpn_topologies/{evpn_topology_id}` · change requiring review

Update Org Evpn Topology. Required inputs include `path.org_id`, `path.evpn_topology_id`. Confirmation applies to every item. Disable Retry On Fail. Review 50 response flags.

## updateOrgGatewayTemplate

`PUT /api/v1/orgs/{org_id}/gatewaytemplates/{gatewaytemplate_id}` · change requiring review

Update Org Gateway Template. Required inputs include `path.org_id`, `path.gatewaytemplate_id`. Confirmation applies to every item. Disable Retry On Fail. Review 206 response flags.

## updateOrgGuestAuthorization

`PUT /api/v1/orgs/{org_id}/guests/{guest_mac}` · change requiring review

Update Org Guest Authorization. Required inputs include `path.org_id`, `path.guest_mac`. Confirmation applies to every item. Disable Retry On Fail. Review 14 response flags.

## updateOrgIdpProfile

`PUT /api/v1/orgs/{org_id}/idpprofiles/{idpprofile_id}` · change requiring review

Update Org Idp Profile. Required inputs include `path.org_id`, `path.idpprofile_id`. Confirmation applies to every item. Disable Retry On Fail. Review 6 response flags.

## updateOrgInventoryAssignment

`PUT /api/v1/orgs/{org_id}/inventory` · change requiring review

Update Org Inventory Assignment. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## updateOrgInventoryModel

`POST /api/v1/orgs/{org_id}/inventory/update_model` · change requiring review

Update Org Inventory Model. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## updateOrgMarvisClientInvite

`PUT /api/v1/orgs/{org_id}/marvisinvites/{marvisinvite_id}` · external or account effect

Update Org Marvis Client Invite. Required inputs include `path.org_id`, `path.marvisinvite_id`. Confirmation applies to every item. Disable Retry On Fail. Review 6 response flags.

## updateOrgMistScep

`PUT /api/v1/orgs/{org_id}/setting/mist_scep` · change requiring review

Update Org Mist Scep. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 8 response flags.

## updateOrgMultiplePsks

`PUT /api/v1/orgs/{org_id}/psks` · change requiring review

Update Org Multiple Psks. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 15 response flags.

## updateOrgMultipleUserMacs

`PUT /api/v1/orgs/{org_id}/usermacs` · change requiring review

Update Org Multiple User Macs. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## updateOrgMxEdge

`PUT /api/v1/orgs/{org_id}/mxedges/{mxedge_id}` · change requiring review

Update Org Mx Edge. Required inputs include `path.org_id`, `path.mxedge_id`. Confirmation applies to every item. Disable Retry On Fail. Review 38 response flags.

## updateOrgMxEdgeCluster

`PUT /api/v1/orgs/{org_id}/mxclusters/{mxcluster_id}` · change requiring review

Update Org Mx Edge Cluster. Required inputs include `path.org_id`, `path.mxcluster_id`. Confirmation applies to every item. Disable Retry On Fail. Review 26 response flags.

## updateOrgMxEdgeUpgrade

`PUT /api/v1/orgs/{org_id}/mxedges/upgrade/{upgrade_id}` · change requiring review

Update Org Mx Edge Upgrade. Required inputs include `path.org_id`, `path.upgrade_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## updateOrgMxTunnel

`PUT /api/v1/orgs/{org_id}/mxtunnels/{mxtunnel_id}` · change requiring review

Update Org Mx Tunnel. Required inputs include `path.org_id`, `path.mxtunnel_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## updateOrgNacPortal

`PUT /api/v1/orgs/{org_id}/nacportals/{nacportal_id}` · change requiring review

Update Org Nac Portal. Required inputs include `path.org_id`, `path.nacportal_id`. Confirmation applies to every item. Disable Retry On Fail. Review 28 response flags.

## updateOrgNacPortalTemplate

`PUT /api/v1/orgs/{org_id}/nacportals/{nacportal_id}/portal_template` · change requiring review

Update Org Nac Portal Template. Required inputs include `path.org_id`, `path.nacportal_id`. Confirmation applies to every item. Disable Retry On Fail.

## updateOrgNacRule

`PUT /api/v1/orgs/{org_id}/nacrules/{nacrule_id}` · change requiring review

Update Org Nac Rule. Required inputs include `path.org_id`, `path.nacrule_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## updateOrgNacTag

`PUT /api/v1/orgs/{org_id}/nactags/{nactag_id}` · change requiring review

Update Org Nac Tag. Required inputs include `path.org_id`, `path.nactag_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## updateOrgNetwork

`PUT /api/v1/orgs/{org_id}/networks/{network_id}` · change requiring review

Update Org Network. Required inputs include `path.org_id`, `path.network_id`. Confirmation applies to every item. Disable Retry On Fail. Review 26 response flags.

## updateOrgNetworkTemplate

`PUT /api/v1/orgs/{org_id}/networktemplates/{networktemplate_id}` · change requiring review

Update Org Network Template. Required inputs include `path.org_id`, `path.networktemplate_id`. Confirmation applies to every item. Disable Retry On Fail. Review 70 response flags.

## updateOrgOauthAppAccount

`PUT /api/v1/orgs/{org_id}/setting/{app_name}/link_accounts/{account_id}` · external or account effect

Update Org Oauth App Account. Required inputs include `path.org_id`, `path.app_name`, `path.account_id`. Confirmation applies to every item. Disable Retry On Fail. Review 4 response flags.

## updateOrgOtherDevice

`PUT /api/v1/orgs/{org_id}/otherdevices/{device_mac}` · change requiring review

Update Org Other Device. Required inputs include `path.org_id`, `path.device_mac`. Confirmation applies to every item. Disable Retry On Fail.

## updateOrgOtherDevices

`PUT /api/v1/orgs/{org_id}/otherdevices` · change requiring review

Update Org Other Devices. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## updateOrgPsk

`PUT /api/v1/orgs/{org_id}/psks/{psk_id}` · change requiring review

Update Org Psk. Required inputs include `path.org_id`, `path.psk_id`. Confirmation applies to every item. Disable Retry On Fail. Review 15 response flags.

## updateOrgPskPortal

`PUT /api/v1/orgs/{org_id}/pskportals/{pskportal_id}` · change requiring review

Update Org Psk Portal. Required inputs include `path.org_id`, `path.pskportal_id`. Confirmation applies to every item. Disable Retry On Fail. Review 19 response flags.

## updateOrgPskPortalTemplate

`PUT /api/v1/orgs/{org_id}/pskportals/{pskportal_id}/portal_template` · change requiring review

Update Org Psk Portal Template. Required inputs include `path.org_id`, `path.pskportal_id`. Confirmation applies to every item. Disable Retry On Fail. Review 1 response flags.

## updateOrgRfTemplate

`PUT /api/v1/orgs/{org_id}/rftemplates/{rftemplate_id}` · change requiring review

Update Org Rf Template. Required inputs include `path.org_id`, `path.rftemplate_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## updateOrgSecIntelProfile

`PUT /api/v1/orgs/{org_id}/secintelprofiles/{secintelprofile_id}` · change requiring review

Update Org Sec Intel Profile. Required inputs include `path.org_id`, `path.secintelprofile_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## updateOrgSecPolicy

`PUT /api/v1/orgs/{org_id}/secpolicies/{secpolicy_id}` · change requiring review

Update Org Sec Policy. Required inputs include `path.org_id`, `path.secpolicy_id`. Confirmation applies to every item. Disable Retry On Fail. Review 108 response flags.

## updateOrgSecurityZone

`PUT /api/v1/orgs/{org_id}/securityzones/{securityzone_id}` · change requiring review

Update Org Security Zone. Required inputs include `path.org_id`, `path.securityzone_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## updateOrgService

`PUT /api/v1/orgs/{org_id}/services/{service_id}` · change requiring review

Update Org Service. Required inputs include `path.org_id`, `path.service_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## updateOrgServicePolicy

`PUT /api/v1/orgs/{org_id}/servicepolicies/{servicepolicy_id}` · change requiring review

Update Org Service Policy. Required inputs include `path.org_id`, `path.servicepolicy_id`. Confirmation applies to every item. Disable Retry On Fail. Review 4 response flags.

## updateOrgSettings

`PUT /api/v1/orgs/{org_id}/setting` · change requiring review

Update Org Settings. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 33 response flags.

## updateOrgSiteGroup

`PUT /api/v1/orgs/{org_id}/sitegroups/{sitegroup_id}` · change requiring review

Update Org Site Group. Required inputs include `path.org_id`, `path.sitegroup_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## updateOrgSiteTemplate

`PUT /api/v1/orgs/{org_id}/sitetemplates/{sitetemplate_id}` · change requiring review

Update Org Site Template. Required inputs include `path.org_id`, `path.sitetemplate_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## updateOrgSso

`PUT /api/v1/orgs/{org_id}/ssos/{sso_id}` · change requiring review

Update Org Sso. Required inputs include `path.org_id`, `path.sso_id`. Confirmation applies to every item. Disable Retry On Fail. Review 32 response flags.

## updateOrgSsoRole

`PUT /api/v1/orgs/{org_id}/ssoroles/{ssorole_id}` · change requiring review

Update Org Sso Role. Required inputs include `path.org_id`, `path.ssorole_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## updateOrgTemplate

`PUT /api/v1/orgs/{org_id}/templates/{template_id}` · change requiring review

Update Org Template. Required inputs include `path.org_id`, `path.template_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## updateOrgTicket

`PUT /api/v1/orgs/{org_id}/tickets/{ticket_id}` · external or account effect

Update Org Ticket. Required inputs include `path.org_id`, `path.ticket_id`. Confirmation applies to every item. Disable Retry On Fail. Review 10 response flags.

## updateOrgUiSetting

`POST /api/v1/orgs/{org_id}/uisettings/{uisetting_id}` · change requiring review

Update Org Ui Setting. Required inputs include `path.org_id`, `path.uisetting_id`. Confirmation applies to every item. Disable Retry On Fail. Review 4 response flags.

## updateOrgUserMac

`PUT /api/v1/orgs/{org_id}/usermacs/{usermac_id}` · change requiring review

Update Org User Mac. Required inputs include `path.org_id`, `path.usermac_id`. Confirmation applies to every item. Disable Retry On Fail. Review 6 response flags.

## updateOrgVpn

`PUT /api/v1/orgs/{org_id}/vpns/{vpn_id}` · change requiring review

Update Org Vpn. Required inputs include `path.org_id`, `path.vpn_id`. Confirmation applies to every item. Disable Retry On Fail. Review 4 response flags.

## updateOrgWebhook

`PUT /api/v1/orgs/{org_id}/webhooks/{webhook_id}` · external or account effect

Update Org Webhook. Required inputs include `path.org_id`, `path.webhook_id`. Confirmation applies to every item. Disable Retry On Fail. Review 22 response flags.

## updateOrgWlan

`PUT /api/v1/orgs/{org_id}/wlans/{wlan_id}` · change requiring review

Update Org Wlan. Required inputs include `path.org_id`, `path.wlan_id`. Confirmation applies to every item. Disable Retry On Fail. Review 106 response flags.

## updateOrgWlanPortalTemplate

`PUT /api/v1/orgs/{org_id}/wlans/{wlan_id}/portal_template` · change requiring review

Update Org Wlan Portal Template. Required inputs include `path.org_id`, `path.wlan_id`. Confirmation applies to every item. Disable Retry On Fail. Review 76 response flags.

## updateOrgWxRule

`PUT /api/v1/orgs/{org_id}/wxrules/{wxrule_id}` · change requiring review

Update Org Wx Rule. Required inputs include `path.org_id`, `path.wxrule_id`. Confirmation applies to every item. Disable Retry On Fail.

## updateOrgWxTag

`PUT /api/v1/orgs/{org_id}/wxtags/{wxtag_id}` · change requiring review

Update Org Wx Tag. Required inputs include `path.org_id`, `path.wxtag_id`. Confirmation applies to every item. Disable Retry On Fail. Review 6 response flags.

## updateOrgWxTunnel

`PUT /api/v1/orgs/{org_id}/wxtunnels/{wxtunnel_id}` · change requiring review

Update Org Wx Tunnel. Required inputs include `path.org_id`, `path.wxtunnel_id`. Confirmation applies to every item. Disable Retry On Fail. Review 10 response flags.

## updateOrgZonePolicy

`PUT /api/v1/orgs/{org_id}/zonepolicies/{zonepolicy_id}` · change requiring review

Update Org Zone Policy. Required inputs include `path.org_id`, `path.zonepolicy_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## updateSdkClient

`PUT /api/v1/orgs/{org_id}/sdkclients/{sdkclient_id}` · change requiring review

Update Sdk Client. Required inputs include `path.org_id`, `path.sdkclient_id`. Confirmation applies to every item. Disable Retry On Fail.

## updateSdkInvite

`PUT /api/v1/orgs/{org_id}/sdkinvites/{sdkinvite_id}` · external or account effect

Update Sdk Invite. Required inputs include `path.org_id`, `path.sdkinvite_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## updateSdkTemplate

`PUT /api/v1/orgs/{org_id}/sdktemplates/{sdktemplate_id}` · change requiring review

Update Sdk Template. Required inputs include `path.org_id`, `path.sdktemplate_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## updateSelf

`PUT /api/v1/self` · change requiring review

Update Self. Confirmation applies to every item. Disable Retry On Fail. Review 20 response flags.

## updateSelfEmail

`POST /api/v1/self/update` · external or account effect

Update Self Email. Confirmation applies to every item. Disable Retry On Fail.

## updateSiteAsset

`PUT /api/v1/sites/{site_id}/assets/{asset_id}` · change requiring review

Update Site Asset. Required inputs include `path.site_id`, `path.asset_id`. Confirmation applies to every item. Disable Retry On Fail. Review 4 response flags.

## updateSiteAssetFilter

`PUT /api/v1/sites/{site_id}/assetfilters/{assetfilter_id}` · change requiring review

Update Site Asset Filter. Required inputs include `path.site_id`, `path.assetfilter_id`. Confirmation applies to every item. Disable Retry On Fail. Review 6 response flags.

## updateSiteBeacon

`PUT /api/v1/sites/{site_id}/beacons/{beacon_id}` · change requiring review

Update Site Beacon. Required inputs include `path.site_id`, `path.beacon_id`. Confirmation applies to every item. Disable Retry On Fail. Review 10 response flags.

## updateSiteDevice

`PUT /api/v1/sites/{site_id}/devices/{device_id}` · change requiring review

Update Site Device. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail. Review 358 response flags.

## updateSiteEvpnTopology

`PUT /api/v1/sites/{site_id}/evpn_topologies/{evpn_topology_id}` · change requiring review

Update Site Evpn Topology. Required inputs include `path.site_id`, `path.evpn_topology_id`. Confirmation applies to every item. Disable Retry On Fail. Review 50 response flags.

## updateSiteGuestAuthorization

`PUT /api/v1/sites/{site_id}/guests/{guest_mac}` · change requiring review

Update Site Guest Authorization. Required inputs include `path.site_id`, `path.guest_mac`. Confirmation applies to every item. Disable Retry On Fail. Review 14 response flags.

## updateSiteInfo

`PUT /api/v1/sites/{site_id}` · change requiring review

Update Site Info. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail. Review 8 response flags.

## updateSiteLocalSwitchPortConfig

`PUT /api/v1/sites/{site_id}/devices/{device_id}/local_port_config` · change requiring review

Update Site Local Switch Port Config. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## updateSiteMap

`PUT /api/v1/sites/{site_id}/maps/{map_id}` · change requiring review

Update Site Map. Required inputs include `path.site_id`, `path.map_id`. Confirmation applies to every item. Disable Retry On Fail. Review 38 response flags.

## updateSiteMapStack

`PUT /api/v1/sites/{site_id}/mapstacks/{mapstack_id}` · change requiring review

Update Site Map Stack. Required inputs include `path.site_id`, `path.mapstack_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## updateSiteMultiplePsks

`PUT /api/v1/sites/{site_id}/psks` · change requiring review

Update Site Multiple Psks. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail. Review 15 response flags.

## updateSiteMxEdge

`PUT /api/v1/sites/{site_id}/mxedges/{mxedge_id}` · change requiring review

Update Site Mx Edge. Required inputs include `path.site_id`, `path.mxedge_id`. Confirmation applies to every item. Disable Retry On Fail. Review 38 response flags.

## updateSiteMxEdgeUpgrade

`PUT /api/v1/sites/{site_id}/mxedges/upgrade/{upgrade_id}` · change requiring review

Update Site Mx Edge Upgrade. Required inputs include `path.site_id`, `path.upgrade_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## updateSitePacketCapture

`PUT /api/v1/sites/{site_id}/pcaps/{pcap_id}` · change requiring review

Update Site Packet Capture. Required inputs include `path.site_id`, `path.pcap_id`. Confirmation applies to every item. Disable Retry On Fail.

## updateSitePsk

`PUT /api/v1/sites/{site_id}/psks/{psk_id}` · change requiring review

Update Site Psk. Required inputs include `path.site_id`, `path.psk_id`. Confirmation applies to every item. Disable Retry On Fail. Review 15 response flags.

## updateSiteRfdiagRecording

`PUT /api/v1/sites/{site_id}/rfdiags/{rfdiag_id}` · change requiring review

Update Site Rfdiag Recording. Required inputs include `path.site_id`, `path.rfdiag_id`. Confirmation applies to every item. Disable Retry On Fail. Review 12 response flags.

## updateSiteRssiZone

`PUT /api/v1/sites/{site_id}/rssizones/{rssizone_id}` · change requiring review

Update Site Rssi Zone. Required inputs include `path.site_id`, `path.rssizone_id`. Confirmation applies to every item. Disable Retry On Fail. Review 2 response flags.

## updateSiteSettings

`PUT /api/v1/sites/{site_id}/setting` · change requiring review

Update Site Settings. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail. Review 632 response flags.

## updateSiteSleThreshold

`PUT /api/v1/sites/{site_id}/sle/{scope}/{scope_id}/metric/{metric}/threshold` · change requiring review

Update Site Sle Threshold. Required inputs include `path.site_id`, `path.scope`, `path.scope_id`, `path.metric`. Confirmation applies to every item. Disable Retry On Fail.

## updateSiteUiSetting

`POST /api/v1/sites/{site_id}/uisettings/{uisetting_id}` · change requiring review

Update Site Ui Setting. Required inputs include `path.site_id`, `path.uisetting_id`. Confirmation applies to every item. Disable Retry On Fail. Review 8 response flags.

## updateSiteVBeacon

`PUT /api/v1/sites/{site_id}/vbeacons/{vbeacon_id}` · change requiring review

Update Site V Beacon. Required inputs include `path.site_id`, `path.vbeacon_id`. Confirmation applies to every item. Disable Retry On Fail. Review 10 response flags.

## updateSiteVirtualChassisMember

`PUT /api/v1/sites/{site_id}/devices/{device_id}/vc` · change requiring review

Update Site Virtual Chassis Member. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## updateSiteWebhook

`PUT /api/v1/sites/{site_id}/webhooks/{webhook_id}` · external or account effect

Update Site Webhook. Required inputs include `path.site_id`, `path.webhook_id`. Confirmation applies to every item. Disable Retry On Fail. Review 22 response flags.

## updateSiteWlan

`PUT /api/v1/sites/{site_id}/wlans/{wlan_id}` · change requiring review

Update Site Wlan. Required inputs include `path.site_id`, `path.wlan_id`. Confirmation applies to every item. Disable Retry On Fail. Review 106 response flags.

## updateSiteWlanPortalTemplate

`PUT /api/v1/sites/{site_id}/wlans/{wlan_id}/portal_template` · change requiring review

Update Site Wlan Portal Template. Required inputs include `path.site_id`, `path.wlan_id`. Confirmation applies to every item. Disable Retry On Fail. Review 76 response flags.

## updateSiteWxRule

`PUT /api/v1/sites/{site_id}/wxrules/{wxrule_id}` · change requiring review

Update Site Wx Rule. Required inputs include `path.site_id`, `path.wxrule_id`. Confirmation applies to every item. Disable Retry On Fail.

## updateSiteWxTag

`PUT /api/v1/sites/{site_id}/wxtags/{wxtag_id}` · change requiring review

Update Site Wx Tag. Required inputs include `path.site_id`, `path.wxtag_id`. Confirmation applies to every item. Disable Retry On Fail. Review 6 response flags.

## updateSiteWxTunnel

`PUT /api/v1/sites/{site_id}/wxtunnels/{wxtunnel_id}` · change requiring review

Update Site Wx Tunnel. Required inputs include `path.site_id`, `path.wxtunnel_id`. Confirmation applies to every item. Disable Retry On Fail. Review 10 response flags.

## updateSiteZone

`PUT /api/v1/sites/{site_id}/zones/{zone_id}` · change requiring review

Update Site Zone. Required inputs include `path.site_id`, `path.zone_id`. Confirmation applies to every item. Disable Retry On Fail. Review 6 response flags.

## upgradeDevice

`POST /api/v1/sites/{site_id}/devices/{device_id}/upgrade` · operational disruption

Upgrade Device. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## upgradeDeviceBios

`POST /api/v1/sites/{site_id}/devices/{device_id}/upgrade_bios` · operational disruption

Upgrade Device Bios. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## upgradeDeviceFPGA

`POST /api/v1/sites/{site_id}/devices/{device_id}/upgrade_fpga` · operational disruption

Upgrade Device FPGA. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## upgradeOrgDevices

`POST /api/v1/orgs/{org_id}/devices/upgrade` · operational disruption

Upgrade Org Devices. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## upgradeOrgJsiDevice

`POST /api/v1/orgs/{org_id}/jsi/devices/{device_mac}/upgrade` · operational disruption

Upgrade Org Jsi Device. Required inputs include `path.org_id`, `path.device_mac`. Confirmation applies to every item. Disable Retry On Fail.

## upgradeOrgMxEdges

`POST /api/v1/orgs/{org_id}/mxedges/upgrade` · operational disruption

Upgrade Org Mx Edges. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## upgradeOrgSsrs

`POST /api/v1/orgs/{org_id}/ssr/upgrade` · operational disruption

Upgrade Org Ssrs. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## upgradeSiteDevices

`POST /api/v1/sites/{site_id}/devices/upgrade` · operational disruption

Upgrade Site Devices. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## upgradeSiteDevicesBios

`POST /api/v1/sites/{site_id}/devices/upgrade_bios` · operational disruption

Upgrade Site Devices Bios. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## upgradeSiteDevicesFpga

`POST /api/v1/sites/{site_id}/devices/upgrade_fpga` · operational disruption

Upgrade Site Devices Fpga. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## upgradeSiteMxEdges

`POST /api/v1/sites/{site_id}/mxedges/upgrade` · operational disruption

Upgrade Site Mx Edges. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.

## upgradeSsr

`POST /api/v1/sites/{site_id}/ssr/{device_id}/upgrade` · operational disruption

Upgrade Ssr. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## uploadOrgMxEdgeSupportFiles

`POST /api/v1/orgs/{org_id}/mxedges/{mxedge_id}/support` · change requiring review

Upload Org Mx Edge Support Files. Required inputs include `path.org_id`, `path.mxedge_id`. Confirmation applies to every item. Disable Retry On Fail.

## uploadOrgNacPortalImage

`POST /api/v1/orgs/{org_id}/nacportals/{nacportal_id}/portal_image` · change requiring review

Upload Org Nac Portal Image. Required inputs include `path.org_id`, `path.nacportal_id`. Confirmation applies to every item. Disable Retry On Fail.

## uploadOrgPskPortalImage

`POST /api/v1/orgs/{org_id}/pskportals/{pskportal_id}/portal_image` · change requiring review

Upload Org Psk Portal Image. Required inputs include `path.org_id`, `path.pskportal_id`. Confirmation applies to every item. Disable Retry On Fail. Review 1 response flags.

## UploadOrgTicketAttachment

`POST /api/v1/orgs/{org_id}/tickets/{ticket_id}/attachments` · external or account effect

Upload Org Ticket Attachment. Required inputs include `path.org_id`, `path.ticket_id`. Confirmation applies to every item. Disable Retry On Fail.

## uploadOrgWlanPortalImage

`POST /api/v1/orgs/{org_id}/wlans/{wlan_id}/portal_image` · change requiring review

Upload Org Wlan Portal Image. Required inputs include `path.org_id`, `path.wlan_id`. Confirmation applies to every item. Disable Retry On Fail.

## uploadSiteDeviceSupportFile

`POST /api/v1/sites/{site_id}/devices/{device_id}/support` · change requiring review

Upload Site Device Support File. Required inputs include `path.site_id`, `path.device_id`. Confirmation applies to every item. Disable Retry On Fail.

## uploadSiteMxEdgeSupportFiles

`POST /api/v1/sites/{site_id}/mxedges/{mxedge_id}/support` · change requiring review

Upload Site Mx Edge Support Files. Required inputs include `path.site_id`, `path.mxedge_id`. Confirmation applies to every item. Disable Retry On Fail.

## uploadSiteWlanPortalImage

`POST /api/v1/sites/{site_id}/wlans/{wlan_id}/portal_image` · change requiring review

Upload Site Wlan Portal Image. Required inputs include `path.site_id`, `path.wlan_id`. Confirmation applies to every item. Disable Retry On Fail.

## validateOrgIdpCredential

`POST /api/v1/orgs/{org_id}/mist_nac/test_idp` · change requiring review

Validate Org Idp Credential. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail. Review 1 response flags.

## verifyAdminInvite

`POST /api/v1/invite/verify/{token}` · external or account effect

Verify Admin Invite. Required inputs include `path.token`. Confirmation applies to every item. Disable Retry On Fail.

## verifyOrgCustomBucket

`POST /api/v1/orgs/{org_id}/setting/pcap_bucket/verify` · external or account effect

Verify Org Custom Bucket. Required inputs include `path.org_id`. Confirmation applies to every item. Disable Retry On Fail.

## verifyRecoverPassword

`POST /api/v1/recover/verify/{token}` · external or account effect

Verify Recover Password. Required inputs include `path.token`. Confirmation applies to every item. Disable Retry On Fail. Review 1 response flags.

## verifyRegistration

`POST /api/v1/register/verify/{token}` · external or account effect

Verify Registration. Required inputs include `path.token`. Confirmation applies to every item. Disable Retry On Fail. Review 4 response flags.

## verifySelfEmail

`GET /api/v1/self/update/verify/{token}` · external or account effect

Verify Self Email. Required inputs include `path.token`. Confirmation applies to every item. Disable Retry On Fail.

## verifyTwoFactor

`POST /api/v1/self/two_factor/verify` · external or account effect

Verify Two Factor. Confirmation applies to every item. Disable Retry On Fail.

## zeroizeSiteFipsAllAps

`POST /api/v1/sites/{site_id}/devices/zeroize` · destructive

Zeroize Site Fips All Aps. Required inputs include `path.site_id`. Confirmation applies to every item. Disable Retry On Fail.
